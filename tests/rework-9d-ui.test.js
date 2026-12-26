// v3.27 (batch 9d) in a real browser at 667×375: the wider fixed view and the slimmer bars (no gameplay change, no switch), tap areas for
// the smaller units, the Test Range's own view as before, the blinding Gnatcloud drawn flat, How to Play and the info card's numbers.
const test = require('node:test');
const assert = require('node:assert');
const { findPlaywright, NARROW, PHONE, openPage } = require('./browser-kit');
const pw = findPlaywright(), skip = !pw && 'Playwright not installed';
let browser;
test.before(async () => { if (pw) browser = await pw.chromium.launch(); });
test.after(async () => { if (browser) await browser.close(); });
async function match(page, map) {
  await page.click('#bPlay'); await page.click(`.mapc[data-m="${map}"]`); await page.waitForTimeout(120); await page.evaluate(() => { startPick = 'left'; }); await page.click('#bMapGo'); await page.waitForTimeout(250);
  await page.evaluate(() => { game.countdown = 0; hideCountdown(); updateIntro(); for (const s of game.sides) s.aiT = 1e9; const t = document.getElementById('tipLanes'); if (t) t.remove(); speed = 0; });
}
const back = page => page.evaluate(() => { game.over = true; running = false; showMC(); });

test('the view: about a third more ground than v3.26 (its bars 32 taller, 266 rows), the same scale on every map, and nothing zooms it in a match', { skip }, async () => {
  const { page, errors } = await openPage(browser, NARROW); const S = [];
  for (const map of ['classic', 'frontier', 'dustbasin', 'isles']) {
    if (S.length) await back(page); await match(page, map);
    const v = await page.evaluate(() => ({ S: V.S, w: V.cw / V.S, h: (V.fb - V.ft) / V.S, f: V.fb - V.ft, hud: $('hud').getBoundingClientRect().height, pan: $('panel').getBoundingClientRect().height }));
    S.push(v.S); 
    const s0 = Math.min(1.35, Math.max(0.55, (v.f - 32) / 266)), k = v.w * v.h / (667 / s0 * (v.f - 32) / s0); assert.ok(k > 1.25 && k < 1.45, `${map}: ${Math.round(v.w)} × ${Math.round(v.h)}, ${k.toFixed(2)} times v3.26's`); assert.ok(v.hud <= 36 && v.pan <= 56, JSON.stringify(v));
  }
  assert.strictEqual(new Set(S).size, 1, 'one scale for every map');
  await page.mouse.move(330, 180); await page.mouse.wheel(0, -400); await page.keyboard.down('Control'); await page.mouse.wheel(0, -400); await page.keyboard.up('Control'); await page.waitForTimeout(150);
  assert.strictEqual(await page.evaluate(() => V.S), S[3]); assert.deepStrictEqual(errors, []); await page.close();
});

test('buttons: every one in the bars, the side column and the abilities takes a tap 44 tall, nothing covering it, on both phone sizes', { skip }, async () => {
  for (const dev of [NARROW, PHONE]) {
    const { page, errors } = await openPage(browser, dev); await match(page, 'frontier');
    const bad = await page.evaluate(() => {
      const out = [], own = (el, x, y) => { const h = document.elementFromPoint(x, y); return h === el || el.contains(h); };
      const q = [...document.querySelectorAll('.hbtn, .tabs button, #lanes button, #grps button, .ab, #bHome7f, #cards .card')].filter(e => e.getClientRects().length && !(e.closest('#hud') && !e.classList.contains('hbtn')));
      for (const el of q) { const b = el.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2; if (x > $('grps').getBoundingClientRect().left && el.classList.contains('card') || x > innerWidth) continue; if (!own(el, x, y - 21.5) && !(y - 21.5 < 0) || !own(el, x, y + 21.5)) out.push(`${el.id || el.className} ${el.dataset.tab || el.dataset.k || ''} ${Math.round(b.width)}×${Math.round(b.height)} at ${Math.round(b.left)},${Math.round(b.top)}`); }
      return { out, n: q.length };
    });
    assert.ok(bad.n >= 12, `${bad.n} buttons looked at`); assert.deepStrictEqual(bad.out, []); assert.deepStrictEqual(errors, []); await page.close();
  }
});

test('small units: a tap 24 px from a lone Skitterling still takes it; the nearer of two is taken', { skip }, async () => {
  const { page, errors } = await openPage(browser, NARROW); await match(page, 'classic');
  const at = await page.evaluate(() => { game.ents = game.ents.filter(e => e.kind !== 'u'); for (const n of game.nodes) n.v = -900; /* open ground: a node under the finger would win */ const a = spawnUnit(game, 0, 'skitterling', 935, 60), b = spawnUnit(game, 0, 'rifle', 985, 60); camTouched = true; cam.x = 960; clampCam(); refreshUI(true); drawNow(); const r = cv.getBoundingClientRect(); return [a, b].map(e => { const p = uScreen(e); return { id: e.id, x: r.left + p.x, y: r.top + p.y }; }); });
  const sel = () => page.evaluate(() => [...SELN]); const d = at[1].x - at[0].x; assert.ok(d > 20);
  for (const [dx, dy] of [[-24, 0], [0, 22], [-16, -16]]) { await page.mouse.click(at[0].x + dx, at[0].y + dy); assert.deepStrictEqual(await sel(), [at[0].id], `tap ${dx},${dy} ${JSON.stringify(at)} ${await page.evaluate(([x, y]) => { const r = cv.getBoundingClientRect(), h = unitHit(x - r.left, y - r.top, myUnits()); return JSON.stringify([h && h.d, document.elementFromPoint(x, y).id, $('bpName').textContent]); }, [at[0].x + dx, at[0].y + dy])}`); await page.click('#selX'); await page.waitForTimeout(420); }
  await page.mouse.click(at[1].x - d * 0.35, at[1].y); assert.deepStrictEqual(await sel(), [at[1].id], 'the nearer one'); assert.deepStrictEqual(errors, []); await page.close();
});

test('the banners, the tide pill, the frame-rate readout, the minimap and Home fit between the bars without covering each other', { skip }, async () => {
  const { page, errors } = await openPage(browser, NARROW); await match(page, 'isles');
  await page.evaluate(() => { FPS7.on = true; game.t = EV7B.T.isles.warn - 0.2; speed = 1; }); await page.waitForTimeout(900);
  const r = await page.evaluate(() => {
    speed = 0; refreshUI(true); drawNow(); if (typeof fps7Tick === 'function') fps7Tick(performance.now());
    const box = id => { const e = $(id); if (!e || !e.getClientRects().length) return null; const b = e.getBoundingClientRect(); return b.width ? [b.left, b.top, b.right, b.bottom] : null; };
    return { hud: box('hud'), panel: box('panel'), ext: box('ext'), mm: box('mm'), fps: box('fps7'), abil: box('abil'), lanes: box('lanes') };
  });
  const over = (a, b) => a && b && a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
  assert.ok(r.ext, 'a banner is up'); assert.ok(r.mm, 'the minimap is up');
  for (const [a, b] of [['ext', 'hud'], ['ext', 'panel'], ['ext', 'abil'], ['ext', 'lanes'], ['fps', 'hud'], ['fps', 'lanes'], ['fps', 'ext'], ['abil', 'panel'], ['abil', 'hud'], ['lanes', 'panel']]) assert.ok(!over(r[a], r[b]), `${a} over ${b}: ${JSON.stringify(r)}`);
  await back(page); await match(page, 'dustbasin');
  const o = await page.evaluate(() => { refreshUI(true); drawNow(); const box = id => { const b = $(id).getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; }; return { mm7f: box('mm7f'), home: box('bHome7f'), hud: box('hud'), panel: box('panel'), abil: box('abil'), lanes: box('lanes') }; });
  for (const a of ['mm7f', 'home']) for (const b of ['hud', 'panel', 'abil', 'lanes']) assert.ok(!over(o[a], o[b]), `${a} over ${b}: ${JSON.stringify(o)}`);
  assert.deepStrictEqual(errors, []); await page.close();
});

test('the Test Range: its own view as before, the Batch 9d switch', { skip }, async () => {
  const { page, errors } = await openPage(browser, NARROW); await page.evaluate(() => { trOpen(); hideOverlay(); }); await page.waitForTimeout(150);
  assert.ok(Math.abs(await page.evaluate(() => V.S) - 0.654) < 0.01); assert.ok(await page.evaluate(() => TR_RW.some(x => x[0] === 'b9d' && x[1] === 'Batch 9d'))); assert.deepStrictEqual(errors, []); await page.close();
});

test('the Gnatcloud: settled, resting and blinded draw without glow; How to Play, the Codex and the tip read its numbers', { skip }, async () => {
  const { page, errors } = await openPage(browser, NARROW); await match(page, 'classic');
  const r = await page.evaluate(() => {
    const c = spawnUnit(game, 0, 'gnatcloud', 700, 0), d = spawnUnit(game, 0, 'gnatcloud', 560, 0), e = spawnUnit(game, 1, 'rifle', 720, 10); settle9d(game, c); rest9d(game, d); for (let i = 0; i < 20; i++) { for (const s of game.sides) s.aiT = 1e9; update(game, TICK); } camTouched = true; cam.x = 660; clampCam();
    let blur = 0; const P0 = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, 'shadowBlur'); Object.defineProperty(CanvasRenderingContext2D.prototype, 'shadowBlur', { configurable: true, get() { return P0.get.call(this); }, set(v) { if (v) blur++; P0.set.call(this, v); } }); drawNow(); Object.defineProperty(CanvasRenderingContext2D.prototype, 'shadowBlur', P0);
    const K = B9D.gnat, tip = UNIT_TIPS.gnatcloud.join(' '), desc = rwShow(game, 'gnatcloud').desc; openCodex('how'); const how = document.body.textContent;
    return { blur, m: [c.gc9.m, d.gc9.m], bl: e.gb9 > game.t, tip: tip.includes(`settles there for ${K.set} s`) && tip.includes(`${K.rest} s`), desc: desc.includes(`${K.set} seconds`) && desc.includes(`${K.rest} seconds`), how: how.includes('Blinding clouds') && how.includes(`settles there for ${K.set} seconds`) };
  });
  assert.deepStrictEqual(r, { blur: 0, m: [1, 2], bl: true, tip: true, desc: true, how: true }); assert.deepStrictEqual(errors, []); await page.close();
});
