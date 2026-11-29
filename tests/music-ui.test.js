// v3.01: the title music in a real browser (headless Chromium): starts on the first tap on the title screen, loops at
// about 50%, fades out over about 1 s when a match starts, restarts at the main menu, and follows the Sound setting.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { findPlaywright, PHONE, openPage } = require('./browser-kit');

const pw = findPlaywright();
const skip = !pw && 'playwright not installed';
let browser;
test.before(async () => { if (pw) browser = await pw.chromium.launch(); });
test.after(async () => { if (browser) await browser.close(); });

const st = page => page.evaluate(() => ({ on: MUSIC.on, has: !!MUSIC.el, paused: MUSIC.el ? MUSIC.el.paused : true, loop: MUSIC.el ? MUSIC.el.loop : null,
  src: MUSIC.el ? MUSIC.el.src : '', gain: MUSIC.gain ? MUSIC.gain.gain.value : null, vol: MUSIC.el ? MUSIC.el.volume : null, t: MUSIC.el ? MUSIC.el.currentTime : 0 }));

test('the file sits in assets/audio and the root copy is gone', () => {
  const root = path.join(__dirname, '..');
  assert.ok(fs.existsSync(path.join(root, 'assets/audio/title-theme.mp3')));
  assert.ok(!fs.existsSync(path.join(root, 'title-theme.mp3')));
  assert.match(fs.readFileSync(path.join(root, 'index.html'), 'utf8'), /assets\/audio\/title-theme\.mp3/);
});

test('music: silent before a tap, starts on the first tap, loops at 50%, fades on match start, back at the menu', { skip }, async () => {
  const { page, errors } = await openPage(browser, PHONE, { title: true });
  await page.waitForTimeout(500);
  assert.strictEqual((await st(page)).on, false, 'no music before the first tap (headless Chromium blocks autoplay)');
  await page.click('#title');
  await page.waitForFunction(() => MUSIC.el && !MUSIC.el.paused && MUSIC.el.currentTime > 0.2, null, { timeout: 8000 });
  await page.waitForTimeout(500);
  let s = await st(page);
  assert.ok(s.on && !s.paused && s.loop === true, JSON.stringify(s));
  assert.match(s.src, /assets\/audio\/title-theme\.mp3$/);
  assert.ok(Math.abs((s.gain != null ? s.gain : s.vol) - 0.5) < 0.02, 'about 50%: ' + JSON.stringify(s));
  // the menus keep it playing; a match fades it out over about 1 s, then pauses it
  await page.click('#bPlay'); await page.waitForTimeout(300);
  assert.ok(!(await st(page)).paused, 'map select keeps the music');
  // sample the level inside the page from the tap on Play until the element pauses (no wall-clock guesses from Node)
  await page.evaluate(() => { window.__mus = []; const t0 = performance.now(), lv = () => MUSIC.gain ? MUSIC.gain.gain.value : MUSIC.el.volume;
    const id = setInterval(() => { const r = [performance.now() - t0, lv(), MUSIC.el.paused, MUSIC.on]; window.__mus.push(r); if (r[2] || r[0] > 6000) clearInterval(id); }, 20); });
  await page.click('#bMapGo');
  await page.waitForFunction(() => window.__mus.some(r => r[2]), null, { timeout: 6000 });
  const tr = await page.evaluate(() => window.__mus);
  const off = tr.find(r => !r[3]), end = tr.find(r => r[2]);
  assert.ok(off && end, 'stopped and paused: ');
  const fade = end[0] - off[0];
  assert.ok(fade > 800 && fade < 2000, 'about a 1 s fade: ' + fade.toFixed(0) + ' ms');
  assert.ok(tr.some(r => !r[2] && r[1] > 0.1 && r[1] < 0.4), 'went down gradually, not cut');
  // back to the main menu: it restarts from the top
  await page.evaluate(() => showStart());
  await page.waitForFunction(() => MUSIC.on && !MUSIC.el.paused, null, { timeout: 3000 });
  s = await st(page);
  assert.ok(s.t < 1.5, 'restarted from the top: ' + s.t);
  assert.deepStrictEqual(errors, []);
  await page.close();
});

test('music: Sound Off silences it and is remembered; Sound On starts it again', { skip }, async () => {
  const { page, errors } = await openPage(browser, PHONE);
  await page.click('#bSound'); // first tap: Sound On → Off (the default is On)
  await page.waitForTimeout(300);
  let s = await st(page);
  assert.ok(!s.on, 'Sound Off: no music ' + JSON.stringify(s));
  assert.strictEqual(await page.evaluate(() => localStorage.getItem(SOUND_KEY)), 'off');
  await page.reload(); await page.evaluate(() => document.getElementById('title') && document.getElementById('title').remove());
  await page.mouse.click(5, 200); await page.waitForTimeout(600);
  s = await st(page);
  assert.ok(!s.on && s.paused, 'still off after a reload: ' + JSON.stringify(s));
  await page.click('#bSound');
  await page.waitForFunction(() => MUSIC.on && !MUSIC.el.paused, null, { timeout: 5000 });
  assert.strictEqual(await page.evaluate(() => localStorage.getItem(SOUND_KEY)), 'on');
  assert.deepStrictEqual(errors, []);
  await page.close();
});
