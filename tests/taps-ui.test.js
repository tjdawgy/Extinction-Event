// v3.34: buttons that a timer refreshes take every tap. iOS drops a tap when the text under the finger is replaced; iOS itself can't be run here, so
// this holds real (Chromium) touches for 300 ms on a running fight and checks each does its job once, and that nothing under the finger was
// rewritten meanwhile (what iOS trips over). Also the screen fix's touchmove: a small movement stays a tap, a drag still scrolls nothing.
const test = require('node:test');
const assert = require('node:assert');
const { findPlaywright, NARROW, openPage } = require('./browser-kit');
const pw = findPlaywright(), skip = !pw && 'playwright not installed';
let browser;
test.before(async () => { if (pw) browser = await pw.chromium.launch(); });
test.after(async () => { if (browser) await browser.close(); });

async function touch(page, cdp, id, { ms = 300, move = 0 } = {}) { // one finger down, held, up; how often the button was clicked and how often anything inside it was rewritten while held
  const [x, y] = await page.evaluate(id => { const el = document.getElementById(id), r = el.getBoundingClientRect(); window.__t = { n: 0, clicks: 0 }; window.__mo = new MutationObserver(l => { __t.n += l.filter(m => m.type === 'childList' || m.type === 'characterData').length; });
    window.__ck = () => __t.clicks++; __mo.observe(el, { childList: true, characterData: true, subtree: true }); el.addEventListener('click', __ck, true); return [r.x + r.width / 2, r.y + r.height / 2]; }, id);
  const held = []; await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
  if (move) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x + move, y: y + move / 2 }] });
  await page.waitForTimeout(ms); held.push(await page.evaluate(() => __t.n));
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await page.waitForTimeout(40);
  return page.evaluate(([id, n]) => { __mo.disconnect(); document.getElementById(id).removeEventListener('click', __ck, true); return { clicks: __t.clicks, rewritten: n }; }, [id, held[0]]);
}
const open = async init => { const o = await openPage(browser, NARROW, { init }); const cdp = await o.page.context().newCDPSession(o.page); await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 }); return { ...o, cdp }; };
const ONE = { clicks: 1, rewritten: 0 };

test('Test Range: Start, Pause and the speed each work at the first tap, ten times in a row', { skip }, async () => {
  const { page, errors, cdp } = await open();
  await page.click('#bRange'); await page.waitForTimeout(200);
  await page.evaluate(() => { trPlace([0], 700, 0, { kind: 'u', type: 'rifle', fac: 'lastfist' }, 0, 10); trPlace([0], 1100, 0, { kind: 'u', type: 'bulwark', fac: 'bloomhost' }, 1, 5); hideOverlay(); });
  for (let i = 0; i < 10; i++) {
    assert.deepStrictEqual(await touch(page, cdp, 'trGo'), ONE, `Start ${i}`); assert.ok(await page.evaluate(() => TR.go && $('trGo').textContent === 'Pause'), `running ${i}`);
    const v = await page.evaluate(() => TR.speed); assert.deepStrictEqual(await touch(page, cdp, 'trSpd', { move: i % 2 ? 3 : 0 }), ONE, `speed ${i}`);
    assert.strictEqual(await page.evaluate(() => TR.speed), { 0.5: 1, 1: 2, 2: 0.5 }[v]); assert.strictEqual(await page.evaluate(() => $('trSpd').textContent), await page.evaluate(() => TR.speed + '×'));
    assert.deepStrictEqual(await touch(page, cdp, 'trGo'), ONE, `Pause ${i}`); assert.ok(await page.evaluate(() => !TR.go && $('trGo').textContent === 'Resume'), `paused ${i}`);
  }
  assert.deepStrictEqual(errors, []); await page.close();
});

test('a match: no refresh rewrites a button whose text stays the same, in every state of the building panel and both tabs', { skip }, async () => {
  const { page, errors } = await open();
  await page.click('#bPlay'); await page.click('#bMapGo'); await page.waitForTimeout(200);
  const bad = await page.evaluate(async () => {
    game.countdown = 0; hideCountdown(); paused = true; for (const s of game.sides) { s.aiT = 1e9; s.res = { c: 5000, e: 5000 }; }
    for (const t of ['barracks', 'refinery', 'sigA']) tryBuild(game, 0, t, -1); for (const b of game.ents) if (b.kind === 'b') { b.built = true; b.progress = 1; }
    const hits = [], mo = new MutationObserver(() => {}); mo.observe(document.body, { childList: true, characterData: true, subtree: true });
    const twice = what => { refreshUI(false); mo.takeRecords(); refreshUI(false); refreshUI(false); for (const m of mo.takeRecords()) { const el = m.target.nodeType === 3 ? m.target.parentElement : m.target; hits.push(what + ': ' + (el ? el.id || el.className || el.tagName : 'gone')); } };
    for (const tab of ['build', 'train']) { document.querySelector(`.tabs [data-tab="${tab}"]`).click(); twice(tab);
      for (const b of game.ents.filter(e => e.kind === 'b' && e.side === 0)) for (const hp of [1, 0.5]) { b.hp = b.maxHp * hp; openPanel(b); twice(`${tab} ${b.type} ${hp}`); } closePanel(); }
    return [...new Set(hits)];
  });
  assert.deepStrictEqual(bad, []); assert.deepStrictEqual(errors, []); await page.close();
});

test('the screen fix stops a drag only past 10 px: a tap that slips 8 px still works, and the page never scrolls', { skip }, async () => {
  const { page, errors, cdp } = await open(`(() => { const g = (o, k, v) => Object.defineProperty(o, k, { get: () => v, configurable: true }); g(Navigator.prototype, 'userAgent', 'Mozilla/5.0 (iPhone; CPU iPhone OS 26_0 like Mac OS X)'); g(Navigator.prototype, 'standalone', true); g(Screen.prototype, 'width', 375); g(Screen.prototype, 'height', 667); })();`);
  assert.strictEqual(await page.evaluate(() => document.documentElement.dataset.fix), 'C');
  await page.evaluate(() => { window.__p = []; document.addEventListener('touchmove', e => __p.push(e.defaultPrevented)); }); // heard last: what the page decided
  await page.click('#bRange'); await page.waitForTimeout(200); await page.evaluate(() => hideOverlay());
  assert.deepStrictEqual(await touch(page, cdp, 'trSpd', { move: 7, ms: 60 }), { ...ONE, rewritten: 0 }); // 7.8 px
  await page.evaluate(() => { __p.length = 0; });
  const send = (type, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: 330, y }] });
  await send('touchStart', 300); for (const y of [280, 240, 180, 120]) await send('touchMove', y); await send('touchEnd');
  await page.waitForTimeout(100);
  const r = await page.evaluate(() => ({ p: __p, s: [scrollX, scrollY] })); assert.ok(r.p.length > 0 && r.p.every(Boolean), 'the drag is stopped ' + JSON.stringify(r)); assert.deepStrictEqual(r.s, [0, 0]);
  // the listener itself, with a slip as iOS would send it
  const q = await page.evaluate(() => { const el = $('trSpd'), mk = (type, x) => { const t = new Touch({ identifier: 1, target: el, clientX: x, clientY: 20 }), e = new TouchEvent(type, { touches: [t], bubbles: true, cancelable: true }); el.dispatchEvent(e); return e.defaultPrevented; }; mk('touchstart', 100); return [mk('touchmove', 104), mk('touchmove', 110), mk('touchmove', 112)]; });
  assert.deepStrictEqual(q, [false, false, true]); assert.deepStrictEqual(errors, []); await page.close();
});
