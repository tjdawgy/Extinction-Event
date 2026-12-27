// Batch 9e, step 4: why one faction wins on some maps and not on others, from a run's rr.jsonl.   node audit/sim/why9e.js DIR [faction]
//   by map: won in all / by length / by enemy / by opening; first attack; army at the end; and what each of its units did there per 100 spent
const fs = require('fs'), DIR = process.argv[2] || 'audit/logs-p1/b9d/r2', F = process.argv[3] || 'axiarchs', MAPS = ['classic', 'isles', 'twolane', 'citadel', 'dustbasin', 'frontier', 'riftcanyon', 'threelane'];
const S = require('./fast').loadFast(1, { exports: ['rwD'] }), g0 = S.newGame('hard', { seed: 1, autoPlayer: true, autoDiff: 'hard', factions: ['lastfist', 'axiarchs'] }), price = {}; for (const t in S.UDEF) { const d = S.rwD(g0, t); price[t] = d && d.cost ? d.cost.c + d.cost.e : 0; }
const R = fs.readFileSync(DIR + '/rr.jsonl', 'utf8').trim().split('\n').map(l => JSON.parse(l)).filter(r => r.f.includes(F)).map(r => { const s = r.f.indexOf(F); return { ...r, s, y: r.w < 0 ? 0.5 : +(r.w === s) }; });
const pc = q => q.length ? `${Math.round(100 * q.reduce((a, r) => a + r.y, 0) / q.length)}% of ${q.length}` : '-', med = a => { a = a.filter(x => x != null).sort((x, y) => x - y); return a.length ? a[a.length >> 1] : '-'; }, mm = t => t === '-' ? t : `${Math.floor(t / 60)}:${String(Math.round(t % 60)).padStart(2, '0')}`;
const B = [[0, 360, '<6'], [360, 480, '6-8'], [480, 720, '8-12'], [720, 960, '12-16'], [960, 9e9, '16+']], foes = [...new Set(R.map(r => r.f[1 - r.s]))], ops = [...new Set(R.map(r => r.op[r.s]))].sort();
console.log(`| map | won | ${B.map(b => b[2]).join(' | ')} | ${foes.map(f => 'v ' + f).join(' | ')} | ${ops.join(' | ')} | median | its first attack | theirs |\n|${'---|'.repeat(5 + B.length + foes.length + ops.length)}`);
for (const m of [...MAPS, null]) { const q = R.filter(r => !m || r.map === m); console.log(`| ${m || 'all'} | ${pc(q)} | ${B.map(b => pc(q.filter(r => r.t >= b[0] && r.t < b[1]))).join(' | ')} | ${foes.map(f => pc(q.filter(r => r.f[1 - r.s] === f))).join(' | ')} | ${ops.map(o => pc(q.filter(r => r.op[r.s] === o))).join(' | ')} | ${mm(med(q.map(r => r.t)))} | ${mm(med(q.map(r => r.sides[r.s].first)))} | ${mm(med(q.map(r => r.sides[1 - r.s].first)))} |`); }
const units = who => { // who: r => side
  const A = {}; for (const r of R) { const s = who(r), a = r.a9[s]; for (const [t, n] of Object.entries(r.sides[s].built)) for (const m of [r.map, 'all']) { const z = (A[t] = A[t] || {})[m] = A[t][m] || { v: 0, d: 0, k: 0, b: 0, tk: 0 }; z.v += n * price[t]; z.d += a.dmg[t] || 0; z.k += a.kval[t] || 0; z.b += a.dmgB[t] || 0; z.tk += a.tak[t] || 0; } }
  const tot = {}; for (const t in A) for (const m in A[t]) tot[m] = (tot[m] || 0) + A[t][m].v;
  console.log(`\nshare of spending: value killed / damage to buildings per 100 spent\n| unit | ${[...MAPS, 'all'].join(' | ')} |\n|${'---|'.repeat(MAPS.length + 2)}`);
  for (const t of Object.keys(A).filter(t => A[t].all.v / tot.all > 0.015).sort((a, b) => A[b].all.v - A[a].all.v)) console.log(`| ${S.UDEF[t].name} | ${[...MAPS, 'all'].map(m => { const z = A[t][m]; return z ? `${Math.round(100 * z.v / tot[m])}%: ${Math.round(100 * z.k / z.v)} / ${Math.round(100 * z.b / z.v)}` : '-'; }).join(' | ')} |`);
};
units(r => r.s);
if (process.argv.includes('--short')) { console.log('\nOnly matches under 8:00:'); const K = R.filter(r => r.t < 480); R.length = 0; R.push(...K); units(r => r.s); }
