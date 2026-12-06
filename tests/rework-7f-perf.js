// v3.14 (batch 7f1): frame time on Dust Basin with 200 units (100 a side, mixed infantry, vehicles, walkers and aircraft) ordered
// across the whole map at once (each side's army from its base to the other's), 667×375 at 2× pixels, at 1× speed: phase 1 the
// march (the first 600 frames after the order: every path is searched then), phase 2 the meeting (from 30 s: the armies meet in
// the middle and fight). Reported: frame time (median, 95th, mean), render() and update() per frame, and the path searches:
// searches, shared paths and deferred requests per frame, and the time spent in A* per frame (NAV.st7.ms).
// The same scene on Classic (its bases' rally points, the lane's paths) is the yardstick: what 200 units cost without the open map.
//   node tests/rework-7f-perf.js [runs] [maps: dustbasin,classic]
const { findPlaywright, NARROW, openPage } = require('./browser-kit');
const MIX = [['rifle', 'heavy', 'tank', 'rifle', 'aircraft', 'medic', 'flame', 'rifle', 'titan', 'sniper'], ['skitterling', 'spitter', 'ravager', 'bulwark', 'skitterling', 'leaper', 'bilecaster', 'queen', 'razor6', 'dreadthorn']];
async function measure(browser, map) {
  const { page, errors } = await openPage(browser, NARROW);
  await page.click('#bPlay'); await page.click(`.mapc[data-m="${map}"]`); await page.click('#bMapGo'); await page.waitForTimeout(300);
  await page.evaluate(([MIX, map]) => {
    game = newGame('hard', { map, factions: ['lastfist', 'bloomhost'], rework: Object.assign({}, REWORK) }); game.countdown = 0; hideCountdown();
    for (const s of game.sides) s.aiT = 1e9; game.ents = game.ents.filter(e => e.kind === 'b' && e.type === 'hq'); for (const f of game.fog) { f.vis.fill(1); f.exp.fill(1); }
    for (const s of [0, 1]) directControl(game, s);
    const ids = [[], []];
    for (const s of [0, 1]) { const B = MAP.bases[s], r = B.rally, sg = s ? -1 : 1;
      for (let i = 0; i < 100; i++) { const t = MIX[s][i % 10], u = r[0] + sg * ((i % 10) * 18 - 60), v = r[1] + sg * (Math.floor(i / 10) * 20 - 120); const e = spawnUnit(game, s, t, u, v); if (NAV.b && navShut(e.u, e.v)) { const [a, b] = navOpen(e.u, e.v); e.u = a; e.v = b; } ctlHold(e, e.u, e.v); e.hp = e.maxHp = 2500; ids[s].push(e.id); } }
    for (const s of [0, 1]) { const H = MAP.bases[1 - s].rally; command(game, s, ids[s], 'go', H[0], H[1]); }
    camJump(MAP.size.w / 2, 0); running = true; paused = false; speed = 1;
    window.__keep = setInterval(() => { for (const s of game.sides) s.aiT = 1e9; }, 200);
    const r0 = window.render, u0 = window.update; window.__rt = []; window.__ut = [];
    window.render = function () { const t = performance.now(); const v = r0.apply(this, arguments); window.__rt.push(performance.now() - t); return v; };
    window.update = function () { const t = performance.now(); const v = u0.apply(this, arguments); window.__ut.push(performance.now() - t); return v; };
  }, [MIX, map]);
  const phase = async n => {
    await page.evaluate(() => { window.__rt.length = 0; window.__ut.length = 0; const s = NAV.st7; window.__st0 = { a: s.a, hit: s.hit, def: s.def, ms: s.ms }; });
    const ft = await page.evaluate(n => new Promise(res => { const t = []; let last = performance.now(), k = 0; const f = now => { t.push(now - last); last = now; if (++k < n) requestAnimationFrame(f); else res(t); }; requestAnimationFrame(f); }), n);
    const o = await page.evaluate(() => { const s = NAV.st7, a = window.__st0; return { rt: window.__rt.slice(), ut: window.__ut.slice(), a: s.a - a.a, hit: s.hit - a.hit, def: s.def - a.def, ms: s.ms - a.ms, units: game.ents.filter(e => e.kind === 'u' && e.hp > 0).length, fighting: game.ents.filter(e => e.kind === 'u' && e.hp > 0 && e.hp < 2500).length }; });
    return { ft, ...o, n };
  };
  const march = await phase(600);
  await page.waitForTimeout(20000);
  const meet = await phase(600);
  await page.close();
  return { march, meet, errors };
}
const q = (a, p) => { const s = a.slice().sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(p * s.length))]; };
const mean = a => a.reduce((x, y) => x + y, 0) / Math.max(1, a.length);
(async () => {
  const pw = findPlaywright(); if (!pw) { console.error('playwright not installed'); process.exit(1); }
  const browser = await pw.chromium.launch(), runs = +process.argv[2] || 1, maps = (process.argv[3] || 'dustbasin,classic').split(',');
  for (let r = 0; r < runs; r++) for (const map of maps) {
    const m = await measure(browser, map);
    for (const [k, p] of [['march', m.march], ['meeting', m.meet]]) {
      const ut = mean(p.ut) * p.ut.length / p.n; // update() time per frame (1-3 ticks a frame)
      console.log(`${map} ${k}: ${p.units} units (${p.fighting} hurt); frame median ${q(p.ft, 0.5).toFixed(1)} ms, 95th ${q(p.ft, 0.95).toFixed(1)} ms, mean ${mean(p.ft).toFixed(2)} ms${mean(p.ft) > 16.7 ? ' (OVER 16.7)' : ''}; render() median ${q(p.rt, 0.5).toFixed(2)} ms; update() ${ut.toFixed(2)} ms a frame; paths: ${(p.a / p.n).toFixed(2)} searches, ${(p.hit / p.n).toFixed(2)} shared, ${(p.def / p.n).toFixed(2)} deferred a frame, A* ${(p.ms / p.n).toFixed(3)} ms a frame (max searches a tick 12)`);
    }
    if (m.errors.length) console.log('errors', m.errors);
  }
  await browser.close();
})();
