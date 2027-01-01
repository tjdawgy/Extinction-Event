// The 8 pictures of campaign mission 2's battle at 844x390 (docs/screenshots/mission2-*.png): node tests/mission2-shots.js [only]
const path = require('path'), { findPlaywright, openPage } = require('./browser-kit');
const OUT = path.join(__dirname, '..', 'docs', 'screenshots'), only = process.argv[2];
const DEV = { width: 844, height: 390, insets: { top: 0, bottom: 21, left: 47, right: 47 } };
(async () => {
  const b = await findPlaywright().chromium.launch(), { page, errors } = await openPage(b, DEV, { teams: true });
  const shot = async n => { await page.waitForTimeout(250); await page.screenshot({ path: path.join(OUT, `mission2-${n}.png`) }); console.log(n); };
  await page.evaluate(() => { m2Start('new'); M2V.hold = 1e9; }); await page.waitForTimeout(900);
  if (!only || only === 'opening') await shot('opening');
  // a sensible player, without the screen, up to time t (or until stop() is true); then the camera at u
  await page.evaluate(() => { M2V.hold = 1; M2V.it = 1e3; window.__run = (t, stop) => {
    const g = game, go = (u, v, f) => command(g, 0, g.ents.filter(e => e.kind === 'u' && e.side === 0 && e.hp > 0 && (!f || f(e))).map(e => e.id), 'attack', u, v), has = t => g.ents.filter(e => e.side === 0 && e.type === t && e.hp > 0).length;
    const plan = ['refinery', 'refinery', 'habitat', 'reactor', 'factory', 'habitat', 'habitat']; let key = '';
    while (g.t < t && !g.over && !g.m2.won && !(stop && stop(g))) { if (Math.round(g.t * 60) % 90 === 0) {
      const miss = plan.find((t, i) => plan.slice(0, i + 1).filter(x => x === t).length > has(t)); if (miss) tryBuild(g, 0, miss);
      const c = t => has(t); if (!miss || c('rifle') < 14) { if (has('factory') && c('tank') < 5) tryTrain(g, 0, 'tank'); if (c('heavy') * 3 < c('rifle')) tryTrain(g, 0, 'heavy'); tryTrain(g, 0, 'rifle'); }
      const F = g.m2.F.find(F => g.nodes[F.n].owner !== 0 && !g.nodes[F.n].dp7), w = window.__at || (g.m2.push || g.t > 560 || has('rifle') < 14 ? [480, 0] : F ? [F.u - 20, F.v * 0.8] : [480, 0]); if (w.join() !== key || g.t % 9 < 1.5) { key = w.join(); go(...w, e => Math.hypot(e.u - w[0], e.v - w[1]) > 110); } }
      update(g, TICK); g.events.length = 0; } return g.t; }; window.__cam = u => { paused = true; cam.x = u; cam.vx = 0; clampCam(); SELN.clear(); $('toasts').textContent = ''; $('alerts').textContent = ''; refreshUI(true); }; });
  await page.waitForTimeout(400);
  const run = (t, s) => page.evaluate(([t, s]) => __run(t, s && eval(s)), [t, s]), at = u => page.evaluate(u => __cam(u), u);
  await run(70); await at(330); if (!only || only === 'base') await shot('base');
  await run(400, `g => g.nodes[1].owner === null && g.ents.filter(e => e.side === 0 && e.kind === 'u' && Math.abs(e.u - g.m2.F.find(F => F.k === 'west').u) < 190).length > 8 && g.projs.length > 5`); await at(660); if (!only || only === 'field') await shot('field');
  await page.evaluate(() => { const F = game.m2.F.find(F => F.k === 'centre'); game.fog[0].vis.fill(1); cam.x = F.u - 30; V.zoom = 1.9; V.S = V.S0 * 1.9; window.__z = introCamera; render(ctx, game, 1, null, -1); }); if (!only || only === 'sandbags') { const s = await page.evaluate(() => cv.toDataURL('image/png')); require('fs').writeFileSync(path.join(OUT, 'mission2-sandbags.png'), Buffer.from(s.split(',')[1], 'base64')); console.log('sandbags'); }
  await page.evaluate(() => applyZoom(1)); await page.evaluate(() => { window.__at = [480, 0]; });
  await run(590, `g => g.m2.raids >= 6 && g.ents.filter(e => e.m2r > 1 && e.u < 760).length >= 9`); const ru = await page.evaluate(() => { const r = game.ents.filter(e => e.m2r > 1).map(e => e.u).sort((a, b) => a - b); return r[r.length >> 1]; }); await at(ru - 60); if (!only || only === 'raid') await shot('raid');
  await run(700, `g => g.m2.push && g.ents.filter(e => e.side === 1 && e.u < 760).length > 14`); await at(560); if (!only || only === 'push') await shot('push');
  await page.evaluate(() => { const g = game; for (const e of g.ents) if (e.side === 1 && e.kind === 'u') { e.hp = 0; e.dead = true; } g.rbq = []; for (const t in g.m2.pool) g.m2.pool[t] = 0; g.m2.out = []; for (let i = 0; i < 60; i++) update(g, TICK); g.events.length = 0; paused = false; });
  await page.waitForSelector('#m2c:not(.hide)', { timeout: 20000 }); await page.waitForTimeout(2500); if (!only || only === 'cap') await shot('cap');
  await page.click('#m2c'); await page.waitForTimeout(7300); if (!only || only === 'dry') await shot('dry');
  console.log('errors', errors); await b.close();
})();
