// tests/slow/threelane-match.test.js's checks over 20 seeds (600-619), b7a and b7ring on or off (b6elane off as the test has it)
const { loadSim } = require('/home/user/Extinction-Event/tests/load-sim.js');
const on = process.argv[2] === 'on', F = ['lastfist', 'bloomhost', 'axiarchs'];
const sim = loadSim(); sim.REWORK.b6elane = false; sim.REWORK.b7a = on; sim.REWORK.b7ring = on;
let hq = 0, lanes3 = 0, cen = 0;
for (let k = 0; k < 20; k++) {
  const m = k % 6, fac = [F[m % 3], F[(m + 1 + (m >> 2)) % 3]];
  const g = sim.newGame('hard', { map: 'threelane', seed: 600 + k, autoPlayer: true, autoDiff: 'hard', factions: m % 2 ? fac.reverse() : fac }); g.countdown = 0;
  const L = [new Set(), new Set()]; let c = false;
  for (let i = 0; i < 60 * (sim.EXT.limit + 5) && !g.over; i++) { sim.update(g, sim.TICK); g.events.length = 0; if (i % 300 === 0) { for (const e of g.ents) if (e.kind === 'u' && e.hp > 0 && e.lane != null && e.u > 700 && e.u < 1600) L[e.side].add(e.lane); if (g.nodes[1].owner !== null || g.nodes[1].dp7) c = true; } }
  const h = g.winner >= 0 && g.result && g.result.how === 'hq'; if (h) hq++; if (L.every(x => x.size === 3)) lanes3++; if (c) cen++;
  console.log(on ? 'on' : 'off', 600 + k, g.f || g.sides.map(s => s.faction).join('-'), Math.round(g.t), h ? 'hq' : (g.result && g.result.how) || 'none');
}
console.log(on ? 'on' : 'off', 'hq', hq, '/ 20; all three lanes', lanes3, '/ 20; centre taken', cen, '/ 20');
