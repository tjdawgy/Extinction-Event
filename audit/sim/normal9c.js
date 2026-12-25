// Batch 9b, v3.23: the one approved attempt at a weaker Normal (NORM9 in src/sim/ai-roster.js), scored once. Resumable.
//   node audit/sim/normal9c.js run [--hours 1.9]    HN: each personality's Hard v its own Normal, NE: its Normal v its own Easy (eight maps, both seats: 240 each);
//                                                   L: its Normal against v3.20's Normal, the same 360 matches as final9b.js ladder (its Easy and Hard there still hold: neither changed)
//   node audit/sim/normal9c.js report
// Bars: HN and NE 70% or more (a draw is not won); Easy < Normal < Hard in L for 12 of 15 personalities.
const fs = require('fs'), { runJobs } = require('./farm'), ROS = require('./fast').loadFast(1).ROSTER9;
const DIR = 'audit/logs-p1/search9b/final', OUT = DIR + '/normal-final.jsonl', LAD = DIR + '/ladder.jsonl', MAPS = ['frontier', 'dustbasin', 'citadel', 'isles', 'riftcanyon', 'threelane', 'twolane', 'classic'];
const read = f => fs.existsSync(f) ? fs.readFileSync(f, 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l)) : [], all = Object.keys(ROS).flatMap(f => Object.keys(ROS[f]).map(w => [f, w]));
const wil = (k, n) => { const p = k / n, z = 1.96, d = 1 + z * z / n, c = p + z * z / 2 / n, h = z * Math.sqrt(p * (1 - p) / n + z * z / 4 / n / n); return `${Math.round(100 * p)}% (${Math.round(100 * (c - h) / d)}-${Math.round(100 * (c + h) / d)})`; };
if (process.argv[2] === 'run') {
  const J = [], done = new Set(read(OUT).map(r => r.tag)), h = process.argv.indexOf('--hours'), until = Date.now() + (h > 0 ? +process.argv[h + 1] : 1.9) * 3600000, t0 = Date.now();
  MAPS.forEach((map, mi) => { for (const [f, w] of all) for (const me of [0, 1]) for (const [part, hi, lo] of [['HN', 'hard', 'normal'], ['NE', 'normal', 'easy']]) { const d = [lo, lo]; d[me] = hi; J.push({ map, f: [f, f], p: [null, null], who: [w, w], d, me, seed: 1800000 + mi * 10 + me, tag: `${part}:${f}:${w}:${map}:${me}` }); } });
  for (const r of read(LAD)) if (r.d[r.me] === 'normal' && r.tag.split(':')[2] === 'normal') J.push({ map: r.map, f: r.f, p: r.p, who: r.who, d: r.d, me: r.me, seed: r.seed, tag: 'L:' + r.tag });
  const Q = J.filter(j => !done.has(j.tag)); let n = 0;
  runJobs(Q, { until, onResult: (r, j) => { n++; fs.appendFileSync(OUT, JSON.stringify({ tag: j.tag, me: j.me, map: j.map, f: j.f, who: j.who, d: j.d, seed: j.seed, w: r.w, t: r.t, how: r.how }) + '\n'); } }).then(() => console.log(`${n} matches in ${((Date.now() - t0) / 3600000).toFixed(2)} h; ${Q.length - n} left${Q.length === n ? ' DONE' : ''}`));
} else {
  const R = read(OUT), L = read(LAD), won = A => [A.filter(r => r.w === r.me).length, A.length], s = A => A.length ? wil(...won(A)) : '-';
  for (const p of ['HN', 'NE']) { const A = R.filter(r => r.tag.startsWith(p)); console.log(`${p === 'HN' ? 'Hard v Normal' : 'Normal v Easy'}: ${s(A)}, ${A.filter(r => r.w === r.me).length}-${A.filter(r => r.w === 1 - r.me).length}-${A.filter(r => r.w !== 0 && r.w !== 1).length}; by map ${MAPS.map(m => `${m} ${s(A.filter(r => r.map === m)).split(' ')[0]}`).join(', ')}; by faction ${Object.keys(ROS).map(f => `${f} ${s(A.filter(r => r.f[0] === f)).split(' ')[0]}`).join(', ')}`); }
  let ok = 0; console.log('\n| personality | Easy | Normal | Hard | in order | Hard v Normal | Normal v Easy |\n|---|---|---|---|---|---|---|');
  const pick = (d, k) => d === 'normal' ? R.filter(r => r.tag.startsWith('L:' + k + ':')) : L.filter(r => r.tag.startsWith(`${k}:${d}:`)), pc = A => { const [w, n] = won(A); return n ? Math.round(100 * w / n) : NaN; };
  for (const [f, w] of all) { const k = `${f}:${w}`, [e, n, h] = ['easy', 'normal', 'hard'].map(d => won(pick(d, k))[0]), o = e < n && n < h; ok += o; console.log(`| ${f} ${w} | ${pc(pick('easy', k))} | ${pc(pick('normal', k))} | ${pc(pick('hard', k))} | ${o ? 'yes' : 'no'} | ${pc(R.filter(r => r.tag.startsWith('HN:' + k + ':')))} | ${pc(R.filter(r => r.tag.startsWith('NE:' + k + ':')))} |`); }
  console.log(`\nIn order: ${ok} of ${all.length}. All, against v3.20's Normal: ${['easy', 'normal', 'hard'].map(d => `${d} ${s(all.flatMap(([f, w]) => pick(d, `${f}:${w}`)))}`).join(', ')}`);
}
