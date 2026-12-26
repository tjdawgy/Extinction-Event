// v3.27 (batch 9d): the blinding Gnatcloud on the Test Range's field, settled over a Last Fist line and resting → docs/screenshots/b9d-cloud-*.png
const path = require('path'), { findPlaywright, NARROW, openPage } = require('./browser-kit');
(async () => {
  const pw = findPlaywright(); if (!pw) return console.log('Playwright not installed'); const browser = await pw.chromium.launch();
  const { page, errors } = await openPage(browser, NARROW, { dsf: 2 });
  await page.evaluate(() => {
    trOpen(); TR.set.items = []; TR.set.rows = 1; let id = 1; const put = (side, fac, type, u, v, kind = 'u') => TR.set.items.push({ id: id++, row: 0, side, kind, fac, type, u, v });
    for (let i = 0; i < 6; i++) put(1, 'lastfist', 'rifle', 880 + (i % 3) * 22, -45 + (i >> 1) * 40); put(1, 'lastfist', 'artillery', 950, 20); put(1, 'lastfist', 'turret', 940, -60, 'b');
    for (let i = 0; i < 5; i++) put(0, 'bloomhost', 'skitterling', 660 + (i % 2) * 24, -40 + i * 20); put(0, 'bloomhost', 'needlewing', 700, 0); put(0, 'bloomhost', 'needlewing', 690, 60);
    hideOverlay(); trBuild(); const g = TR.games[0]; g.sides[0].hush = false; g.sides[1].hush = true; const c = g.ents.filter(e => e.type === 'gnatcloud'); c[0].u = 905; c[0].v = -10; settle9d(g, c[0]); rest9d(g, c[1]); c[1].gc9.t -= 6; for (let i = 0; i < 150; i++) rangeStep(g); cam.x = 830;
  });
  await page.waitForTimeout(500); await page.screenshot({ path: path.join(__dirname, '..', 'docs', 'screenshots', 'b9d-cloud.png') }); console.log('errors', errors); await browser.close();
})();
