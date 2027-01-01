// v3.15: the main menu's Solo Op button (v3.26; before, Ground Assault) opens ground-assault/ in a full-screen, same-origin frame on top of the RTS page
// (src/ui/menus.js gaOpen), so the title music carries on. The frame is invisible until it posts {ga:'ready'} (v3.36: until then a dark Loading page, which gets a Back button after 4 s; a frame still loading is never started again);
// {ga:'match-start'} fades the title music out over 1 s, {ga:'match-end'} back in where it was, {ga:'exit'} removes the frame
// and shows the main menu with the music still playing; the page sends {ga:'insets', t, r, b, l} on load and on every resize;
// the RTS's frame loop draws nothing while the frame is open. The messages are checked with a stub page at ground-assault/;
// the last tests use the real one (tests/screenshots/ga-frame.png, solo-op-menu.png; docs/screenshots with EE_DOC_SHOTS=1).
// v3.26: the frame is loaded early, hidden, about 1 s after the main menu comes into view, and removed when the field does.
// v3.30: the Campaign button opens the Campaign screen of the same page through the same frame (the last tests).
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { findPlaywright, NARROW, openPage } = require('./browser-kit');

const pw = findPlaywright();
const skip = !pw && 'playwright not installed';
const OUT = process.env.EE_DOC_SHOTS ? path.join(__dirname, '..', 'docs', 'screenshots') : path.join(__dirname, 'screenshots');
let browser;
test.before(async () => { if (pw) { browser = await pw.chromium.launch(); fs.mkdirSync(OUT, { recursive: true }); } });
test.after(async () => { if (browser) await browser.close(); });

// a stand-in for ground-assault/: records what the page sends, posts what the test asks for
const STUB = `<!DOCTYPE html><html><body style="margin:0;background:#123">stub<script>
window.got = []; addEventListener('message', e => { if (e.source === parent) got.push(e.data); });
window.say = m => parent.postMessage(m, location.origin);
</script></body></html>`;
const stub = async (page, ready) => page.route('**/ground-assault/**', r => r.fulfill({ contentType: 'text/html', body: ready ? STUB.replace('</script>', "say({ga:'ready'});</script>") : STUB }));
const real = page => page.route('**/ground-assault/**', r => {
  const root = path.join(__dirname, '..', 'ground-assault'), rel = decodeURIComponent(new URL(r.request().url()).pathname).replace(/^.*?\/ground-assault\//, '').split('/').filter(s => s && s !== '..');
  const file = path.join(root, ...(rel.length ? rel : ['index.html']));
  return fs.existsSync(file) && fs.statSync(file).isFile() ? r.fulfill({ path: file }) : r.fulfill({ status: 404, body: '' });
});
const frameOf = async page => { await page.waitForFunction(() => GA.el && GA.el.contentWindow && GA.el.contentWindow.say, null, { timeout: 5000 }); return page.frames().find(f => /ground-assault\/(\?preload)?$/.test(f.url())); };
const title = page => page.evaluate(() => ({ live: MUSIC.title.live, paused: MUSIC.title.el.paused, t: MUSIC.title.el.currentTime, g: MUSIC.title.gain ? MUSIC.title.gain.gain.value : null }));
const start = async page => { await page.click('#title'); await page.waitForFunction(() => MUSIC.title.live && !MUSIC.title.el.paused && MUSIC.title.el.currentTime > 0.2, null, { timeout: 8000 }); };

test('Ground Assault opens in a frame: hidden until ready, insets sent, the RTS loop stops, the music plays on, fades, exit', { skip }, async () => {
  const { page, errors } = await openPage(browser, NARROW, { title: true, menu: 'main' });
  await stub(page, false);
  await start(page);
  const url = page.url();
  await page.evaluate(() => { window.__frames = 0; const r = window.render; window.render = function () { window.__frames++; return r.apply(this, arguments); }; });
  await page.click('#bGA');
  const f = await frameOf(page);
  assert.strictEqual(page.url(), url, 'the page did not navigate away');
  let s = await page.evaluate(() => { const r = GA.el.getBoundingClientRect(), c = getComputedStyle(GA.el); return { w: r.width, h: r.height, x: r.x, y: r.y, op: c.opacity, pe: c.pointerEvents, z: +c.zIndex, on: GA.el.classList.contains('on'), src: GA.el.src }; });
  assert.ok(s.w === 667 && s.h === 375 && s.x === 0 && s.y === 0, 'full screen: ' + JSON.stringify(s));
  assert.ok(!s.on && s.op === '0' && s.pe === 'none', 'invisible until ready: ' + JSON.stringify(s));
  assert.ok(new URL(s.src).origin === new URL(url).origin && /\/ground-assault\/(\?preload)?$/.test(s.src), 'same origin: ' + s.src);
  // insets on load (the kit's iPhone insets: 72 / 54 / 21 / 54)
  await f.waitForFunction(() => got.some(m => m && m.ga === 'insets'), null, { timeout: 3000 });
  let ins = (await f.evaluate(() => got.filter(m => m.ga === 'insets'))).pop();
  assert.deepStrictEqual(ins, { ga: 'insets', t: 72, r: 54, b: 21, l: 54 });
  // the RTS draws nothing while the frame is open; the title music plays on
  await page.evaluate(() => { window.__frames = 0; });
  await page.waitForTimeout(600);
  assert.strictEqual(await page.evaluate(() => window.__frames), 0, 'no RTS frames drawn under Ground Assault');
  let t = await title(page);
  assert.ok(t.live && !t.paused, 'the title music plays on: ' + JSON.stringify(t));
  // ready: shown
  await f.evaluate(() => say({ ga: 'ready' }));
  await page.waitForFunction(() => GA.el.classList.contains('on') && getComputedStyle(GA.el).opacity === '1');
  // a resize: insets again
  const n0 = await f.evaluate(() => got.length);
  await page.setViewportSize({ width: 700, height: 375 });
  await f.waitForFunction(n => got.length > n, n0, { timeout: 2000 });
  await page.setViewportSize({ width: 667, height: 375 });
  // match-start: the title fades out over about 1 s (gradually, not cut), then pauses
  await page.evaluate(() => { window.__tr = []; const t0 = performance.now(); const id = setInterval(() => { const T = MUSIC.title; window.__tr.push([performance.now() - t0, T.gain.gain.value, T.el.paused]); if (T.el.paused || performance.now() - t0 > 4000) clearInterval(id); }, 20); });
  const t0 = (await title(page)).t;
  await f.evaluate(() => say({ ga: 'match-start' }));
  await page.waitForFunction(() => MUSIC.title.el.paused, null, { timeout: 3000 });
  await page.waitForTimeout(100);
  const tr = await page.evaluate(() => window.__tr), end = tr.find(r => r[2]);
  assert.ok(tr.some(r => !r[2] && r[1] > 0.1 && r[1] < 0.9 * tr[0][1]), 'faded, not cut: ' + JSON.stringify(tr.slice(0, 8)));
  assert.ok(end[0] > 800 && end[0] < 1600, 'about 1 s: ' + end[0]);
  assert.ok(await page.evaluate(() => MUSIC.deck.every(d => d.el.paused) && !MUSIC.cur), 'no battle song under Ground Assault');
  // match-end: back in, where it was (not from the top), gradually
  const paused = (await title(page)).t;
  await f.evaluate(() => say({ ga: 'match-end' }));
  await page.waitForFunction(() => MUSIC.title.live && !MUSIC.title.el.paused, null, { timeout: 3000 });
  t = await title(page);
  assert.ok(t.t >= paused - 0.05 && paused > t0, 'resumed where it stopped: ' + JSON.stringify({ t0, paused, t }));
  await page.waitForTimeout(1300);
  t = await title(page);
  assert.ok(t.live && !t.paused && t.g > 0.2, 'faded back in: ' + JSON.stringify(t));
  // exit: the frame goes, the main menu shows at once, the music still playing, the RTS draws again
  await f.evaluate(() => say({ ga: 'exit' }));
  await page.waitForFunction(() => !document.getElementById('gaFrame'), null, { timeout: 1000 });
  s = await page.evaluate(() => ({ ga: GA.el, menu: !!document.getElementById('bGA').offsetParent }));
  assert.ok(s.ga === null && s.menu, 'the main menu: ' + JSON.stringify(s));
  t = await title(page);
  assert.ok(t.live && !t.paused, 'music still playing after exit');
  assert.deepStrictEqual(errors, []);
  await page.close();
});

test('Ground Assault frame: a dark Loading page at once, a Back button after 4 s, the same frame shown when ready; Music Off stays off through a match start and end', { skip }, async () => {
  const { page, errors } = await openPage(browser, NARROW, { title: true, menu: 'main' });
  await stub(page, false);
  await start(page);
  await page.evaluate(() => { AUD.musicOn = false; musicTick(); });
  await page.waitForFunction(() => MUSIC.title.el.paused, null, { timeout: 3000 });
  const t0 = Date.now();
  await page.click('#bGA');
  const f = await frameOf(page);
  const ld = () => page.evaluate(() => { const e = document.getElementById('gaLoad'), r = e && e.getBoundingClientRect(); return e && { full: r.width === innerWidth && r.height === innerHeight, txt: e.querySelector('b').textContent, back: !!e.querySelector('button').offsetParent, on: GA.el.classList.contains('on') }; });
  assert.deepStrictEqual(await ld(), { full: true, txt: 'Loading', back: false, on: false });
  await page.evaluate(() => { GA.el.mark = 1; });
  await page.waitForFunction(() => document.querySelector('#gaLoad button').offsetParent, null, { timeout: 6000 });
  assert.ok(Date.now() - t0 >= 3900, 'Back at about 4 s'); await page.waitForTimeout(1500);
  assert.ok(await page.evaluate(() => GA.el.mark === 1 && !GA.el.classList.contains('on')), 'the same frame goes on loading');
  await f.evaluate(() => say({ ga: 'ready' }));
  await page.waitForFunction(() => GA.el.classList.contains('on') && !document.getElementById('gaLoad'), null, { timeout: 1000 });
  await f.evaluate(() => say({ ga: 'match-start' })); await page.waitForTimeout(300);
  await f.evaluate(() => say({ ga: 'match-end' })); await page.waitForTimeout(1200);
  assert.ok(await page.evaluate(() => MUSIC.title.el.paused && !MUSIC.title.live), 'Music Off respected');
  // a message from anywhere but the frame is ignored
  await page.evaluate(() => window.postMessage({ ga: 'exit' }, '*')); await page.waitForTimeout(200);
  assert.ok(await page.evaluate(() => !!GA.el), 'only the frame can close itself');
  await page.evaluate(() => { AUD.musicOn = true; musicTick(); });
  await page.waitForFunction(() => MUSIC.title.live && !MUSIC.title.el.paused, null, { timeout: 3000 });
  await f.evaluate(() => say({ ga: 'exit' }));
  await page.waitForFunction(() => !GA.el);
  assert.deepStrictEqual(errors, []);
  await page.close();
});

test('screenshot: the real Ground Assault page open in the frame at 667x375', { skip }, async () => {
  const { page } = await openPage(browser, NARROW, { title: true, menu: 'main' });
  await real(page);
  await start(page);
  await page.click('#bGA');
  await page.waitForFunction(() => GA.el && GA.el.classList.contains('on'), null, { timeout: 6000 });
  await page.waitForTimeout(1500);
  assert.ok(await page.evaluate(() => MUSIC.title.live && !MUSIC.title.el.paused), 'the title music plays under Ground Assault');
  await page.screenshot({ path: path.join(OUT, 'ga-frame.png') });
  // its own Back button returns to the main menu at once
  const f = page.frames().find(x => /ground-assault\/(\?preload)?$/.test(x.url()));
  await f.click('#back');
  await page.waitForFunction(() => !document.getElementById('gaFrame') && !!document.getElementById('bGA'), null, { timeout: 1000 });
  assert.ok(await page.evaluate(() => MUSIC.title.live && !MUSIC.title.el.paused), 'music still playing after Back');
  await page.close();
});

test('a link out of ground-assault/ (its Back link, href ../) closes the frame instead of loading the RTS inside it', { skip }, async () => {
  const { page, errors } = await openPage(browser, NARROW, { title: true, menu: 'main' });
  await page.route('**/ground-assault/**', r => r.fulfill({ contentType: 'text/html', body: STUB.replace('stub', '<a id="back" href="../">Back</a>').replace('</script>', "say({ga:'ready'});</script>") }));
  await start(page);
  await page.click('#bGA');
  const f = await frameOf(page);
  await page.waitForFunction(() => GA.el.classList.contains('on'));
  await f.click('#back');
  await page.waitForFunction(() => !document.getElementById('gaFrame'), null, { timeout: 1000 });
  assert.ok(await page.evaluate(() => !!document.getElementById('bGA') && MUSIC.title.live && !MUSIC.title.el.paused), 'the main menu, the music playing');
  assert.strictEqual(page.frames().length, 1, 'no RTS inside a frame');
  assert.deepStrictEqual(errors, []);
  await page.close();
});

// ---------- v3.26: loaded early ----------
const pre = page => page.evaluate(() => { const f = document.getElementById('gaFrame'); return f && { src: f.src, cls: f.className, vis: getComputedStyle(f).visibility, open: GA.open, ready: GA.ready, n: document.querySelectorAll('iframe').length }; });
const waitPre = page => page.waitForFunction(() => GA.el && GA.ready, null, { timeout: 8000 });

test('Solo Op is loaded early: about 1 s after the title screen goes, hidden, once; a tap shows it at once and posts show', { skip }, async () => {
  const { page, errors } = await openPage(browser, NARROW, { title: true, menu: 'main' });
  await stub(page, true);
  await page.waitForTimeout(1500);
  assert.strictEqual(await pre(page), null, 'not under the title screen');
  await page.evaluate(() => { window.__frames = 0; const r = window.render; window.render = function () { window.__frames++; return r.apply(this, arguments); }; });
  await start(page);
  await waitPre(page);
  let s = await pre(page);
  assert.ok(/\/ground-assault\/\?preload$/.test(s.src) && s.vis === 'hidden' && !s.open && s.cls === 'pre' && s.n === 1, JSON.stringify(s));
  await page.evaluate(() => { window.__frames = 0; }); await page.waitForTimeout(400);
  assert.ok(await page.evaluate(() => window.__frames) > 0, 'the RTS menu still draws behind it');
  assert.strictEqual(await page.textContent('#bGA'), 'Solo Op');
  // another menu and back: the same frame, not a second one
  await page.evaluate(() => { GA.el.mark = 1; }); await page.click('#bSettings'); await page.click('#bSetBack'); await page.waitForTimeout(1300);
  assert.ok(await page.evaluate(() => GA.el.mark === 1 && document.querySelectorAll('iframe').length === 1), 'kept');
  const f = await frameOf(page);
  assert.ok(!(await f.evaluate(() => got.some(m => m.ga === 'show'))), 'asleep until the tap');
  assert.ok(await page.evaluate(() => { document.getElementById('bGA').click(); return GA.el.classList.contains('on') && getComputedStyle(GA.el).visibility === 'visible' && getComputedStyle(GA.el).opacity === '1'; }), 'shown inside the tap');
  await f.waitForFunction(() => got.some(m => m.ga === 'show'), null, { timeout: 1000 });
  assert.deepStrictEqual((await f.evaluate(() => got.filter(m => m.ga === 'insets'))).pop(), { ga: 'insets', t: 72, r: 54, b: 21, l: 54 });
  // the music handover and exit as before; then the menu loads it again
  await f.evaluate(() => say({ ga: 'match-start' })); await page.waitForFunction(() => MUSIC.title.el.paused, null, { timeout: 3000 });
  await f.evaluate(() => say({ ga: 'match-end' })); await page.waitForFunction(() => MUSIC.title.live && !MUSIC.title.el.paused, null, { timeout: 3000 });
  await f.evaluate(() => say({ ga: 'exit' })); await page.waitForFunction(() => !GA.el && !GA.open && !!document.getElementById('bGA'), null, { timeout: 1000 });
  await waitPre(page); s = await pre(page);
  assert.ok(s.cls === 'pre' && !s.open, 'loaded again after exit: ' + JSON.stringify(s));
  assert.deepStrictEqual(errors, []);
  await page.close();
});

test('Solo Op tapped while the early frame is still loading: shown on ready, early or late', { skip }, async () => {
  for (const late of [false, true]) {
    const { page, errors } = await openPage(browser, NARROW, { menu: 'main' });
    await stub(page, false);
    await page.evaluate(() => { gaDrop(); gaArm(); });
    await page.waitForFunction(() => GA.el);
    const f = await frameOf(page);
    await page.click('#bGA');
    assert.ok(await page.evaluate(() => GA.open && !GA.el.classList.contains('on')), 'waits for ready');
    if (late) { await page.waitForTimeout(4600); assert.ok(await page.evaluate(() => !GA.el.classList.contains('on') && !!document.querySelector('#gaLoad button').offsetParent)); }
    await f.evaluate(() => say({ ga: 'ready' }));
    await page.waitForFunction(() => GA.el.classList.contains('on'), null, { timeout: 1000 });
    await f.waitForFunction(() => got.some(m => m.ga === 'show'), null, { timeout: 1000 });
    assert.deepStrictEqual(errors, []);
    await page.close();
  }
});

test('the early Solo Op frame goes when a match, a resumed match, the tutorial or the Test Range starts, and comes back on the main menu', { skip }, async () => {
  const { page, errors } = await openPage(browser, NARROW, { menu: 'main' });
  await stub(page, true);
  await page.evaluate(() => { gaDrop(); showStart(); });
  for (const [name, go] of [['match', () => startGame()], ['resumed match', () => resumeGame()], ['tutorial', () => tutStart(0, true)], ['Test Range', () => trOpen()]]) {
    await waitPre(page);
    await page.click('#bMC'); assert.ok(await pre(page), 'kept on Military Command');
    await page.evaluate(go);
    assert.strictEqual(await pre(page), null, name + ': removed');
    await page.waitForTimeout(1300);
    assert.strictEqual(await pre(page), null, name + ': stays away');
    await page.evaluate(() => showStart());
  }
  await waitPre(page);
  // straight from the main menu into a match before the second is up: nothing is loaded
  await page.evaluate(() => { gaDrop(); showStart(); startGame(); }); await page.waitForTimeout(1300);
  assert.strictEqual(await pre(page), null, 'the timer is off');
  assert.deepStrictEqual(errors, []);
  await page.close();
});

test('the real Solo Op loaded early: ready before the tap, on screen and awake right after it; screenshot of the main menu', { skip }, async () => {
  const { page, errors } = await openPage(browser, NARROW, { title: true, menu: 'main' });
  await real(page);
  await start(page);
  await waitPre(page); await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(OUT, 'solo-op-menu.png') });
  const f = page.frames().find(x => /ground-assault\/\?preload$/.test(x.url()));
  await f.evaluate(() => { window.__raf = 0; const o = window.requestAnimationFrame; window.requestAnimationFrame = cb => { window.__raf++; return o.call(window, cb); }; });
  await page.waitForTimeout(400);
  assert.strictEqual(await f.evaluate(() => window.__raf), 0, 'asleep on the main menu');
  const t0 = Date.now(); await page.click('#bGA');
  await page.waitForFunction(() => GA.el.classList.contains('on'), null, { timeout: 1500 });
  console.log(`# Solo Op on screen ${Date.now() - t0} ms after the tap began (preloaded)`);
  await f.waitForFunction(() => window.__raf > 2, null, { timeout: 5000 });
  await f.click('#back');
  await page.waitForFunction(() => !GA.el && !!document.getElementById('bGA'), null, { timeout: 2000 });
  assert.deepStrictEqual(errors, []);
  await page.close();
});

// ---------- v3.30: Campaign ----------
test('Campaign goes through the same frame: asked for its screen, shown only once that is up, with or without the early frame', { skip }, async () => {
  for (const early of [true, false]) {
    const { page, errors } = await openPage(browser, NARROW, { menu: 'main' });
    await stub(page, true);
    await page.evaluate(e => { gaDrop(); if (e) gaArm(); else GA_FRAME.idle = 1e6; }, early);
    if (early) await waitPre(page);
    await page.click('#bCampaign');
    await page.waitForFunction(() => GA.el && GA.el.contentWindow && GA.el.contentWindow.say && GA.ready);
    const f = page.frames().find(x => /ground-assault\/\?/.test(x.url()));
    assert.ok(f.url().endsWith(early ? '?preload' : '?campaign'), f.url());
    await f.waitForFunction(() => got.some(m => m.ga === 'show' && m.screen === 'campaign'), null, { timeout: 2000 });
    assert.ok(!(await page.evaluate(() => GA.el.classList.contains('on'))), 'not shown before its screen is up');
    await f.evaluate(() => say({ ga: 'campaign' }));
    await page.waitForFunction(() => GA.el.classList.contains('on'), null, { timeout: 1000 });
    await f.evaluate(() => say({ ga: 'exit' }));
    await page.waitForFunction(() => !GA.el && GA.screen === '' && !!document.getElementById('bCampaign'));
    // then Solo Op: asked for as always, no screen named
    await page.click('#bGA');
    const g = await frameOf(page);
    await g.waitForFunction(() => got.some(m => m.ga === 'show'), null, { timeout: 2000 });
    assert.ok(await g.evaluate(() => got.every(m => !m.screen)), 'Solo Op names no screen');
    assert.deepStrictEqual(errors, []);
    await page.close();
  }
});

test('Campaign tapped with an early frame that never gets ready: never started again; Back returns to the main menu', { skip }, async () => {
  const { page, errors } = await openPage(browser, NARROW, { menu: 'main' });
  await stub(page, false);
  await page.evaluate(() => { gaDrop(); gaArm(); });
  await page.waitForFunction(() => GA.el);
  await page.click('#bCampaign');
  await page.evaluate(() => { GA.el.mark = 1; }); await page.waitForTimeout(4600);
  assert.ok(await page.evaluate(() => GA.el.mark === 1 && document.querySelectorAll('iframe').length === 1), 'the same frame');
  await page.click('#gaLoad button');
  await page.waitForFunction(() => !GA.el && !document.getElementById('gaLoad') && !!document.getElementById('bCampaign'), null, { timeout: 2000 });
  assert.deepStrictEqual(errors, []);
  await page.close();
});

test('the real pages at 667x375 and 844x390: Campaign, Watch opening, pause, resume, skip, Back; Solo Op, Back; and the other way around', { skip }, async () => {
  for (const [w, h] of [[667, 375], [844, 390]]) {
    const { page, errors } = await openPage(browser, { ...NARROW, width: w, height: h }, { title: true, menu: 'main' });
    await page.setViewportSize({ width: w, height: h });
    await real(page);
    await start(page);
    await waitPre(page);
    // every state the frame is ever seen in: Solo Op's menu must not be one of them on the way to Campaign
    await page.evaluate(() => { window.seen = []; const look = () => { const f = GA.el; if (f && f.classList.contains('on')) { const d = f.contentDocument, v = id => { const e = d.getElementById(id); return !!e && getComputedStyle(e).display !== 'none'; }; window.seen.push((v('camp') ? 'camp ' : '') + (v('ov') ? 'solo' : '')); } requestAnimationFrame(look); }; look(); });
    const open = async (btn, sel) => { await page.click(btn); await page.waitForFunction(() => GA.el && GA.el.classList.contains('on'), null, { timeout: 8000 }); const f = page.frames().find(x => /ground-assault\//.test(x.url())); await f.waitForSelector(sel, { state: 'visible' }); return f; };
    const back = async (f, sel) => { await f.click(sel); await page.waitForFunction(() => !GA.el && !!document.getElementById('bGA'), null, { timeout: 2000 }); };
    let f = await open('#bCampaign', '#cpW');
    assert.ok(await page.evaluate(() => MUSIC.title.live && !MUSIC.title.el.paused), 'the title music plays under Campaign');
    await f.click('#cpW');
    await page.waitForFunction(() => MUSIC.title.el.paused, null, { timeout: 5000 });
    await f.waitForFunction(() => { const c = document.querySelector('#cmp canvas'), l = document.querySelector('#cmp .ld'); return c && !l; }, null, { timeout: 60000 });
    await page.waitForTimeout(700);
    await f.click('#cmp', { position: { x: 200, y: 200 } });
    await f.click('#cmp .pa'); assert.strictEqual(await f.textContent('#cmp .pa'), 'Resume');
    await f.click('#cmp .pa'); await f.click('#cmp', { position: { x: 200, y: 200 } }); await f.click('#cmp .sk');
    await f.waitForFunction(() => !document.getElementById('cmp') && document.getElementById('camp').style.display !== 'none');
    await page.waitForFunction(() => MUSIC.title.live && !MUSIC.title.el.paused, null, { timeout: 5000 });
    await back(f, '#cpB');
    assert.ok(await page.evaluate(() => window.seen.length > 5 && window.seen.every(s => !/solo/.test(s))), 'never Solo Op under Campaign: ' + await page.evaluate(() => [...new Set(window.seen)].join('|')));
    await page.evaluate(() => { window.seen.length = 0; });
    f = await open('#bGA', '#go'); assert.ok(!(await f.isVisible('#camp'))); await back(f, '#back');
    assert.ok(await page.evaluate(() => window.seen.every(s => !/camp/.test(s))), 'never Campaign under Solo Op');
    f = await open('#bCampaign', '#cpW'); assert.ok(!(await f.isVisible('#go'))); await back(f, '#cpB');
    assert.deepStrictEqual(errors, []);
    await page.close();
  }
});
