// classify: rework-6i air AI (per seed: razor6 + a Bloomspire T2 unit) and switches-on-6c Titan states, seeds 1-20, b7a on/off
const { loadSim } = require('/home/user/Extinction-Event/tests/load-sim.js');
const which = process.argv[2];
function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
for (const on of [true, false]) { let pass = 0, n = 0;
  for (let seed = 1; seed <= 20; seed++) {
    let ok;
    if (which === '6i') {
      const sim = loadSim(); sim.REWORK.b7a = on; sim.REWORK.b7ring = on;
      const g = sim.newGame('hard', { seed: seed + 20, factions: ['bloomhost', 'lastfist'], autoPlayer: true, autoDiff: 'hard', map: 'classic' }); g.countdown = 0;
      for (let i = 0; i < 60 * 900 && !g.over; i++) { sim.update(g, sim.TICK); g.events.length = 0; }
      const tr = g.log.tot[0].trained; const spire = g.ents.some(e => e.side === 0 && e.type === 'techlab') || tr.razor6 > 0;
      if (!spire) continue; n++;
      ok = !['razorwing', 'needlewing', 'cloudwing', 'broodtyrant', 'worldrender'].some(t => tr[t]) && tr.razor6 > 0 && (tr.gnatcloud > 0 || tr.talonmaw > 0);
      console.log(which, on, seed + 20, ok, JSON.stringify(tr));
    } else {
      const S = loadSim({ random: mulberry(seed) }); S.REWORK.b7a = on; S.REWORK.b7ring = on;
      const g = S.newGame('hard', { seed, autoPlayer: true, autoDiff: 'hard', persona: 'aggressor', autoPersona: 'turtle', factions: ['lastfist', 'lastfist'], ai: 'default', autoAi: 'default' });
      g.countdown = 0; for (const s of [0, 1]) for (let i = 0; i < 3; i++) S.spawnUnit(g, s, 'titan', S.rallyU(s) + (i - 1) * 20, (i - 1) * 30);
      const seen = new Set(); let fired = 0;
      for (let i = 0; i < 30 * 600 && !g.over; i++) { S.update(g, 1 / 30); for (const e of g.ents) if (e.type === 'titan') seen.add(e.siege || 0); for (const p of g.projs) if (p.weapon === 'siege' && !p.seen) { p.seen = 1; fired++; } }
      n++; ok = seen.has(1) && seen.has(2) && seen.has(3) && fired > 0; console.log(which, on, seed, ok, [...seen].join(), fired);
    }
    if (ok) pass++;
  }
  console.log(which, 'b7a', on, 'pass', pass, '/', n);
}
