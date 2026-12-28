// Batch 9e: replays tests/balance/ai-stats.test.js's Bloomhost abilities scenario (Turtle v Turtle) with REWORK.b9e on or off.
// node audit/sim/triage9e-bloom.js <map> <on|off> [n] [seed0]
const { loadSim } = require('./load');
const [map, sw, n = 20, s0 = 100] = process.argv.slice(2);
const T = { frenzy: 0, corrosive: 0, brood: 0 };
for (let i = 0; i < +n; i++) {
  const S = loadSim(+s0 + i);
  if (!('b9e' in S.REWORK)) throw new Error('no b9e switch');
  S.REWORK.b9e = sw === 'on';
  const g = S.newGame('hard', Object.assign({ autoPlayer: true, autoDiff: 'hard', ai: 'default', autoAi: 'default', persona: 'turtle', autoPersona: 'turtle', factions: ['lastfist', 'bloomhost'] }, map !== 'classic' ? { map } : {}));
  g.countdown = 0;
  while (!g.over && g.t < 1200) { S.update(g, 1 / 30); g.events.length = 0; }
  const a = g.sides[1].aiLog.abil || {};
  for (const k in T) if (a[k] > 0) T[k]++;
  console.log(+s0 + i, `t=${Math.round(g.t)}`, `winner=${g.winner}`, JSON.stringify(a));
}
console.log(`RESULT ${map} b9e ${sw} seeds ${s0}+${n}: ` + Object.entries(T).map(([k, v]) => `${k} ${v}/${n}`).join(', '));
