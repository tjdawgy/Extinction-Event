// v3.17 (batch 7g): frame time in headless Chromium at 667×375: the Stress test (200 units, 30 s) on Dust Basin, and a late Frontier
// match (two Hard AIs, everything on, played to 25:20 by the SIM, then watched for 20 s at 1× with the flood at Stage 3).
// Not part of npm test (it measures, it doesn't pass or fail). EE_HTML: another copy of the game (the v3.16 build, for a before).
//   node tests/rework-7g-perf.js [runs=1]
const path = require('path');
const { findPlaywright, NARROW, openPage } = require('./browser-kit');
(async () => {
  const runs = +(process.argv[2] || 1), pw = findPlaywright();
  if (!pw) { console.log('Playwright not installed'); return; }
  const browser = await pw.chromium.launch();
  for (let r = 0; r < runs; r++) {
    { // the Stress test
      const { page } = await openPage(browser, NARROW);
      await page.evaluate(() => { STRESS7.dur = 30; stress7f2('dustbasin'); });
      await page.waitForFunction(() => STRESS7.res, null, { timeout: 120000 });
      const R = await page.evaluate(() => STRESS7.res);
      console.log(`stress dustbasin  avg ${R.avgFps} fps (${R.avgMs} ms)  worst ${R.worstMs} ms  slowest 1% ${R.low1Fps} fps  frames ${R.frames}`);
      await page.close();
    }
    if (typeof process.env.EE_HTML === 'string' && !/frontier/i.test(process.env.EE_PERF_MAPS || 'frontier')) continue;
    { // a late Frontier match
      const { page } = await openPage(browser, NARROW);
      const ok = await page.evaluate(() => { if (!MAPS.frontier || !REWORK.b7g) return false;
        tutOff(); trOff(); clearTimeout(endTimer); endTimer = null;
        game = newGame('hard', { map: 'frontier', seed: 31, countdown: 0, autoPlayer: true, autoDiff: 'hard', factions: ['lastfist', 'bloomhost'] });
        game.spectate = true; // never saved
        for (let i = 0; i < 1520 * 60 && !game.over; i++) update(game, TICK);
        document.body.classList.add('spectate');
        buildAbil(); hideCountdown(); camTouched = true; applyZoom(1); resize(); closePanel(); hideInfo(); endAim();
        cam.x = 1450; cam.y = -(Y_TOP + Y_BOT) / 2; cam.vx = 0; clampCam();
        running = true; paused = false; speed = 1; tab = 'build'; ctlStart(); hideOverlay(); buildCards(); refreshUI(true); updateIntro();
        STRESS7.dur = 20; Object.assign(STRESS7, { on: true, t0: performance.now(), f: [], map: 'frontier', res: null });
        return { t: Math.round(game.t), units: game.ents.filter(e => e.kind === 'u' && e.hp > 0).length, over: game.over };
      });
      if (!ok) { console.log('Frontier not available in this build'); await page.close(); continue; }
      await page.waitForFunction(() => STRESS7.res, null, { timeout: 120000 });
      const R = await page.evaluate(() => STRESS7.res);
      console.log(`late frontier (t ${ok.t} s, ${ok.units} units${ok.over ? ', over' : ''})  avg ${R.avgFps} fps (${R.avgMs} ms)  worst ${R.worstMs} ms  slowest 1% ${R.low1Fps} fps  frames ${R.frames}`);
      await page.close();
    }
  }
  await browser.close();
})();
