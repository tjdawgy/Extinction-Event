// v3.16 (batch 7f2) in a real browser at 667×375: the smaller open-map minimap right of the army column; Show frame rate
// (Settings) and its corner readout; the Test Range's Stress test and its result card; the free-aim Purification Beam (a drag
// sets the sweep, a plain tap sweeps toward the enemy HQ, a tap inside the strip fires) on Two-Lane and Dust Basin; "Can't
// target fog"; a column through Dust Basin's ramp; the open-map AI's flank; The Citadel's Gun's new reach.
// Screenshots: tests/screenshots/map7f2-*.png (docs/screenshots with EE_DOC_SHOTS=1).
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
const snap = async (page, name) => { fs.mkdirSync(OUT, { recursive: true }); await page.screenshot({ path: path.join(OUT, `map7f2-${name}.png`) }); };

async function match(page, map = 'dustbasin', me = 'axiarchs', foe = 'lastfist') {
  await page.click(`#meSeg [data-f="${me}"]`); await page.click(`#foeSeg [data-f="${foe}"]`); await page.click('#bPlay');
  await page.click(`.mapc[data-m="${map}"]`); await page.click('#bMapGo'); await page.waitForTimeout(300);
  await page.evaluate(() => {
    game.countdown = 0; hideCountdown(); updateIntro(); for (const s of game.sides) s.aiT = 1e9; paused = false; for (const id of ['tipLanes']) { const t = document.getElementById(id); if (t) t.remove(); }
    document.getElementById('toasts').innerHTML = '';
    window.__gscr = (u, v) => { const r = cv.getBoundingClientRect(), w = P(u, v); return [r.left + (w.x - cam.x) * V.S + V.cw / 2, r.top + (w.y - YB()) * V.S + V.A]; };
    window.__run = s => { for (let i = 0; i < Math.round(s * 60); i++) { for (const sd of game.sides) sd.aiT = 1e9; update(game, TICK); } game.events.length = 0; refreshUI(true); };
    window.__draw = () => { refreshUI(true); render(ctx, game, game.t, null, -1); draw7fUi(); };
    window.__ready = () => { const S = game.sides[myS()]; S.res.c = 99999; S.res.e = 99999; S.hq.tier = 2; for (const k in S.ab) S.ab[k] = 0; refreshUI(true); };
    window.__eyes = (u, v) => { const e = spawnUnit(game, myS(), 'eventide', u, v); ctlHold(e, u, v); e.moving = false; updateVision(game); return e.id; };
  });
}
const rect = (page, id) => page.evaluate(i => { const e = document.getElementById(i); if (!e || !e.offsetWidth) return null; const b = e.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; }, id);
const over = (a, b) => a && b && a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];

test('the open-map minimap: smaller, right of the army column (never over it), still easy to tap and drag', { skip }, async () => {
  const { page, errors } = await openPage(browser, NARROW);
  await match(page, 'dustbasin', 'lastfist', 'bloomhost');
  await page.evaluate(() => { for (let i = 0; i < 6; i++) spawnUnit(game, myS(), 'rifle', 420 + i * 10, 160); __run(0.2); __draw(); });
  await page.waitForTimeout(100);
  const m = await rect(page, 'mmc7f'), l = await rect(page, 'lanes'), h = await rect(page, 'bHome7f'), p = await rect(page, 'panel');
  assert.ok(m && l, 'both shown');
  assert.ok(!over(m, l) && m[0] >= l[2], `the minimap ${m} right of the army column ${l}`);
  assert.ok(!over(m, p) && !over(h, p), 'clear of the bottom panel');
  const w = m[2] - m[0], hh = m[3] - m[1];
  assert.ok(w <= 110 && hh <= 64, `smaller (${w}×${hh}; v3.14: 124×72 at this height)`);
  assert.ok(w >= 96 && hh >= 54, 'still big enough to tap and drag');
  // a tap on its right end moves the camera east; a drag back moves it west
  const x0 = await page.evaluate(() => cam.x);
  await page.mouse.move(m[2] - 8, (m[1] + m[3]) / 2); await page.mouse.down(); const x1 = await page.evaluate(() => cam.x);
  await page.mouse.move(m[0] + 8, (m[1] + m[3]) / 2, { steps: 4 }); await page.mouse.up(); const x2 = await page.evaluate(() => cam.x);
  assert.ok(x1 > x0 + 200 && x2 < x1 - 200, `tap ${x0} → ${x1}, drag → ${x2}`);
  await page.evaluate(() => { home7f(); __draw(); });
  await snap(page, 'minimap');
  assert.deepStrictEqual(errors, []);
  await page.close();
});

test('Show frame rate: off by default; on in Settings shows fps and ms in the corner during a match; off hides it', { skip }, async () => {
  const { page, errors } = await openPage(browser, NARROW);
  assert.strictEqual(await page.evaluate(() => FPS7.on), false, 'off by default');
  await page.evaluate(() => showSettings(() => showMC()));
  await page.click('#t_fps [data-v="1"]');
  assert.strictEqual(await page.evaluate(() => localStorage.getItem('extinctionEvent.fps')), '1', 'saved');
  await page.evaluate(() => showMC());
  await match(page, 'dustbasin', 'lastfist', 'bloomhost');
  await page.waitForTimeout(900);
  const r = await page.evaluate(() => { const e = $('fps7'), b = e.getBoundingClientRect(); return { hide: e.classList.contains('hide'), txt: e.textContent, b: [b.left, b.top, b.right, b.bottom], hud: $('hud').getBoundingClientRect().bottom, W: innerWidth }; });
  assert.ok(!r.hide && /\d+ fps \d+\.\d ms/.test(r.txt), JSON.stringify(r));
  assert.ok(r.b[1] >= r.hud && r.b[0] >= 0 && r.b[2] < r.W / 3, 'in the top-left corner under the top bar');
  assert.ok(!over(r.b, await rect(page, 'lanes')), 'not over the army column');
  const css = await page.evaluate(() => { const s = getComputedStyle($('fps7')); return [s.filter, s.boxShadow, s.textShadow, s.pointerEvents]; });
  assert.deepStrictEqual(css, ['none', 'none', 'none', 'none'], 'crisp: no filter, shadow or glow; never takes a tap');
  await snap(page, 'fps');
  await page.evaluate(() => fps7Set(false)); await page.waitForTimeout(100);
  assert.ok(await page.evaluate(() => $('fps7').classList.contains('hide')), 'off: hidden');
  assert.deepStrictEqual(errors, []);
  await page.close();
});

test('the Stress test (Test Range): 200 units on Dust Basin, then the average and worst frame rate on screen', { skip }, async () => {
  const { page, errors } = await openPage(browser, NARROW);
  await page.evaluate(() => { STRESS7.dur = 5; trOpen(); });
  await page.evaluate(() => { if (!$('trStress') || !$('trStress').offsetWidth) trSetup(); }); await page.waitForTimeout(100);
  await page.click('#trStress'); await page.waitForTimeout(1500);
  const mid = await page.evaluate(() => ({ map: MAP.id, units: game.ents.filter(e => e.kind === 'u').length, facs: [...new Set(game.ents.filter(e => e.kind === 'u').map(e => UDEF[e.type].fac || 'lastfist'))].sort(), on: STRESS7.on, spec: game.spectate, sp: speed }));
  assert.deepStrictEqual([mid.map, mid.on, mid.spec, mid.sp], ['dustbasin', true, true, 1]);
  assert.ok(mid.units >= 190, `200 units (${mid.units})`); assert.deepStrictEqual(mid.facs, ['axiarchs', 'bloomhost', 'lastfist'], 'the three factions mixed');
  await snap(page, 'stress-run');
  await page.waitForFunction(() => STRESS7.res, null, { timeout: 30000 });
  await page.waitForTimeout(200);
  const R = await page.evaluate(() => ({ res: STRESS7.res, txt: $('overlay') ? $('overlay').textContent : document.body.textContent }));
  assert.ok(R.res.avgFps > 0 && R.res.worstFps > 0 && R.res.worstFps <= R.res.avgFps && R.res.frames > 5, JSON.stringify(R.res));
  assert.match(R.txt, /Average/); assert.match(R.txt, /Worst frame/); assert.match(R.txt, /fps/);
  await snap(page, 'stress');
  await page.click('#bSt7Tr'); await page.waitForTimeout(200);
  assert.ok(await page.evaluate(() => TR.on || !!document.getElementById('trSet')), 'back to the Test Range');
  assert.deepStrictEqual(errors, []);
  await page.close();
});

for (const [map, spot] of [['twolane', [1100, 0]], ['dustbasin', [700, -300]]]) {
  test(`the Purification Beam on ${map}: a drag from a spot in view sets the sweep; a tap inside the strip fires it; a plain tap sweeps toward the enemy HQ`, { skip }, async () => {
    const { page, errors } = await openPage(browser, NARROW);
    await match(page, map);
    await page.evaluate(([u, v]) => { __ready(); __eyes(u, v - 40); camJump(u, v + 140); __draw(); }, spot);
    await page.click('#abil [data-k="beam"]');
    const [x, y] = await page.evaluate(([u, v]) => __gscr(u, v), spot);
    // a drag straight down the screen (south)
    await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x, y + 30, { steps: 3 }); await page.mouse.move(x, y + 70, { steps: 3 }); await page.mouse.up();
    let a = await page.evaluate(() => ({ placed: aim.placed, ok: aim.ok, u: aim.u, v: aim.v, du: aim.du, dv: aim.dv, txt: $('aimTxt').textContent }));
    assert.ok(a.placed && a.ok && Math.hypot(a.u - spot[0], a.v - spot[1]) < 12, JSON.stringify(a));
    assert.ok(a.dv > 0.97 && Math.abs(a.du) < 0.2, `south: ${a.du}, ${a.dv}`);
    assert.match(a.txt, /tap inside the strip/);
    await page.evaluate(() => __draw()); await page.waitForTimeout(50);
    await snap(page, `beam-${map === 'twolane' ? 'lane' : 'open'}`);
    // fire: a tap inside the strip
    const [fx, fy] = await page.evaluate(([u, v]) => __gscr(u, v + 30), spot);
    assert.strictEqual(await page.evaluate(([x, y]) => document.elementFromPoint(x, y) === cv, [fx, fy]), true, 'the field under the tap');
    await page.mouse.click(fx, fy);
    const b = await page.evaluate(() => { const x = game.abil.find(q => q.k === 'beam'); return x ? { u: x.u, v: x.v, du: x.du, dv: x.dv, aim: !!aim } : { none: 1, toasts: $('toasts').textContent, aim: aim && { ...aim }, t: $('aimTxt').textContent }; });
    assert.ok(!b.none && !b.aim && b.dv > 0.97 && Math.abs(b.u - a.u) < 1e-6, `fired the strip it showed: ${JSON.stringify(b)}`);
    await page.evaluate(() => { __run(3.6); __draw(); }); await page.waitForTimeout(50);
    await snap(page, `beam-${map === 'twolane' ? 'lane' : 'open'}-sweep`);
    // a plain tap: toward the enemy HQ
    await page.evaluate(() => { __run(1); __ready(); });
    await page.click('#abil [data-k="beam"]');
    await page.mouse.click(x, y);
    a = await page.evaluate(() => { const o = game.sides[1 - myS()].hq, d = [o.u - aim.u, o.v - aim.v], l = Math.hypot(...d); return { du: aim.du, dv: aim.dv, eu: d[0] / l, ev: d[1] / l, ok: aim.ok }; });
    assert.ok(a.ok && Math.abs(a.du - a.eu) < 0.01 && Math.abs(a.dv - a.ev) < 0.01, JSON.stringify(a));
    assert.deepStrictEqual(errors, []);
    await page.close();
  });
}

test('the Beam in fog: "Can\'t target fog", nothing placed', { skip }, async () => {
  const { page, errors } = await openPage(browser, NARROW);
  await match(page, 'dustbasin');
  await page.evaluate(() => { __ready(); camJump(1450, 100); __draw(); });
  await page.click('#abil [data-k="beam"]');
  const [x, y] = await page.evaluate(() => __gscr(1450, 100));
  assert.ok(await page.evaluate(([u, v]) => !game.fog[myS()].vis[cellOf(u, v)], [1450, 100]), 'that spot is in fog');
  await page.mouse.click(x, y); await page.waitForTimeout(120);
  const r = await page.evaluate(() => ({ ok: aim && aim.ok, txt: $('aimTxt').textContent, toasts: $('toasts').textContent, n: game.abil.length }));
  assert.ok(!r.ok && /Can't target fog/.test(r.txt) && /Can't target fog/.test(r.toasts) && r.n === 0, JSON.stringify(r));
  await page.evaluate(() => __draw()); await snap(page, 'fog');
  assert.deepStrictEqual(errors, []);
  await page.close();
});

test('a column through Dust Basin\'s ramp; the open-map AI\'s flank; The Citadel\'s Gun\'s reach (screenshots)', { skip }, async () => {
  const { page, errors } = await openPage(browser, NARROW);
  await match(page, 'dustbasin', 'lastfist', 'bloomhost');
  const n = await page.evaluate(() => {
    const us = []; for (let i = 0; i < 20; i++) { const e = spawnUnit(game, myS(), i % 4 ? 'rifle' : 'tank', 200 + (i % 5) * 22, 300 + Math.floor(i / 5) * 22); ctlHold(e, e.u, e.v); us.push(e); }
    command(game, myS(), us.map(e => e.id), 'go', 420, -260); NAV.st7f2.wait = 0;
    for (const f of game.fog) { f.vis.fill(1); f.exp.fill(1); }
    NAV.st7g.file = 0; __run(9); camJump(400, 40); __draw(); return NAV.st7f2.wait + NAV.st7g.file;
  });
  assert.ok(n > 0, 'units waited their turn (v3.17, b7g: or kept their files abreast)');
  await snap(page, 'ramp');
  // the AI's flank: its direct route's entry held by our army, it goes by the other route
  const fl = await page.evaluate(() => {
    const e = 1 - myS(), S = game.sides[e], g0 = pos7f2(e, 'gate'), mine = [];
    for (let i = 0; i < 14; i++) mine.push(spawnUnit(game, e, i % 2 ? 'skitterling' : 'spitter', g0[0] + (i % 5) * 18 - 36, g0[1] + Math.floor(i / 5) * 18));
    S.stance = 'attack'; S.pushMode = 'all'; S.stanceAt = game.t; S.p7 = null; S.t7 = 0;
    const D = Object.assign({}, aiDiff(game, e), { label: 'Hard' }); S.dials = dialsOf('economist', 'Hard'); // v3.20: the rules read the side's own settings, not the arguments
    ai7f2(game, e, D, { kind: 'economist' }, mine, [], armyValue(mine), 2000); const r0 = S.p7.a.fl ? (S.p7.a.r === 'n' ? 's' : 'n') : S.p7.a.r; S.p7 = null; S.t7 = 0; // v3.18: the AI's own direct route (n and s are within about 1% from the gate: a sort by length from the gate alone flipped with b7h's mirrored paths)
    const at = pos7f2(myS(), POS7F2.dustbasin.entry[r0]);
    const T = []; for (let i = 0; i < 10; i++) { const u = spawnUnit(game, myS(), 'heavy', at[0] + (i % 4) * 18, at[1] + Math.floor(i / 4) * 18); ctlHold(u, u.u, u.v); T.push({ type: 'heavy', u: u.u, v: u.v, w: 1, fresh: true }); }
    ai7f2(game, e, D, { kind: 'economist' }, mine, T, armyValue(mine), 2000);
    const r = S.p7.a.r; for (const u of mine) { [u.u, u.v] = route7f2(e, r)[0]; }
    S.t7 = 0; ai7f2(game, e, D, { kind: 'economist' }, mine, T, armyValue(mine), 2000);
    for (let k = 0; k < 6; k++) { __run(1); S.t7 = 0; ai7f2(game, e, D, { kind: 'economist' }, mine.filter(u => u.hp > 0), T, armyValue(mine), 2000); }
    const c = mine.reduce((a, u) => [a[0] + u.u / mine.length, a[1] + u.v / mine.length], [0, 0]); camJump(c[0], c[1]); paused = true; for (const f of game.fog) { f.vis.fill(1); f.exp.fill(1); } __draw();
    return { direct: r0, r, fl: S.p7.a.fl, c, cam: [cam.x, cam.y], pos: mine.slice(0, 4).map(u => [Math.round(u.u), Math.round(u.v), u.hp, u.side]) };
  });
  assert.ok(fl.r !== fl.direct && fl.fl === 1, JSON.stringify(fl));
  await snap(page, 'flank');
  await page.close();
  const p2 = await openPage(browser, NARROW);
  await match(p2.page, 'citadel', 'lastfist', 'bloomhost');
  const R = await p2.page.evaluate(() => { const G = game.nodes.find(n => n.t7 === 'gun'); G.owner = myS(); G.prog = myS() ? -100 : 100; for (const f of game.fog) { f.vis.fill(1); f.exp.fill(1); } camJump(1150, -20); __draw(); return gunR7(game); });
  assert.strictEqual(R, 160);
  const [gx, gy] = await p2.page.evaluate(() => __gscr(1150, -55)); await p2.page.mouse.click(gx, gy); await p2.page.waitForTimeout(150);
  assert.match(await p2.page.evaluate(() => document.body.textContent), /range 160/i, 'its card gives the new reach');
  await snap(p2.page, 'citadel-gun');
  assert.deepStrictEqual([...errors, ...p2.errors], []);
  await p2.page.close();
});
