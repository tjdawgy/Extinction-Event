// v3.17 (batch 7g): 60 Marines from the west plateau of Dust Basin through its ramp to the far field (the 7f2 counterpart test's
// scene). Prints the time the last one leaves the plateau (v < 40: through the ramp) and the time all arrive, b7g on and off.
//   node audit/sim/b7g-ramp.js [type=rifle] [n=60]      (EE_HTML: another copy of the game)
const { loadSim } = require('../../tests/load-sim.js');
const type = process.argv[2] || 'rifle', N = +(process.argv[3] || 60);
for (const rw of [{ b7g: false }, {}]) {
  const sim = loadSim(), o = { seed: 5, map: 'dustbasin', factions: ['lastfist', 'bloomhost'], rework: Object.assign({}, sim.REWORK, rw) };
  const g = sim.newGame('normal', o); g.countdown = 0; for (const s of g.sides) { s.aiT = 1e9; s.stance = 'hold'; }
  g.ents = g.ents.filter(e => e.kind === 'b' && e.type === 'hq'); sim.directControl(g, 0);
  const us = []; for (let i = 0; i < N; i++) { const e = sim.spawnUnit(g, 0, type, 220 + (i % 8) * 16, 110 + Math.floor(i / 8) * 16); sim.ctlHold(e, e.u, e.v); e.moving = false; us.push(e); }
  sim.command(g, 0, us.map(e => e.id), 'go', 1500, -150);
  let tRamp = null, tAll = null;
  for (let i = 0; i < 160 * 60; i++) {
    for (const sd of g.sides) sd.aiT = 1e9; sim.update(g, sim.TICK);
    if (tRamp === null && us.every(e => e.v < 40)) tRamp = g.t;
    if (tAll === null && us.every(e => Math.hypot(e.u - e.po.u, e.v - e.po.v) < 150)) { tAll = g.t; break; }
  }
  console.log(`${rw.b7g === false ? 'b7g off' : 'b7g on '}  through the ramp ${tRamp && tRamp.toFixed(1)} s  all arrived ${tAll && tAll.toFixed(1)} s  st7g ${JSON.stringify(sim.cur().NAV.st7g || null)}`);
}
