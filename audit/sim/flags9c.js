// Batch 9c: the old flags from a run's round-robin: Shattered Isles' cliff captures, Spitter openers, tier-3 air.   node audit/sim/flags9c.js DIR
const fs = require('fs'), dir = process.argv[2] || 'audit/logs-p1/b9c/base', R = fs.readFileSync(dir + '/rr.jsonl', 'utf8').trim().split('\n').map(l => JSON.parse(l));
const S = require('./fast').loadFast(1), g = S.newGame('hard', { map: 'isles', seed: 1, factions: ['lastfist', 'bloomhost'] }), cliff = new Set(g.nodes.filter(n => n.air7).map(n => n.id)), T3 = ['leviathan', 'skywyrm', 'blightwing', 'sovereign', 'shardstorm'];
const FA = ['lastfist', 'bloomhost', 'axiarchs'], pc = (a, b) => b ? Math.round(100 * a / b) + '%' : '-', won = (r, s) => r.w < 0 ? 0.5 : +(r.w === s);
const I = R.filter(r => r.map === 'isles');
for (const f of FA) {
  const X = I.flatMap(r => [0, 1].filter(s => r.f[s] === f).map(s => ({ r, s, c: r.a9[s].nodes.filter(n => cliff.has(n[1])), n: r.a9[s].nodes.length }))), w = X.filter(x => x.c.length);
  console.log(`${f}: cliff captures a match ${(X.reduce((a, x) => a + x.c.length, 0) / X.length).toFixed(2)}, in ${pc(w.length, X.length)} of sides (${w.length}/${X.length}); first at ${w.length ? Math.round(w.map(x => x.c[0][0]).sort((a, b) => a - b)[w.length >> 1]) : '-'} s; won with one ${pc(w.reduce((a, x) => a + won(x.r, x.s), 0), w.length)}; aircraft built in ${pc(X.filter(x => Object.keys(x.r.sides[x.s].built).some(t => S.UDEF[t].air)).length, X.length)}`);
}
for (const f of FA) { const X = R.flatMap(r => [0, 1].filter(s => r.f[s] === f).map(s => [r, s])), t3 = X.filter(([r, s]) => T3.some(t => r.sides[s].built[t])), long = X.filter(([r]) => r.t > 960); console.log(`${f}: a tier-3 aircraft in ${pc(t3.length, X.length)} of sides, ${pc(long.filter(([r, s]) => T3.some(t => r.sides[s].built[t])).length, long.length)} of those in matches over 16:00; won with one ${pc(t3.reduce((a, [r, s]) => a + won(r, s), 0), t3.length)}`); }
// Spitter-heavy Bloomhost sides: the share of its unit spending on Spitters, in thirds
const B = R.flatMap(r => [0, 1].filter(s => r.f[s] === 'bloomhost').map(s => ({ w: won(r, s), sh: (r.sides[s].built.spitter || 0) * 90 / r.sides[s].unitV, t: r.t }))).sort((a, b) => a.sh - b.sh), k = Math.floor(B.length / 3);
[0, 1, 2].forEach(i => { const q = B.slice(i * k, i === 2 ? undefined : (i + 1) * k); console.log(`Spitters ${pc(q[0].sh, 1)}-${pc(q[q.length - 1].sh, 1)} of the spending: won ${pc(q.reduce((a, x) => a + x.w, 0), q.length)} (${q.length})`); });
