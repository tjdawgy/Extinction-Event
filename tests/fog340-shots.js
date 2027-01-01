// The haze in campaign mission 2 and on Farm, and the button beside the drill (v3.40) at 844x390, docs/screenshots/fog340-*.png: node tests/fog340-shots.js
const path = require('path'), { findPlaywright, openPage } = require('./browser-kit');
const OUT = process.env.OUT || path.join(__dirname, '..', 'docs', 'screenshots');
const DEV = { width: 844, height: 390, insets: { top: 0, bottom: 21, left: 47, right: 47 } };
(async () => {
  const b = await findPlaywright().chromium.launch();
  const shot = async (n, prep, wait = 500) => {
    const { page, errors } = await openPage(b, DEV, { teams: true });
    await page.evaluate(() => { window.__go = s => { for (let i = 0; i < s * 60; i++) { update(game, TICK); game.events.length = 0; } };
      window.__at = u => { camTouched = true; cam.x = u; cam.vx = 0; clampCam(); paused = true; $('toasts').textContent = ''; $('alerts').textContent = ''; refreshUI(true); };
      window.__farm = () => { useMap('classic'); game = newGame('normal', { map: 'classic', seed: 7, factions: ['lastfist', 'bloomhost'] }); game.countdown = 0; running = true; hideOverlay(); hideCountdown(); buildAbil(); ctlStart(); buildCards(); refreshUI(true); }; });
    await page.evaluate(prep); await page.waitForTimeout(wait);
    await page.screenshot({ path: path.join(OUT, `fog340-${n}.png`) }); console.log(n, errors.length ? errors : ''); await page.close();
  };
  await Promise.all([
    shot('m2-start', `m2Start('again'); __go(1); paused = true;`),
    shot('m2-farm', `m2Start('again'); __go(1); __at(1480);`),
    shot('farm-edge', `__farm(); { const e = spawnUnit(game, 0, 'rifle', 300, 0); for (let u = 300; u <= 760; u += 20) { e.u = u; updateVision(game); } e.u = 300; updateVision(game); } __go(1); __at(800);`),
    shot('button', `m2Start('again'); for (const e of game.ents) if (e.side === 1) { e.hp = 0; e.dead = true; } for (const t in game.m2.pool) game.m2.pool[t] = 0; __go(1.5); cam.x = 1400; camTouched = true; clampCam();`, 11500),
  ]);
  await b.close();
})();
