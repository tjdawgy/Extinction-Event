// ax-trees path test over 20 seed pairs, b7a on vs off (the test's own switch set otherwise)
const { loadSim } = require('/home/user/Extinction-Event/tests/load-sim.js');
const mul = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const OFF = ['b4a','b6side','b6art','b6hq','b6c','b6ai','b6d','b6elane','b6e','b6fai','b6f','b6g','b6h','b6hbody','b6hnode'];
for (const b7 of [true, false]) { let pass = 0;
  for (let k = 0; k < 20; k++) {
    const paths = new Set();
    for (const [seed, persona] of [[9 + k * 100, 'economist'], [4 + k * 100, 'trickster']]) {
      const S = loadSim({ random: mul(seed) }); for (const o of OFF) S.REWORK[o] = false; S.REWORK.b7a = b7; S.REWORK.b7ring = b7;
      const g = S.newGame('hard', { autoPlayer: true, autoDiff: 'hard', persona, autoPersona: 'turtle', factions: ['lastfist', 'axiarchs'] });
      for (let i = 0; i < 30 * 1700 && !g.over; i++) { S.update(g, 1 / 30); for (const e of g.ents) if (e.side === 1 && e.kind === 'b' && e.path) paths.add(e.type + e.path); g.events.length = 0; }
    }
    const ok = ['barracksA', 'barracksB'].every(p => paths.has(p)) && paths.has('factoryA') && paths.has('factoryB'); if (ok) pass++;
    console.log('b7a', b7, 'k', k, ok, [...paths].join());
  }
  console.log('b7a', b7, 'pass', pass, '/ 20');
}
