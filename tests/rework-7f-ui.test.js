// v3.14 (batch 7f1) in a real browser at 667×375: Dust Basin on the map select (the Experimental tag, its preview), a match start
// (the camera on your base, no intro zoom), the corner minimap (tap and drag jump, the view rectangle), Home, two fingers pan while
// one finger still draws the box, the camera stays inside the map, no zoom of any kind, Attack then a tap on a spot (an
// attack-move), an off-screen attack pinged on the minimap, a group through a crater opening, a big fight; lane maps keep their view
// (no corner minimap). Screenshots: tests/screenshots/map7f-*.png (docs/screenshots with EE_DOC_SHOTS=1).
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { findPlaywright, NARROW, openPage } = require('./browser-kit');

const pw = findPlaywright(), skip = !pw && 'Playwright not installed';
let browser;
test.before(async () => { if (pw) browser = await pw.chromium.launch(); });
test.after(async () => { if (browser) await browser.close(); });
const OUT = process.env.EE_DOC_SHOTS ? path.join(__dirname, '..', 'docs', 'screenshots') : path.join(__dirname, 'screenshots');
const snap = async (page, name) => { fs.mkdirSync(OUT, { recursive: true }); await page.screenshot({ path: path.join(OUT, `map7f-${name}.png`) }); };

async function match(page, map = 'dustbasin', me = 'lastfist', foe = 'bloomhost') {
  await page.click(`#meSeg [data-f="${me}"]`); await page.click(`#foeSeg [data-f="${foe}"]`); await page.click('#bPlay');
  await page.click(`.mapc[data-m="${map}"]`); await page.click('#bMapGo'); await page.waitForTimeout(300);
  await page.evaluate(() => {
    game.countdown = 0; hideCountdown(); updateIntro(); for (const s of game.sides) s.aiT = 1e9; paused = false; for (const id of ['tipLanes']) { const t = document.getElementById(id); if (t) t.remove(); }
    window.__gscr = (u, v) => { const r = cv.getBoundingClientRect(), w = P(u, v); return [r.left + (w.x - cam.x) * V.S + V.cw / 2, r.top + (w.y - YB()) * V.S + V.A]; };
    window.__run = s => { for (let i = 0; i < Math.round(s * 60); i++) { for (const sd of game.sides) sd.aiT = 1e9; update(game, TICK); } game.events.length = 0; refreshUI(true); };
    window.__lit = () => { for (const f of game.fog) { f.vis.fill(1); f.exp.fill(1); } };
    window.__draw = () => { refreshUI(true); render(ctx, game, game.t, null, -1); draw7fUi(); };
    // synthetic touch pointers on the field (two at once: Playwright's mouse has one)
    window.__ptr = (type, id, x, y) => cv.dispatchEvent(new PointerEvent(type, { pointerId: id, pointerType: 'touch', isPrimary: id === 1, clientX: x, clientY: y, bubbles: true, cancelable: true }));
  });
}
const sel = page => page.evaluate(() => [...SELN].sort((a, b) => a - b));

test('Dust Basin on the map select: listed with an Experimental tag and its preview; not listed with b7f off', { skip }, async () => {
  const { page, errors } = await openPage(browser, NARROW);
  await page.click('#bPlay');
  const c = await page.evaluate(() => { const b = document.querySelector('.mapc[data-m="dustbasin"]'); return b && { tag: (b.querySelector('.exp') || {}).textContent, cv: !!b.querySelector('canvas'), name: b.textContent }; });
  assert.ok(c && c.tag === 'Experimental' && c.cv && /Dust Basin/.test(c.name), JSON.stringify(c));
  await page.click('.mapc[data-m="dustbasin"]'); await page.waitForTimeout(100);
  await page.evaluate(() => { const b = document.querySelector('.mapc[data-m="dustbasin"]'); b.scrollIntoView({ block: 'center', inline: 'center' }); });
  await snap(page, 'select');
  await page.evaluate(() => { REWORK.b7f = false; }); await page.click('#bMapBack').catch(() => {}); await page.click('#bPlay').catch(() => {});
  assert.ok(await page.evaluate(() => !document.querySelector('.mapc[data-m="dustbasin"]')), 'not listed with b7f off');
  await page.evaluate(() => { REWORK.b7f = true; });
  assert.deepStrictEqual(errors, []);
  await page.close();
});

test('a match start: the camera on your base (no intro zoom); the corner minimap and Home fit and are easy to tap; Home and the minimap move the camera; lane maps have none', { skip }, async () => {
  const { page, errors } = await openPage(browser, NARROW);
  await match(page);
  const s = await page.evaluate(() => { __draw(); const B = MAP.bases[myS()], [x, y] = __gscr(B.hq[0], B.hq[1]), f = cv.getBoundingClientRect(), m = $('mmc7f').getBoundingClientRect(), h = $('bHome7f').getBoundingClientRect(), bar = $('hud').getBoundingClientRect(), pan = $('panel') ? $('panel').getBoundingClientRect() : null;
    return { x, y, W: innerWidth, H: innerHeight, f: { t: f.top, b: f.bottom }, S: V.S, m: [m.left, m.top, m.right, m.bottom], h: [h.left, h.top, h.width, h.height], hud: bar.bottom, show: !$('mm7f').classList.contains('hide'), pan: pan && pan.top }; });
  assert.ok(s.show, 'the corner minimap shows');
  assert.ok(s.x > 40 && s.x < s.W - 40 && s.y > s.hud && s.y < s.H, `your HQ on screen at the start ${JSON.stringify(s)}`);
  assert.ok(s.m[0] >= 0 && s.m[2] <= s.W && s.m[1] >= s.hud && s.m[3] <= s.H, 'the minimap inside the screen, below the top bar');
  assert.ok(s.m[2] - s.m[0] >= 100 && s.m[3] - s.m[1] >= 60, 'big enough to tap');
  assert.ok(s.h[2] >= 44 && s.h[3] >= 44, 'Home is 44 pt');
  const S0 = s.S;
  await snap(page, 'start');
  // tap the minimap's middle: the camera on the map's middle; drag along it: the camera follows
  const m = s.m, mx = (m[0] + m[2]) / 2, my = (m[1] + m[3]) / 2;
  await page.mouse.click(mx, my);
  let c = await page.evaluate(() => ({ x: cam.x, v: (cam.y + (Y_TOP + Y_BOT) / 2) / DY }));
  assert.ok(Math.abs(c.x - 950) < 60, `minimap tap: the camera on the middle (${Math.round(c.x)})`);
  await page.mouse.move(mx, my); await page.mouse.down(); await page.mouse.move(m[2] - 6, m[1] + 6, { steps: 4 }); await page.mouse.up();
  c = await page.evaluate(() => ({ x: cam.x, y: cam.y }));
  assert.ok(c.x > 1300, `minimap drag: the camera follows to the north-east (${Math.round(c.x)})`);
  await page.evaluate(() => { __lit(); __draw(); }); await snap(page, 'minimap');
  await page.click('#bHome7f');
  const h = await page.evaluate(() => { const B = MAP.bases[myS()], [x, y] = __gscr(B.hq[0], B.hq[1]); return { x, y }; });
  assert.ok(h.x > 40 && h.x < s.W - 40 && h.y > s.hud && h.y < s.H, 'Home: your HQ back on screen');
  assert.strictEqual(await page.evaluate(() => V.S), S0, 'no zoom');
  // lane maps: no corner minimap
  await page.evaluate(() => { game = null; showStart(); }); await page.waitForTimeout(100);
  await page.evaluate(() => showMC()).catch(() => {}); await page.waitForTimeout(100);
  await match(page, 'classic');
  assert.ok(await page.evaluate(() => { __draw(); return $('mm7f').classList.contains('hide'); }), 'Classic: no corner minimap');
  assert.deepStrictEqual(errors, []);
  await page.close();
});

test('two fingers pan (no tap, no box, nothing selected); one finger still draws the box; the camera stays inside the map; no zoom', { skip }, async () => {
  const { page, errors } = await openPage(browser, NARROW);
  await match(page);
  const I = await page.evaluate(() => {
    cam.x = 700; cam.vx = 0; cam.y = 0 * DY - (Y_TOP + Y_BOT) / 2; clampCam(); __lit();
    const at = (t, u, v) => spawnUnit(game, 0, t, u, v).id, out = [at('rifle', 660, -40), at('rifle', 690, -20), at('tank', 720, 0)];
    for (const e of game.ents) if (e.kind === 'u') e.hp = e.maxHp = 1e6; __draw(); return out;
  });
  const S0 = await page.evaluate(() => V.S);
  // two fingers down on the units, both move left and up: the camera pans right and down; nothing is selected
  const c0 = await page.evaluate(() => [cam.x, cam.y]);
  const [ax, ay] = await page.evaluate(() => __gscr(690, -20));
  await page.evaluate(([x, y]) => { __ptr('pointerdown', 1, x - 30, y); }, [ax, ay]);
  await page.waitForTimeout(120);
  await page.evaluate(([x, y]) => { __ptr('pointerdown', 2, x + 30, y); }, [ax, ay]);
  for (let k = 1; k <= 6; k++) await page.evaluate(([x, y, k]) => { __ptr('pointermove', 1, x - 30 - k * 25, y - k * 6); __ptr('pointermove', 2, x + 30 - k * 25, y - k * 6); }, [ax, ay, k]);
  await page.waitForTimeout(400); // longer than the box's hold: the first finger never turns into a box
  const mid = await page.evaluate(() => ({ on: P7F.on, gest: !!gest, cam: [cam.x, cam.y] }));
  assert.ok(mid.on && !mid.gest, 'two fingers: a pan, no one-finger gesture');
  assert.ok(mid.cam[0] - c0[0] > 120 / 0.921 && mid.cam[1] - c0[1] > 20, `the camera moved with the fingers ${JSON.stringify([c0, mid.cam])}`);
  await page.evaluate(() => __draw()); await snap(page, 'pan');
  await page.evaluate(([x, y]) => { __ptr('pointerup', 2, x + 30 - 150, y - 36); __ptr('pointerup', 1, x - 30 - 150, y - 36); }, [ax, ay]);
  await page.waitForTimeout(100);
  assert.deepStrictEqual(await sel(page), [], 'a pan selects nothing and taps nothing');
  assert.strictEqual(await page.evaluate(() => game.sides[0].direct && game.ents.filter(e => e.kind === 'u' && e.side === 0).every(e => !e.po || e.po.o === 'hold')), true, 'no order given');
  // one finger: hold, then drag: the box selects the three
  await page.evaluate(() => { cam.x = 700; cam.vx = 0; cam.y = -(Y_TOP + Y_BOT) / 2; clampCam(); __draw(); });
  const box = await page.evaluate(ids => { const p = ids.map(i => { const e = game.ents.find(x => x.id === i), q = uScreen(e), r = cv.getBoundingClientRect(); return [r.left + q.x, r.top + q.y]; }); return [Math.min(...p.map(q => q[0])) - 20, Math.min(...p.map(q => q[1])) - 18, Math.max(...p.map(q => q[0])) + 20, Math.max(...p.map(q => q[1])) + 22]; }, I);
  await page.mouse.move(box[0], box[1]); await page.mouse.down(); await page.waitForTimeout(380);
  await page.mouse.move(box[2], box[3], { steps: 6 }); await page.mouse.up(); await page.waitForTimeout(80);
  assert.deepStrictEqual(await sel(page), [...I].sort((a, b) => a - b), 'one finger: the box still selects');
  // the camera stays inside the map: pan far past every edge
  for (const [dx, dy] of [[4000, 4000], [-4000, -4000]]) {
    await page.evaluate(([dx, dy]) => { __ptr('pointerdown', 7, 300, 200); __ptr('pointerdown', 8, 360, 200); __ptr('pointermove', 7, 300 + dx, 200 + dy); __ptr('pointermove', 8, 360 + dx, 200 + dy); __ptr('pointerup', 7, 300 + dx, 200 + dy); __ptr('pointerup', 8, 360 + dx, 200 + dy); }, [dx, dy]);
    const r = await page.evaluate(() => { const x = cam.x, y = cam.y; clampCam(); return { same: x === cam.x && y === cam.y, x, y, lo: CAMY.min, hi: CAMY.max }; });
    assert.ok(r.same && r.y >= r.lo - 1e-6 && r.y <= r.hi + 1e-6, `inside the map ${JSON.stringify(r)}`);
  }
  // no zoom of any kind: a pinch (two fingers apart) and a ctrl-wheel change nothing
  await page.evaluate(() => { __ptr('pointerdown', 11, 300, 200); __ptr('pointerdown', 12, 340, 200); __ptr('pointermove', 11, 200, 200); __ptr('pointermove', 12, 440, 200); __ptr('pointerup', 11, 200, 200); __ptr('pointerup', 12, 440, 200); });
  await page.mouse.move(300, 200); await page.keyboard.down('Control'); await page.mouse.wheel(0, -400); await page.keyboard.up('Control');
  assert.strictEqual(await page.evaluate(() => V.S), S0, 'no zoom');
  assert.deepStrictEqual(errors, []);
  await page.close();
});

test('Attack, then a tap on a spot: an attack-move there (no lane picker); a group through the crater opening; an off-screen attack pinged; a big fight', { skip }, async () => {
  const { page, errors } = await openPage(browser, NARROW);
  await match(page);
  const ids = await page.evaluate(() => {
    game.guards = game.guards.filter(x => x.f7h === undefined); // v3.18 (b7h): the crater's Feral pack cleared (a tap on it would target it; Ferals: tests/rework-7h-ui.test.js)
    __lit(); const out = []; for (let i = 0; i < 12; i++) out.push(spawnUnit(game, 0, ['rifle', 'heavy', 'tank'][i % 3], 640 + (i % 4) * 22, -120 + Math.floor(i / 4) * 22).id);
    for (const e of game.ents) if (e.kind === 'u') ctlHold(e, e.u, e.v);
    cam.x = 760; cam.vx = 0; cam.y = -120 * DY - (Y_TOP + Y_BOT) / 2; clampCam(); __draw(); return out;
  });
  const b = await page.evaluate(ids => { const p = ids.map(i => { const e = game.ents.find(x => x.id === i), q = uScreen(e), r = cv.getBoundingClientRect(); return [r.left + q.x, r.top + q.y]; }); return [Math.min(...p.map(q => q[0])) - 24, Math.min(...p.map(q => q[1])) - 22, Math.max(...p.map(q => q[0])) + 24, Math.max(...p.map(q => q[1])) + 24]; }, ids);
  await page.mouse.move(b[0], b[1]); await page.mouse.down(); await page.waitForTimeout(380); await page.mouse.move(b[2], b[3], { steps: 6 }); await page.mouse.up(); await page.waitForTimeout(80);
  assert.strictEqual((await sel(page)).length, 12);
  await page.click('#cmdbar [data-c="attack"]'); await page.waitForTimeout(80);
  const a = await page.evaluate(() => ({ aim: !$('aim').classList.contains('hide'), txt: $('aimTxt').textContent, pick: !$('lpick').classList.contains('hide') }));
  assert.ok(a.aim && /Tap a spot/.test(a.txt) && !a.pick, `the aim banner, not the lane picker ${JSON.stringify(a)}`);
  const [tx, ty] = await page.evaluate(() => __gscr(900, -60)); await page.mouse.click(tx, ty); await page.waitForTimeout(80);
  const o = await page.evaluate(ids => ids.map(i => game.ents.find(e => e.id === i).po), ids);
  assert.ok(o.every(p => p.o === 'attack' && p.au != null && Math.hypot(p.au - 900, p.av + 60) < 120), JSON.stringify(o[0]));
  assert.ok(await page.evaluate(() => $('aim').classList.contains('hide')), 'the aim banner gone after the order');
  await page.evaluate(() => { __run(2.5); __lit(); __draw(); }); await snap(page, 'attack');
  // into the crater through its north opening: everyone arrives, the group through the choke on the way
  await page.evaluate(ids => { command(game, 0, ids, 'go', 950, 20); }, ids);
  await page.evaluate(() => { __run(6); const e = game.ents.filter(x => x.kind === 'u' && x.side === 0); const u = e.reduce((a, x) => a + x.u, 0) / e.length, v = e.reduce((a, x) => a + x.v, 0) / e.length; cam.x = u; cam.y = v * DY - (Y_TOP + Y_BOT) / 2; clampCam(); __lit(); __draw(); });
  await snap(page, 'choke');
  const fin = await page.evaluate(ids => { __run(25); return ids.map(i => { const e = game.ents.find(x => x.id === i); return Math.hypot(e.u - 950, e.v - 20); }); }, ids);
  assert.ok(fin.every(d => d < 160), `everyone in the crater ${fin.map(Math.round)}`);
  // an attack on your units off screen: a minimap ping
  const p = await page.evaluate(() => { const e = spawnUnit(game, 0, 'rifle', 1700, -400); cam.x = 400; cam.y = 0; clampCam(); e.hp -= 5; e.lastHurt = game.t; alerts.pings.length = 0; alertTick(game); return alerts.pings.map(q => [q.kind, Math.round(q.u)]); });
  assert.ok(p.some(q => q[0] === 'unit' && q[1] === 1700), JSON.stringify(p));
  // a big fight: 30 against 30 in the crater
  await page.evaluate(() => {
    for (let i = 0; i < 30; i++) { const e = spawnUnit(game, 1, ['skitterling', 'spitter', 'ravager'][i % 3], 1020 + (i % 6) * 18, -60 + Math.floor(i / 6) * 22); e.hp = e.maxHp; }
    for (let i = 0; i < 18; i++) spawnUnit(game, 0, ['rifle', 'heavy', 'tank'][i % 3], 880 + (i % 6) * 18, -60 + Math.floor(i / 6) * 22);
    for (const e of game.ents) if (e.kind === 'u' && e.hp > 1e5) e.hp = e.maxHp = 300;
    __run(3); cam.x = 960; cam.y = 0 * DY - (Y_TOP + Y_BOT) / 2; clampCam(); __lit(); __draw(); });
  await snap(page, 'fight');
  assert.deepStrictEqual(errors, []);
  await page.close();
});
