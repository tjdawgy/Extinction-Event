// v3.16 (batch 7f2): frame time of the Stress test (200 units, the three factions mixed, 30 s at 1×) on Dust Basin and on
// Classic with the same 200 units, in headless Chromium at 667×375. Not part of npm test (it measures, it doesn't pass or fail).
//   node tests/rework-7f2-perf.js [seconds=30] [runs=1]
const { findPlaywright, NARROW, openPage } = require('./browser-kit');
(async () => {
  const dur = +(process.argv[2] || 30), runs = +(process.argv[3] || 1), pw = findPlaywright();
  if (!pw) { console.log('Playwright not installed'); return; }
  const browser = await pw.chromium.launch(), out = [];
  for (let r = 0; r < runs; r++) for (const map of ['dustbasin', 'classic']) {
    const { page } = await openPage(browser, NARROW);
    await page.evaluate(([d, m]) => { STRESS7.dur = d; stress7f2(m); }, [dur, map]);
    await page.waitForFunction(() => STRESS7.res, null, { timeout: (dur + 60) * 1000 });
    const R = await page.evaluate(() => STRESS7.res); out.push(R);
    console.log(`${map.padEnd(10)} avg ${R.avgFps} fps (${R.avgMs} ms)  worst ${R.worstFps} fps (${R.worstMs} ms)  slowest 1% ${R.low1Fps} fps  frames ${R.frames}  units left ${R.units}`);
    await page.close();
  }
  await browser.close();
})();
