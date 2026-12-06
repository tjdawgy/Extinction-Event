// v3.11 (batch 7d): frame time of the biggest fight of the existing check (tests/rework-6l-perf.js's BIG scene, 85 units, everyone
// at 2000 HP, 667×375 at 2× pixels, 300 frames) on Shattered Isles' south bridge beside the centre, Stage 3 at high tide (the south
// bridges under deep water, every small island's edge flooded, the ripple line, the tide pill), against the same fight with no event
// (game.noStorm: no sea, nothing drawn). The SIM runs (the AIs idle): the event's SIM cost and its drawing are both in the frame.
//   node tests/rework-7d-perf.js [runs]
const { findPlaywright, NARROW, openPage } = require('./browser-kit');
const BIG = [{ side: 0, type: 'rifle', u: -180, v: -60, n: 12, w: 4, dx: 14, dv: 20 }, { side: 0, type: 'aircraft', u: -220, v: 30, n: 6, w: 3, dx: 26, dv: 26 }, { side: 0, type: 'spitter', u: -230, v: -20, n: 10, w: 5, dx: 16, dv: 22 },
  { side: 0, type: 'tank', u: -260, v: 60, n: 3, dx: 30 }, { side: 0, type: 'lancer', u: -140, v: 70, n: 4, dx: 16 }, { side: 0, type: 'prismwing', u: -250, v: -80, n: 4, dx: 24 },
  { side: 1, type: 'bilecaster', u: 160, v: -60, n: 12, w: 4, dx: 16, dv: 22 }, { side: 1, type: 'bulwark', u: 130, v: 30, n: 6, w: 3, dx: 22, dv: 26 }, { side: 1, type: 'skitterling', u: 100, v: -20, n: 16, w: 8, dx: 10, dv: 14 },
  { side: 1, type: 'queen', u: 200, v: 60, n: 2, dx: 30 }, { side: 1, type: 'shardling', u: 120, v: 80, n: 4, dx: 14 }, { side: 1, type: 'eventide', u: 240, v: -10, n: 3, dx: 30 }];
async function measure(browser, map, on) {
  const { page, errors } = await openPage(browser, NARROW);
  await page.click('#bPlay'); await page.click(`.mapc[data-m="${map}"]`); await page.click('#bMapGo'); await page.waitForTimeout(300);
  const info = await page.evaluate(([items, map, on]) => {
    useMap(map); game = newGame('hard', { map, factions: ['lastfist', 'bloomhost'], rework: Object.assign({}, REWORK) }); game.countdown = 0; hideCountdown(); if (!on) game.noStorm = true;
    const t = document.getElementById('tipLanes'); if (t) t.remove();
    for (const s of game.sides) s.aiT = 1e9;
    game.ents = game.ents.filter(e => e.kind === 'b'); for (const f of game.fog) { f.vis.fill(1); f.exp.fill(1); }
    game.t = EV7B.T[map].s3 - 1;
    const mid = MAP.size.w / 2 - 120, k = 1; // the south bridge, beside the centre
    if (on) { for (let i = 0; i < 41 * 60; i++) { for (const s of game.sides) s.aiT = 1e9; update(game, TICK); } }
    for (const it of items) for (let i = 0; i < (it.n || 1); i++) {
      const u = mid + it.u + (i % (it.w || 5)) * (it.dx ?? 16), v0 = it.v + Math.floor(i / (it.w || 5)) * (it.dv ?? 22) + (i % 2) * 4;
      const v = k < 0 ? v0 * 0.6 : laneY(MAP.lanes[k], u) + v0 * 0.45, e = spawnUnit(game, it.side, it.type, u, v); if (k >= 0) e.lane = k; e.hp = e.maxHp = 2000;
    }
    for (let i = 0; i < 60; i++) { for (const s of game.sides) s.aiT = 1e9; update(game, TICK); }
    camJump(mid, laneY(MAP.lanes[1], mid)); running = true; paused = false; speed = 1;
    setInterval(() => { for (const s of game.sides) s.aiT = 1e9; for (const e of game.ents) if (e.kind === 'u' && e.hp > 0 && e.hp < 600) e.hp = 2000; }, 200); // the scene holds
    const r0 = window.render; window.__rt = []; window.render = function () { const t = performance.now(); const v = r0.apply(this, arguments); window.__rt.push(performance.now() - t); return v; };
    return { st: game.x7b ? game.x7b.st : 0, hi: game.x7b ? tide7d(EV7B.T[map], te7b(game)).hi : false };
  }, [BIG, map, on]);
  await page.waitForTimeout(2500);
  const ft = await page.evaluate(() => new Promise(res => { window.__rt.length = 0; const t = []; let last = performance.now(), n = 0; const f = now => { t.push(now - last); last = now; if (++n < 300) requestAnimationFrame(f); else res(t); }; requestAnimationFrame(f); }));
  const rt = await page.evaluate(() => window.__rt.slice()), alive = await page.evaluate(() => ({ units: game.ents.filter(e => e.kind === 'u' && e.hp > 0).length, hi: game.x7b ? tide7d(EV7B.T.isles, te7b(game)).hi : false, L: game.x7b ? game.x7b.L : 0 }));
  await page.close();
  const q = (a, p) => { const s = a.slice().sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(p * s.length))]; };
  const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
  return { st: info.st, frame: [q(ft, 0.5), q(ft, 0.95), mean(ft)], render: [q(rt, 0.5), q(rt, 0.95)], ...alive, errors };
}
(async () => {
  const pw = findPlaywright(); if (!pw) { console.error('playwright not installed'); process.exit(1); }
  const browser = await pw.chromium.launch(), runs = +process.argv[2] || 1;
  for (let r = 0; r < runs; r++) for (const map of ['isles']) for (const on of [false, true]) {
    const m = await measure(browser, map, on);
    console.log(`${map} event ${on ? 'on (Stage 3)' : 'off'}: ${m.units} units${on ? `, stage ${m.st}, ${m.hi ? 'high' : 'low'} tide, sea level ${m.L.toFixed(2)}` : ''}; frame median ${m.frame[0].toFixed(1)} ms, 95th ${m.frame[1].toFixed(1)} ms, mean ${m.frame[2].toFixed(2)} ms; render() median ${m.render[0].toFixed(2)} ms, 95th ${m.render[1].toFixed(2)} ms${m.errors.length ? '; errors: ' + m.errors.join(' | ') : ''}`);
  }
  await browser.close();
})();
