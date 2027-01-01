// Campaign mission 2 in v3.41 (the one upgrade, the barn as the goal) at 844x390, docs/screenshots/barn341-*.png: node tests/barn341-shots.js [only]
const path = require('path'), { findPlaywright, openPage } = require('./browser-kit');
const OUT = process.env.OUT || path.join(__dirname, '..', 'docs', 'screenshots'), only = process.argv[2];
const DEV = { width: 844, height: 390, insets: { top: 0, bottom: 21, left: 47, right: 47 } };
(async () => {
  const b = await findPlaywright().chromium.launch();
  const shot = async (n, prep, wait = 0, dsf = 2) => {
    if (only && !n.startsWith(only)) return;
    const { page, errors } = await openPage(b, DEV, { teams: true, dsf });
    await page.evaluate(() => { m2Start('again'); camTouched = true; window.__see = () => { game.fog[0].vis.fill(1); game.fog[0].seen.fill(1); game.fog[0].exp.fill(1); }; window.__go = (s, f) => { for (let i = 0; i < s * 60; i++) { update(game, TICK); game.events.length = 0; if (f && f()) return; } };
      window.__bar = () => game.ents.find(e => e.type === 'barracks'); window.__reb = f => { for (const e of game.ents) if (e.side === 1 && e.type !== 'rbbarn' && f(e)) { e.hp = 0; e.dead = true; } };
      window.__goal = () => { __reb(() => true); for (const t in game.m2.pool) game.m2.pool[t] = 0; game.m2.push = 1; };
      window.__at = u => { __see(); cam.x = u; cam.vx = 0; clampCam(); SELN.clear(); paused = true; $('toasts').textContent = ''; $('alerts').textContent = ''; refreshUI(true); }; });
    await page.evaluate(prep); if (wait) await page.waitForTimeout(wait); await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(OUT, `barn341-${n}.png`) });
    console.log(n, errors.length ? errors : ''); await page.close();
  };
  await Promise.all([
    shot('picker', `__go(1); openPanel(__bar()); bpPath = 'A'; refreshUI(true);`),
    shot('hq-locked', `__go(1); openPanel(game.sides[0].hq); refreshUI(true);`),
    shot('train', `__go(1); tab = 'train'; buildCards(); refreshUI(true);`),
    shot('tip', `__go(31); game.sides[0].res = { c: 400, e: 80 }; tab = 'train'; buildCards();`, 900),
  ]);
  await Promise.all([
    shot('barn', `__go(1); __at(1560);`), shot('farm', `__go(1); __at(1430);`),
    shot('goal', `__go(1); __goal(); for (let i = 0; i < 12; i++) spawnUnit(game, 0, i % 4 ? 'rifle' : 'heavy', 1400 + (i % 4) * 26, -36 + (i >> 2) * 32); __go(4); __at(1560);`),
    shot('raid', `__go(88); __go(40, () => game.ents.filter(e => e.m2r && e.u < 1620).length >= 2); __at(1560);`),
  ]);
  await Promise.all([
    shot('damaged', `__go(1); __goal(); { const B = game.ents.find(e => e.type === 'rbbarn'); B.hp = 1000; } __at(1560);`),
    shot('ruined', `__go(1); __goal(); { const B = game.ents.find(e => e.type === 'rbbarn'); B.hp = 400; } __at(1560);`),
    shot('down', `__go(1); { const B = game.ents.find(e => e.type === 'rbbarn'); B.hp = 0; B.dead = true; } __go(2); __at(1560);`),
    shot('push', `game.m2.next = 1e9; game.t = M2.push.at - 1; for (const e of game.ents) if (e.side === 0) e.hp = e.maxHp = 1e7; __go(12); __at(1560);`),
  ]);
  await b.close();
})();
