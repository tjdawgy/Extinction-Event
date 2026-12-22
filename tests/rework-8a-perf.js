// v3.19 (batch 8a): what the fog costs. The Stress test (200 units, Dust Basin) at Sharpness Smooth in headless Chromium at 667×375
// (a 3× screen), three ways in turn: no fog drawn, the fog as one side sees it, and v3.18's fog drawing. Prints the average and slowest
// 1% of frames, the time render() takes, and the fog's own time a frame. It measures, it doesn't pass or fail; not part of npm test.
//   node tests/rework-8a-perf.js [seconds=12] [rounds=2]
const { findPlaywright, NARROW, openPage } = require('./browser-kit');
(async () => {
  const dur = +(process.argv[2] || 12), rounds = +(process.argv[3] || 2), pw = findPlaywright(); if (!pw) { console.log('Playwright not installed'); return; }
  const browser = await pw.chromium.launch(), S = {};
  for (let r = 0; r < rounds; r++) for (const mode of ['off', 'on', 'old']) {
    const { page } = await openPage(browser, NARROW, { dsf: 3 });
    await page.evaluate(([d, m]) => {
      window.__F = { ms: 0, n: 0, r: 0, rn: 0 }; const f0 = drawFog, r0 = render, off = () => {}, own = g => g.fog[0];
      if (m === 'off') drawFog = off; else { viewFog = own; drawFog = m === 'old' ? (c, F) => { const t = performance.now(); (MAP_2D ? drawFog2 : f0)(c, F); __F.ms += performance.now() - t; __F.n++; } : (c, F) => { const t = performance.now(); f0(c, F); __F.ms += performance.now() - t; __F.n++; }; }
      render = function (...a) { const t = performance.now(), x = r0.apply(this, a); __F.r += performance.now() - t; __F.rn++; return x; };
      STRESS7.dur = d; stress7f2('dustbasin');
    }, [dur, mode]);
    await page.waitForFunction(() => STRESS7.res, null, { timeout: (dur + 60) * 1000 });
    const R = await page.evaluate(() => ({ avg: STRESS7.res.avgMs, low: 1000 / STRESS7.res.low1Fps, render: __F.r / Math.max(1, __F.rn), fog: __F.ms / Math.max(1, __F.n) }));
    (S[mode] = S[mode] || []).push(R); await page.close();
  }
  const m = (a, k) => (a.reduce((x, y) => x + y[k], 0) / a.length).toFixed(2);
  for (const k of Object.keys(S)) console.log(`${{ off: 'no fog drawn', on: 'fog (v3.19)', old: "v3.18's fog" }[k].padEnd(14)} frame ${m(S[k], 'avg')} ms  slowest 1% ${m(S[k], 'low')} ms  render() ${m(S[k], 'render')} ms  the fog itself ${m(S[k], 'fog')} ms`);
  await browser.close();
})();
