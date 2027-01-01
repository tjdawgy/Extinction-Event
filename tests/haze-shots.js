// Farm's haze in a normal match (v3.39) at 844x390, docs/screenshots/haze39-*.png: node tests/haze-shots.js
const path = require('path'), { findPlaywright, openPage } = require('./browser-kit');
const OUT = process.env.OUT || path.join(__dirname, '..', 'docs', 'screenshots');
const DEV = { width: 844, height: 390, insets: { top: 0, bottom: 21, left: 47, right: 47 } };
(async () => {
  const b = await findPlaywright().chromium.launch();
  const shot = async (n, prep) => {
    const { page, errors } = await openPage(b, DEV, { teams: true });
    await page.evaluate(() => { useMap('classic'); game = newGame('normal', { map: 'classic', seed: 7, factions: ['lastfist', 'bloomhost'] }); game.countdown = 0; running = true; hideOverlay(); hideCountdown(); camTouched = true; buildAbil(); ctlStart(); buildCards(); refreshUI(true);
      window.__go = s => { for (let i = 0; i < s * 60; i++) { update(game, TICK); game.events.length = 0; } };
      window.__at = u => { cam.x = u; cam.vx = 0; clampCam(); paused = true; $('toasts').textContent = ''; $('alerts').textContent = ''; refreshUI(true); }; });
    await page.evaluate(prep); await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(OUT, `haze39-${n}.png`) }); console.log(n, errors.length ? errors : ''); await page.close();
  };
  await Promise.all([
    shot('start-edge', `__go(2); __at(640);`),
    shot('unexplored', `__go(2); __at(1150);`),
    shot('explored', `__go(40); { const e = spawnUnit(game, 0, 'rifle', 300, 0); for (let u = 300; u <= 1000; u += 20) { e.u = u; updateVision(game); __draw = nodeKnown(game); } e.u = 300; updateVision(game); } __at(930);`),
  ]);
  await b.close();
})();
