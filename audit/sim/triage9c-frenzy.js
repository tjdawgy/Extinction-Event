// Batch 9c triage: the balance suite's Bloomhost ability test (tests/balance/ai-stats.test.js) on one map, 20 seeds, b9c on or off
// node audit/sim/triage9c-frenzy.js <map> <on|off>
const { loadSim } = require('./load'), [map, sw] = process.argv.slice(2), tot = {};
for (let seed = 100; seed < 120; seed++) {
  const S = loadSim(seed); if (sw === 'off') S.REWORK.b9c = false;
  const g = S.newGame('hard', { autoPlayer: true, autoDiff: 'hard', ai: 'default', autoAi: 'default', ...(map !== 'classic' ? { map } : {}), persona: 'turtle', autoPersona: 'turtle', factions: ['lastfist', 'bloomhost'] }); g.countdown = 0;
  while (!g.over && g.t < 1200) { S.update(g, 1 / 30); g.events.length = 0; }
  const a = g.sides[1].aiLog.abil || {}; for (const k of ['frenzy', 'corrosive', 'brood']) if (a[k]) tot[k] = (tot[k] || 0) + 1;
  console.log(map, sw, seed, Math.round(g.t), 'winner', g.winner, JSON.stringify(a));
}
console.log(map, sw, 'matches of 20 with each:', JSON.stringify(tot));
