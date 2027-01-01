// The 7 pictures of v3.38 at 844x390 (docs/screenshots/farm38-*.png): node tests/farm-shots.js [only]
const path = require('path'), { findPlaywright, openPage } = require('./browser-kit');
const OUT = path.join(__dirname, '..', 'docs', 'screenshots'), only = process.argv[2];
const DEV = { width: 844, height: 390, insets: { top: 0, bottom: 21, left: 47, right: 47 } };
(async () => {
  const b = await findPlaywright().chromium.launch(), { page, errors } = await openPage(b, DEV, { teams: true });
  const shot = async n => { if (only && only !== n) return; await page.waitForTimeout(250); await page.screenshot({ path: path.join(OUT, `farm38-${n}.png`) }); console.log(n); };
  const cam = u => page.evaluate(u => { paused = true; cam.x = u; cam.vx = 0; clampCam(); SELN.clear(); $('toasts').textContent = ''; $('alerts').textContent = ''; for (const f of game.fog) f.vis && f.vis.fill(1); refreshUI(true); }, u);
  await page.evaluate(() => { document.querySelector('#bPlay, #bNew').click(); }); await page.waitForTimeout(500); await shot('map-choice');
  await page.evaluate(() => { m2Start('new'); M2V.hold = 1; M2V.it = 1e3; }); await page.waitForTimeout(400);
  for (const k of ['west', 'centre', 'east']) { await cam(await page.evaluate(k => game.m2.F.find(F => F.k === k).u - 20, k)); await shot('field-' + k); }
  await page.evaluate(() => { const g = game, F = g.m2.F[0]; for (const e of g.ents) if (e.m2f === F.n) { e.hp = 0; e.dead = true; } F.fell = 1; update(g, TICK); const n = g.nodes[F.n]; n.owner = 0; n.prog = 100; let i = 0; for (const e of g.ents) if (e.side === 0 && e.kind === 'u') { e.u = F.u - 42 + (i % 4) * 28; e.v = F.v - 30 + (i >> 2) * 56 + (i % 2) * 10; e.holdU = e.u; e.holdV = e.v; ctlHere(g, e); i++; } for (let i = 0; i < 90; i++) update(g, TICK); g.events.length = 0; });
  await cam(await page.evaluate(() => game.m2.F[0].u)); await shot('tomatoes');
  await page.evaluate(() => { m2Start('again'); M2V.hold = 1; M2V.it = 1e3; const g = game; for (const e of g.ents) if (e.m2f !== undefined) { e.hp = 0; e.dead = true; } g.m2.next = 1e9; g.t = M2.push.at; for (let i = 0; i < 60 * 30; i++) { update(g, TICK); g.events.length = 0; } }); await page.waitForTimeout(300);
  await cam(await page.evaluate(() => Math.min(...game.ents.filter(e => e.m2r === 1).map(e => e.u)) + 200)); await shot('push');
  await page.evaluate(() => localStorage.clear()); const q = await openPage(b, DEV, { teams: true }); await q.page.evaluate(() => document.querySelector('#bPlay, #bNew').click()); await q.page.waitForTimeout(300);
  await q.page.evaluate(() => { document.querySelector('#bMapGo').click(); }); await q.page.waitForTimeout(600);
  await q.page.evaluate(() => { const g = game; g.countdown = 0; hideCountdown(); updateIntro(); camTouched = true; for (let i = 0; i < 60 * 75; i++) { if (i % 300 === 0) tryTrain(g, 0, 'rifle'); update(g, TICK); g.events.length = 0; } command(g, 0, g.ents.filter(e => e.side === 0 && e.kind === 'u').map(e => e.id), 'attack', 850, 0); for (let i = 0; i < 60 * 16; i++) { update(g, TICK); g.events.length = 0; } paused = true; for (const f of g.fog) f.vis && f.vis.fill(1); cam.x = 850; cam.vx = 0; clampCam(); $('toasts').textContent = ''; $('alerts').textContent = ''; refreshUI(true); });
  if (!only || only === 'normal-match') { await q.page.waitForTimeout(250); await q.page.screenshot({ path: path.join(OUT, 'farm38-normal-match.png') }); console.log('normal-match'); }
  console.log('errors', errors, q.errors); await b.close();
})();
