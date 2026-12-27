// Batch 9d: replays a tests/balance/ai-stats.test.js scenario over n seeds with REWORK.b9d on or off.
// node audit/sim/triage9d.js <turtle|spire> <map> <on|off> [n]
const { loadSim } = require('./load');
const [what, map, sw, n = 20] = process.argv.slice(2);
const T = {
  turtle: { seed: 200, o: { persona: 'turtle', autoPersona: 'aggressor', factions: ['lastfist', 'bloomhost'] } },
  spire: { seed: 300, o: { persona: 'economist', autoPersona: 'turtle', factions: ['axiarchs', 'bloomhost'] } } }[what];
let ok = 0, t2 = 0, paths = 0;
for (let i = 0; i < +n; i++) {
  const S = loadSim(T.seed + i);
  if (!S.REWORK || !('b9d' in S.REWORK)) throw new Error('no b9d switch');
  S.REWORK.b9d = sw === 'on';
  const g = S.newGame('hard', Object.assign({ autoPlayer: true, autoDiff: 'hard', ai: 'default', autoAi: 'default' }, map !== 'classic' ? { map } : {}, T.o));
  g.countdown = 0; let path = null;
  while (!g.over && g.t < 1200) { S.update(g, 1 / 30); if (what === 'spire') for (const e of g.ents) if (e.side === 1 && e.type === 'techlab' && e.path) path = e.path; g.events.length = 0; }
  const tr = g.sides[1].aiLog.trained, hit = what === 'turtle' ? tr.skitterling > 0 : tr.blightwing > 0 || tr.skywyrm > 0;
  ok += hit ? 1 : 0; t2 += tr.gnatcloud > 0 || tr.talonmaw > 0 ? 1 : 0; paths += path ? 1 : 0;
  console.log(T.seed + i, hit ? 'yes' : 'NO', `t=${Math.round(g.t)}`, `over=${!!g.over} winner=${g.winner}`, path || '', JSON.stringify(tr));
}
console.log(`RESULT ${what} ${map} b9d ${sw}: ${ok}/${n}` + (what === 'spire' ? ` (path ${paths}, T2 ${t2})` : ''));
