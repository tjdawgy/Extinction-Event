// v3.33: the Mars rebels' screenshots and the one Test Range fight at 667x375, with real taps.
//   node tests/rebels-shots.js [out dir]   → docs/screenshots/rebels-{row,fight,fire,tractor,choice}-667x375.png, and the fight's result
const path = require('path');
const { findPlaywright, NARROW, openPage } = require('./browser-kit');
const OUT = process.argv[2] || path.join(__dirname, '..', 'docs', 'screenshots');
(async () => {
  const browser = await findPlaywright().chromium.launch();
  const shot = (page, name) => page.screenshot({ path: path.join(OUT, `rebels-${name}-667x375.png`) });
  const quiet = async page => { await page.evaluate(() => { for (const t of document.querySelectorAll('#toasts > *')) t.remove(); }); await page.waitForTimeout(80); };
  const pick = async (page, side, fac, n, type) => {
    if (await page.evaluate(() => document.getElementById('ov').classList.contains('hide'))) await page.click('#trTool');
    await page.click(`#trPs button[data-k="${side}"]`); await page.click(`#trPf button[data-k="${fac}"]`); await page.click(`#trPn button[data-k="${n}"]`); await page.click(`#trU button[data-type="${type}"]`);
  };
  const rowY = (page, f) => page.evaluate(f => { const T = trView(0); return T.y0 + (T.y1 - T.y0) * f; }, f);
  const put = async (page, side, fac, n, type, x, f) => { await pick(page, side, fac, n, type); await page.mouse.click(x, await rowY(page, f)); await page.waitForTimeout(40); const k = await page.evaluate(t => game.ents.filter(e => e.type === t).length, type); if (process.env.EE_TMP) console.log(type, k, await page.evaluate(() => document.body.classList.contains('info-open'))); };
  const open = async () => { const o = await openPage(browser, NARROW); await o.page.click('#bRange'); await o.page.waitForTimeout(300); return o; };
  const look = async () => {
    const { page, errors } = await open();
    await page.click('#trPf button[data-k="rebels"]'); await quiet(page); await shot(page, 'choice');
    await page.evaluate(() => { let u = 720; for (const t of ['rifle', 'heavy', 'tank', 'rbhand', 'rbrifle', 'rbflame', 'rbtruck', 'rbtractor']) { const w = { tank: 46, rbtruck: 42, rbtractor: 48 }[t] || 22; u += w; rangeUnit(game, t[0] === 'r' && t[1] === 'b' ? 1 : 0, t, u, 40).face = 1; u += w; } hideOverlay(); });
    await quiet(page); await shot(page, 'row');
    await page.close();
  };
  const near = async (name, side0, side1, zoom, cx, until) => { // a close-up of a small real fight, paused at the moment wanted
    const { page, errors } = await open();
    await page.evaluate(([a, b]) => { const P = (s, [t, u, v, n]) => trPlace([0], u, v, { kind: 'u', type: t, fac: rangeFac(t) }, s, n); a.forEach(q => P(0, q)); b.forEach(q => P(1, q)); hideOverlay(); }, [side0, side1]);
    await page.click('#trGo'); await page.waitForFunction(until, null, { polling: 30, timeout: 9000 }); await page.click('#trGo'); await page.evaluate(([z, x, y]) => { trZoom = () => { V.zoom = z; V.S = V.S0 * z; cam.x = x; V.A = y - (15 - YB()) * V.S; }; for (const e of game.ents) e.hitT = 0; }, [zoom, cx, zoom > 2.2 ? 262 : 215]); await page.waitForTimeout(250); await quiet(page); await shot(page, name); console.log(name, errors);
    await page.close();
  };
  const fight = async () => {
    const { page, errors } = await open();
    for (const [side, fac, n, t, x, f] of [[0, 'lastfist', 1, 'tank', 110, 0.68], [0, 'lastfist', 1, 'heavy', 170, 0.35], [0, 'lastfist', 1, 'heavy', 170, 0.95], [0, 'lastfist', 10, 'rifle', 225, 0.66],
[1, 'rebels', 5, 'rbrifle', 560, 0.62], [1, 'rebels', 1, 'rbtruck', 610, 0.3], [1, 'rebels', 1, 'rbtruck', 610, 0.95], [1, 'rebels', 1, 'rbtractor', 450, 0.32], [1, 'rebels', 3, 'rbflame', 505, 0.6], [1, 'rebels', 3, 'rbrifle', 530, 0.97], [1, 'rebels', 10, 'rbhand', 445, 0.78]]) await put(page, side, fac, n, t, x, f);
    console.log('start', await page.evaluate(() => { const n = [{}, {}]; for (const e of game.ents) n[e.side][e.type] = (n[e.side][e.type] || 0) + 1; return JSON.stringify(n); }));
    const marks = [2, 3.5, 5, 6.5, 8, 10, 13, 17];
    await page.evaluate(() => { if (!document.getElementById('ov').classList.contains('hide')) hideOverlay(); });
    await page.click('#trGo');
    for (let i = 0; i < 400; i++) {
      const s = await page.evaluate(() => ({ t: game.t, w: game.wipe, f: game.acid.filter(a => a.kind === 'rbfire' && game.t - a.t0 > 0.5 && a.end - game.t > 2 && game.ents.some(e => e.side === 0 && Math.hypot(e.u - a.u, e.v - a.v) < 38)).length }));
      if (marks.length && s.t > marks[0]) { await quiet(page); await page.screenshot({ path: path.join(process.env.EE_TMP || OUT, `f${marks[0]}.png`) }); if (marks.shift() === 8) await shot(page, 'fight'); }
      if (s.w) break; await page.waitForTimeout(120);
    }
    console.log('end', await page.evaluate(() => { const n = [{}, {}]; for (const e of game.ents) if (e.hp > 0) (n[e.side][e.type] = n[e.side][e.type] || []).push(Math.round(e.hp) + '/' + e.maxHp); return JSON.stringify({ t: game.t, wipe: game.wipe, n, r: rangeRead(game) }); }), errors);
    await page.close();
  };
  await Promise.all([look(), near('tractor', [['rifle', 755, 30, 3]], [['rbtractor', 850, 30, 1]], 2.6, 790, () => { const T = game.ents.find(e => e.type === 'rbtractor'); return game.ents.some(e => e.type === 'rifle' && T.u - e.u < 64); }),
    near('fire', [['rifle', 790, 30, 3]], [['rbflame', 900, 40, 3]], 2, 830, () => game.acid.some(a => game.t - a.t0 > 0.6)), process.env.EE_LOOK ? 0 : fight()]);
  await browser.close();
})();
