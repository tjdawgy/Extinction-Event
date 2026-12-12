// v3.18 (batch 7h): frame time in headless Chromium at 667×375 on a simulated 3× screen (an iPhone's): the Stress test (200 units,
// 30 s, Dust Basin) with Sharpness Smooth (2 device pixels a point, the default and every version before) and Sharpest (3).
// Not part of npm test (it measures, it doesn't pass or fail).
//   node tests/rework-7h-perf.js [runs=1]
const { findPlaywright, NARROW, openPage } = require('./browser-kit');
(async () => {
  const runs = +(process.argv[2] || 1), pw = findPlaywright();
  if (!pw) { console.log('Playwright not installed'); return; }
  const browser = await pw.chromium.launch();
  for (let r = 0; r < runs; r++) for (const v of ['smooth', 'sharpest']) {
    const { page } = await openPage(browser, NARROW, { dsf: 3, init: `try { localStorage.setItem('extinctionEvent.sharp', '${v}'); } catch (e) {}` });
    await page.evaluate(() => { STRESS7.dur = 30; stress7f2('dustbasin'); });
    await page.waitForFunction(() => STRESS7.res, null, { timeout: 150000 });
    const R = await page.evaluate(() => Object.assign({ dpr: V.dpr, px: cv.width + '×' + cv.height }, STRESS7.res));
    console.log(`${v.padEnd(9)} (${R.dpr}×, canvas ${R.px})  avg ${R.avgFps} fps (${R.avgMs} ms)  worst ${R.worstMs} ms  slowest 1% ${R.low1Fps} fps  frames ${R.frames}`);
    await page.close();
  }
  await browser.close();
})();
