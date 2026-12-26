// Headless-Chromium helpers shared by the browser test and the screenshot tool.
// The page is loaded with env(safe-area-inset-*) replaced by fixed values, so an
// iPhone in landscape (inside the Claude viewer) can be reproduced on any machine.
const fs = require('fs');
const path = require('path');
const { HTML_PATH } = require('./load-sim');

function findPlaywright() {
  try { return require('playwright'); } catch (e) {}
  try { return require(path.join(require('child_process').execSync('npm root -g', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(), 'playwright')); } catch (e) {}
  return null;
}

// iPhone landscape in points, with the viewer's top strip as the top inset
const PHONE = { width: 858, height: 396, insets: { top: 72, bottom: 21, left: 54, right: 54 } };
const NARROW = { width: 667, height: 375, insets: { top: 72, bottom: 21, left: 54, right: 54 } };

function htmlWithInsets(insets) {
  let html = fs.readFileSync(process.env.EE_HTML || HTML_PATH, 'utf8'); // EE_HTML: measure another copy of the game
  for (const side of ['top', 'bottom', 'left', 'right']) html = html.split(`env(safe-area-inset-${side},0px)`).join(`${insets[side]}px`);
  return html;
}

// Counts writes to each canvas's width/height (any write clears the canvas), keyed by element id
const COUNT_CANVAS_RESIZES = `(() => {
  const w = Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype, 'width'), h = Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype, 'height');
  window.__canvasWrites = {};
  const bump = el => { const k = el.id || 'other'; window.__canvasWrites[k] = (window.__canvasWrites[k] || 0) + 1; };
  Object.defineProperty(HTMLCanvasElement.prototype, 'width', { get: w.get, set(v) { bump(this); w.set.call(this, v); }, configurable: true });
  Object.defineProperty(HTMLCanvasElement.prototype, 'height', { get: h.get, set(v) { bump(this); h.set.call(this, v); }, configurable: true });
})();`;

async function openPage(browser, device = PHONE, { countCanvasResizes = false, init = null, title = false, firstRun = false, teams = false, menu = 'mc', dsf = 2 } = {}) {
  const page = await browser.newPage({ viewport: { width: device.width, height: device.height }, deviceScaleFactor: dsf }); // dsf (v3.18): a 3× screen for the Sharpness setting
  if (countCanvasResizes) await page.addInitScript(COUNT_CANVAS_RESIZES);
  if (!teams) await page.addInitScript(() => { window.EE_FIXED_TEAMS = true; }); // v2.93: matches keep Blue and Red unless a test asks for the random team colours (teams: true)
  if (init) await page.addInitScript(init);
  if (menu === 'mc') await page.addInitScript(() => { window.EE_MENU = 'mc'; }); // v3.13: tests start on Military Command (the v3.12 main menu's setup, Codex and Test Range); menu: 'main' keeps the main menu
  // v2.46: the first-launch tutorial prompt was already answered, so tests start at the main menu (firstRun: true shows it)
  if (!firstRun) await page.addInitScript(() => { try { if (!localStorage.getItem('extinctionEvent.tutorial')) localStorage.setItem('extinctionEvent.tutorial', '{"seen":1}'); if (!localStorage.getItem('extinctionEvent.tips')) localStorage.setItem('extinctionEvent.tips', '{"split":1,"split3":1,"lanes":1}'); } catch (e) {} }); // v2.66: and the first Two-Lane tip (v2.70: and Three-Lane's)
  // Most tests start at the main menu, including after a reload; title: true keeps the title screen
  if (!title) await page.addInitScript(() => document.addEventListener('DOMContentLoaded', () => { const t = document.getElementById('title'); if (t) t.remove(); }));
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  // Serve the patched page from a file:// URL next to index.html so relative paths behave the same
  await page.route('**/__phone.html', route => route.fulfill({ contentType: 'text/html', body: htmlWithInsets(device.insets) }));
  await page.route('**/assets/**', route => { // v3.01: keeps sub-folders (assets/audio/); falls back to the repo's assets beside a build elsewhere
    const rel = decodeURIComponent(new URL(route.request().url()).pathname).replace(/^.*?\/assets\//, '').split('/').filter(s => s && s !== '..');
    const at = path.join(path.dirname(process.env.EE_HTML || HTML_PATH), 'assets', ...rel), home = path.join(path.dirname(HTML_PATH), 'assets', ...rel);
    const file = require('fs').existsSync(at) ? at : home, range = route.request().headers().range, m = range && /\.mp3$/i.test(file) && /bytes=(\d+)-(\d*)/.exec(range);
    if (m) { // v3.02: byte ranges for the music, as GitHub Pages serves them, so a song can be seeked (tests/music-ui.test.js)
      const buf = require('fs').readFileSync(file), a = +m[1], b = Math.min(buf.length - 1, m[2] ? +m[2] : buf.length - 1);
      return route.fulfill({ status: 206, body: buf.subarray(a, b + 1), headers: { 'Content-Type': 'audio/mpeg', 'Accept-Ranges': 'bytes', 'Content-Range': `bytes ${a}-${b}/${buf.length}`, 'Content-Length': String(b - a + 1) } });
    }
    return route.fulfill({ path: file });
  });
  // v3.26: the main menu loads Solo Op early; tests get an empty page for it unless they route their own
  await page.route('**/ground-assault/**', r => r.fulfill({ contentType: 'text/html', body: '<!DOCTYPE html><title>stub</title>' }));
  await page.goto('http://phone.test/__phone.html');
  await page.waitForTimeout(300);
  return { page, errors };
}

module.exports = { findPlaywright, PHONE, NARROW, openPage, htmlWithInsets };
