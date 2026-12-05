// Batch 7a (v3.07): Skitterling (and Mite) damage into one Tank before 6k, after 6k, and now (b7ring).
// The 6k jitter script's 'skit' scene: Test Range, 60 Skitterlings attack one Tank (unkillable, not firing back), 25 s, seeds 1-10.
// Usage: node audit/sim/b7a-ring.js [unit=skitterling] [n=60] [seeds=10]
const { loadSim } = require('../../tests/load-sim.js');
const type = process.argv[2] || 'skitterling', N = +(process.argv[3] || 60), SEEDS = +(process.argv[4] || 10), SECS = 25;
const SETS = { 'before 6k (b6k off)': { b6k: false, b7ring: false, b7b: false }, 'after 6k (b6k on, b7ring off)': { b6k: true, b7ring: false, b7b: false }, 'now (b6k on, b7ring on)': { b6k: true, b7ring: true } };
const out = [];
for (const [name, rw] of Object.entries(SETS)) {
  const dmg = [], hit = [];
  for (let seed = 1; seed <= SEEDS; seed++) {
    const s = loadSim(), g = s.rangeGame({ seed, factions: ['bloomhost', 'lastfist'], rework: Object.assign({}, s.REWORK, rw) });
    const us = s.rangeUnits(g, 0, type, 560, 0, N), T = s.rangeUnits(g, 1, 'tank', 820, 0, 1)[0];
    T.hp = T.maxHp = 1e9; g.sides[0].mode = 'attack'; g.sides[1].hush = true;
    for (let i = 0; i < 60 * SECS; i++) s.rangeStep(g);
    dmg.push(1e9 - T.hp);
  }
  const m = dmg.reduce((a, b) => a + b, 0) / dmg.length, sd = Math.sqrt(dmg.reduce((a, b) => a + (b - m) ** 2, 0) / Math.max(1, dmg.length - 1));
  out.push(`${name}: ${Math.round(m)} damage in ${SECS} s (sd ${Math.round(sd)}, min ${Math.round(Math.min(...dmg))}, max ${Math.round(Math.max(...dmg))}) over ${SEEDS} seeds`);
}
console.log(`${N} ${type} vs one Tank (Test Range, Classic)\n` + out.join('\n'));
