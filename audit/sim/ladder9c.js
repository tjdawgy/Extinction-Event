// Batch 9c, step 5: is Easy weaker than Normal, and Normal weaker than Hard, for every personality on the new numbers? Resumable.
//   node audit/sim/ladder9c.js run [--hours 1.9] [--out DIR] [--fac axiarchs] [--who trickster] [--from 1: skip the first seeds] [--part NE] [--times 1]
//      HN: each personality's Hard against its own Normal, NE: its Normal against its own Easy; eight maps, both seats, so 16 matches each (x times)
//   node audit/sim/ladder9c.js report [--out DIR]     a draw is not won; in order = both above half
const fs = require('fs'), path = require('path'), { runJobs } = require('./farm'), ROS = require('./fast').loadFast(1).ROSTER9;
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : d; }, DIR = arg('out', 'audit/logs-p1/b9c/ladder'), OUT = path.join(DIR, 'ladder.jsonl');
const MAPS = ['frontier', 'dustbasin', 'citadel', 'isles', 'riftcanyon', 'threelane', 'twolane', 'classic'], all = Object.keys(ROS).flatMap(f => Object.keys(ROS[f]).map(w => [f, w]));
const R = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l)) : [];
const wil = (k, n) => { if (!n) return '-'; const p = k / n, z = 1.96, d = 1 + z * z / n, c = p + z * z / 2 / n, h = z * Math.sqrt(p * (1 - p) / n + z * z / 4 / n / n); return `${Math.round(100 * p)}% (${Math.round(100 * (c - h) / d)}-${Math.round(100 * (c + h) / d)})`; };
if (process.argv[2] === 'run') {
  fs.mkdirSync(DIR, { recursive: true }); const J = [], done = new Set(R.map(r => r.tag)), until = Date.now() + +arg('hours', '1.9') * 3600000, t0 = Date.now(), fac = arg('fac'), who1 = arg('who'), part1 = arg('part');
  MAPS.forEach((map, mi) => { for (let q = 0; q < +arg('times', '1'); q++) for (const [f, w] of all) for (const me of [0, 1]) for (const [part, hi, lo] of [['HN', 'hard', 'normal'], ['NE', 'normal', 'easy']]) { if (fac && f !== fac || who1 && w !== who1 || q < +arg('from', '0') || part1 && part !== part1) continue; const d = [lo, lo]; d[me] = hi; J.push({ map, f: [f, f], p: [null, null], who: [w, w], d, me, seed: 1960000 + q * 1000 + mi * 10 + me, tag: `${part}:${f}:${w}:${map}:${me}:${q}` }); } });
  const Q = J.filter(j => !done.has(j.tag)); let n = 0;
  runJobs(Q, { until, onResult: (r, j) => { n++; fs.appendFileSync(OUT, JSON.stringify({ tag: j.tag, me: j.me, map: j.map, f: j.f, who: j.who, d: j.d, seed: j.seed, w: r.w, t: r.t, how: r.how }) + '\n'); } }).then(() => console.log(`${n} matches in ${((Date.now() - t0) / 3600000).toFixed(2)} h; ${Q.length - n} left${Q.length === n ? ' LADDER DONE' : ''}`));
} else {
  const s = A => wil(A.filter(r => r.w === r.me).length, A.length), rate = A => A.filter(r => r.w === r.me).length / A.length, P = p => R.filter(r => r.tag.startsWith(p + ':'));
  for (const p of ['HN', 'NE']) { const A = P(p); console.log(`${p === 'HN' ? 'Hard v Normal' : 'Normal v Easy'}: ${s(A)}; by faction ${Object.keys(ROS).map(f => `${f} ${s(A.filter(r => r.f[0] === f))}`).join(', ')}; by map ${MAPS.map(m => `${m} ${s(A.filter(r => r.map === m)).split(' ')[0]}`).join(', ')}; draws ${A.filter(r => r.w !== 0 && r.w !== 1).length}`); }
  console.log('\n| personality | Hard v Normal | Normal v Easy | in order |\n|---|---|---|---|'); let ok = 0;
  for (const [f, w] of all) { const a = P('HN').filter(r => r.tag.startsWith(`HN:${f}:${w}:`)), b = P('NE').filter(r => r.tag.startsWith(`NE:${f}:${w}:`)), o = rate(a) > 0.5 && rate(b) > 0.5; ok += o; console.log(`| ${f} ${w} | ${s(a)} | ${s(b)} | ${o ? 'yes' : 'no'} |`); }
  console.log(`\nIn order: ${ok} of ${all.length}`);
}
