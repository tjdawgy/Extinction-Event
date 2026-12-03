// v3.06 (batch 6l): frame time in a big mixed fight, for the team colour cleanup (no glow). The same harness as
// tests/rework-5a-perf.js (Test Range, everyone at 2000 HP so the scene holds, 667×375 at 2× pixels, 300 frames).
//   node tests/rework-6l-perf.js [runs]                  this build
//   EE_HTML=other/index.html node tests/rework-6l-perf.js   another build (the before)
// Scenes: big (the player's scene grown: 12 Marines, 6 Gunships, 10 Spitters, 3 Tanks, a Lancer line and 4 Prismwings vs
// 12 Bilecasters, 6 Chitin Wardens, 16 Skitterlings, 2 Queens, 4 Shardlings and 3 Eventides) in Onyx vs Pearl, and the
// same in Blue vs Red.
const { findPlaywright, NARROW, openPage } = require('./browser-kit');
const BIG = [{ side: 0, type: 'rifle', u: 520, v: -60, n: 12, w: 4, dx: 14, dv: 20 }, { side: 0, type: 'aircraft', u: 480, v: 30, n: 6, w: 3, dx: 26, dv: 26 }, { side: 0, type: 'spitter', u: 470, v: -20, n: 10, w: 5, dx: 16, dv: 22 },
  { side: 0, type: 'tank', u: 440, v: 60, n: 3, dx: 30 }, { side: 0, type: 'lancer', u: 560, v: 70, n: 4, dx: 16 }, { side: 0, type: 'prismwing', u: 450, v: -80, n: 4, dx: 24 },
  { side: 1, type: 'bilecaster', u: 860, v: -60, n: 12, w: 4, dx: 16, dv: 22 }, { side: 1, type: 'bulwark', u: 830, v: 30, n: 6, w: 3, dx: 22, dv: 26 }, { side: 1, type: 'skitterling', u: 800, v: -20, n: 16, w: 8, dx: 10, dv: 14 },
  { side: 1, type: 'queen', u: 900, v: 60, n: 2, dx: 30 }, { side: 1, type: 'shardling', u: 820, v: 80, n: 4, dx: 14 }, { side: 1, type: 'eventide', u: 940, v: -10, n: 3, dx: 30 }];
const SCENES = { 'big onyx-pearl': [BIG, ['onyx', 'pearl']], 'big blue-red': [BIG, ['blue', 'red']] };
async function measure(browser, [items, tc]) {
  const { page, errors } = await openPage(browser, NARROW);
  await page.click('#bRange'); await page.waitForTimeout(300); await page.evaluate(() => hideOverlay());
  await page.evaluate(([items, tc]) => {
    TR.set = Object.assign(trNewSet(), { rows: 1, modes: ['attack', 'attack'], fight: true }); TR.set.rw = [0, 1, 2].map(() => rwInit()); TR.set.tc = [tc.slice()];
    for (const it of items) for (let i = 0; i < (it.n || 1); i++) TR.set.items.push({ id: TR.set.nid++, row: 0, side: it.side, kind: 'u', type: it.type, u: it.u + (i % (it.w || 5)) * (it.dx ?? 16), v: it.v + Math.floor(i / (it.w || 5)) * (it.dv ?? 22) + (i % 2) * 4 });
    TR.go = false; trBuild(); hideOverlay(); cam.x = 700; clampCam(); TR.go = true; trTopUI();
    for (const e of game.ents) e.hp = e.maxHp = 2000;
    const r0 = window.render; window.__rt = []; window.render = function () { const t = performance.now(); const v = r0.apply(this, arguments); window.__rt.push(performance.now() - t); return v; };
  }, [items, tc]);
  await page.waitForTimeout(2500);
  const ft = await page.evaluate(() => new Promise(res => { window.__rt.length = 0; const t = []; let last = performance.now(), n = 0; const f = now => { t.push(now - last); last = now; if (++n < 300) requestAnimationFrame(f); else res(t); }; requestAnimationFrame(f); }));
  const rt = await page.evaluate(() => window.__rt.slice()), alive = await page.evaluate(() => ({ units: game.ents.filter(e => e.kind === 'u' && e.hp > 0).length, air: game.ents.filter(e => e.kind === 'u' && e.hp > 0 && UDEF[e.type].air).length }));
  await page.close();
  const q = (a, p) => { const s = a.slice().sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(p * s.length))]; };
  return { frame: [q(ft, 0.5), q(ft, 0.95)], render: [q(rt, 0.5), q(rt, 0.95)], n: rt.length, ...alive, errors };
}
(async () => {
  const pw = findPlaywright(); if (!pw) { console.error('playwright not installed'); process.exit(1); }
  const browser = await pw.chromium.launch(), runs = +process.argv[2] || 1;
  for (const [name, sc] of Object.entries(SCENES)) for (let r = 0; r < runs; r++) {
    const m = await measure(browser, sc);
    console.log(`${name}: ${m.units} units (${m.air} aircraft); frame median ${m.frame[0].toFixed(1)} ms, 95th ${m.frame[1].toFixed(1)} ms; render() median ${m.render[0].toFixed(2)} ms, 95th ${m.render[1].toFixed(2)} ms over ${m.n} frames${m.errors.length ? '; errors: ' + m.errors.join(' | ') : ''}`);
  }
  await browser.close();
})();
