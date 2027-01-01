// v3.34: the Red Oath in the campaign's look, 667x375 (docs/screenshots/oath34-*.png).
//   node tests/oath-shots.js --before old.html [--out dir]   old.html: v3.33's index.html, for the upper half of the first picture
// red: the seven redrawn units in their dark red, before (top) and after; colours: the same row in blue and in white; fight: against the Mars rebels at the game's own size
const path = require('path');
const { findPlaywright, NARROW, openPage } = require('./browser-kit');
const arg = n => { const i = process.argv.indexOf(n); return i < 0 ? null : process.argv[i + 1]; };
const OUT = arg('--out') || path.join(__dirname, '..', 'docs', 'screenshots'), HERE = path.join(__dirname, '..', 'index.html');
(async () => {
  const browser = await findPlaywright().chromium.launch(), clean = p => p.evaluate(() => { for (const t of document.querySelectorAll('#toasts > *')) t.remove(); });
  const open = async html => { process.env.EE_HTML = html; const o = await openPage(browser, NARROW, { teams: true }); await o.page.click('#bRange'); await o.page.waitForTimeout(250); return o.page; };
  const strip = async (html, tc) => { // the row, twice the game's size, cut to a 667 x 187 strip
    const p = await open(html);
    await p.evaluate(tc => { const s = [['rifle', 0], ['heavy', 27], ['sniper', 55], ['tank', 103], ['flame', 163], ['artillery', 223], ['titan', 283]]; TR.set.tc = [tc]; trBuild(); hideOverlay();
      for (const [t, u] of s) rangeUnit(game, 0, t, 700 + u, 30).face = 1; trZoom = () => { V.zoom = 1.9; V.S = V.S0 * 1.9; cam.x = 845; V.A = 232 - (30 * DY - YB()) * V.S; }; }, tc);
    await p.waitForTimeout(500); await clean(p); const b = await p.screenshot({ clip: { x: 0, y: 90, width: 667, height: 187 } }); await p.close(); return b.toString('base64');
  };
  const two = async (name, a, b) => { const p = await browser.newPage({ viewport: { width: 667, height: 375 }, deviceScaleFactor: 2 });
    await p.setContent(`<body style="margin:0;background:#fff">${[a, b].map(([s, t], i) => `<div style="position:relative;height:187px;margin-bottom:1px"><img style="width:667px;height:187px;display:block" src="data:image/png;base64,${s}"><b style="position:absolute;left:8px;top:6px;font:700 13px system-ui;color:#fff;background:#000a;padding:2px 7px;border-radius:5px">${t}</b></div>`).join('')}`);
    await p.screenshot({ path: path.join(OUT, `oath34-${name}-667x375.png`) }); await p.close(); };
  const old = arg('--before');
  if (old) await two('red', [await strip(path.resolve(old), ['oath', 'blue']), 'Before'], [await strip(HERE, ['oath', 'blue']), 'After']);
  await two('colours', [await strip(HERE, ['blue', 'red']), 'Blue'], [await strip(HERE, ['pearl', 'red']), 'White (Pearl)']);
  const p = await open(HERE); // the fight: colours as the Test Range gives them by itself
  await p.evaluate(() => { const P = (s, t, u, v, n) => trPlace([0], u, v, { kind: 'u', type: t, fac: rangeFac(t) }, s, n);
    for (const q of [['rifle', 735, 10, 10], ['heavy', 700, -50, 3], ['sniper', 660, 50, 1], ['tank', 690, 70, 1], ['flame', 745, -75, 1], ['artillery', 600, 20, 1], ['titan', 640, -60, 1]]) P(0, ...q);
    for (const q of [['rbrifle', 960, 0, 10], ['rbhand', 920, 40, 10], ['rbtruck', 1010, -60, 1], ['rbtractor', 940, -70, 1], ['rbflame', 930, 70, 5]]) P(1, ...q); hideOverlay(); cam.x = 800; clampCam(); });
  console.log(await p.evaluate(() => [game.tc, TEAM[0].name]));
  await p.click('#trGo'); await p.waitForFunction(() => game.t > 2.6, null, { polling: 30 }); await p.click('#trGo'); await p.waitForTimeout(200); await clean(p); await p.waitForTimeout(100);
  await p.screenshot({ path: path.join(OUT, 'oath34-fight-667x375.png') });
  await browser.close();
})();
