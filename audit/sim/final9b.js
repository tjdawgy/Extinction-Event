// Batch 9b, after the search: the shipped roster (ROSTER9 in the build) measured on all eight maps. Resumable; each part has its own file.
//   node audit/sim/final9b.js hard     every personality against today's Hard (9 opponents × 8 maps = 72; seats alternate), and today's Hard itself on the same matches
//   node audit/sim/final9b.js boomer   each faction's Combined Arms against today's Boomer of the same faction, 64 matches
//   node audit/sim/final9b.js ladder   every personality at Easy, Normal and Hard against today's Normal, 24 matches each
//   node audit/sim/final9b.js rr       the short round-robin: every personality against every one of the other two factions, 2 a map (both seats)
//   [--hours 1.9] [--commit]           audit/logs-p1/search9b/final/<part>.jsonl; tables: audit/sim/report9b.js
const fs = require('fs'), path = require('path'), { runJobs, HARD } = require('./farm'), { commit } = require('./search9b');
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : d; }, FA = ['lastfist', 'bloomhost', 'axiarchs'];
const MAPS = ['frontier', 'dustbasin', 'citadel', 'isles', 'riftcanyon', 'threelane', 'twolane', 'classic'], OLD = ['aggressor', 'turtle', 'economist', 'trickster'], OUT = arg('out', 'audit/logs-p1/search9b/final');
const ROS = require('./fast').loadFast(1).ROSTER9, all = FA.flatMap(f => Object.keys(ROS[f] || {}).map(w => [f, w]));
// a side: { f, who } a new personality, { f, p } today's; d its difficulty
function job(map, a, b, me, seed, tag) { const S = [], o = { map, f: [], p: [], who: [], d: [], seed, tag, me }; S[me] = a; S[1 - me] = b; for (const x of S) { o.f.push(x.f); o.p.push(x.who ? null : x.p); o.who.push(x.who || null); o.d.push(x.d || 'hard'); } return o; }
const PARTS = {
  hard() { const J = []; MAPS.forEach((m, mi) => { for (let q = 0; q < 9; q++) { const foe = { f: FA[q % 3], p: HARD[q / 3 | 0] }, me = (mi + q) % 2, seed = 1400000 + mi * 100 + q; for (const [f, who] of all) J.push(job(m, { f, who }, foe, me, seed, `${f}:${who}:${m}:${q}`)); for (const f of FA) J.push(job(m, { f, p: HARD[(q + mi + (q / 3 | 0)) % 3] }, foe, me, seed, `${f}:today:${m}:${q}`)); } }); return J; },
  boomer() { const J = []; MAPS.forEach((m, mi) => { for (const f of FA) if (ROS[f] && ROS[f].combined) for (let k = 0; k < 4; k++) for (const me of [0, 1]) J.push(job(m, { f, who: 'combined' }, { f, p: 'boomer' }, me, 1450000 + mi * 100 + k, `${f}:combined:${m}:${k}:${me}`)); }); return J; },
  ladder() { const J = []; MAPS.forEach((m, mi) => { for (let q = 0; q < 3; q++) for (const [f, who] of all) for (const d of ['easy', 'normal', 'hard']) J.push(job(m, { f, who, d }, { f: FA[q], p: OLD[(mi + q) % 4], d: 'normal' }, (mi + q) % 2, 1500000 + mi * 100 + q, `${f}:${who}:${d}:${m}:${q}`)); }); return J; },
  rr() { const J = []; MAPS.forEach((m, mi) => { all.forEach(([f, w], i) => all.forEach(([g, v], k) => { if (k <= i || f === g) return; for (const me of [0, 1]) J.push(job(m, { f, who: w }, { f: g, who: v }, me, 1600000 + mi * 1000 + i * 30 + k, `${f}:${w}:${g}:${v}:${m}:${me}`)); })); }); return J; },
};
const slim = r => ({ t: r.t, w: r.w, how: r.how, sides: r.sides.map(({ bBuilt, end, army, hq, ...s }) => s) });
(async () => {
  const part = process.argv[2], file = path.join(OUT, part + '.jsonl'), until = Date.now() + +arg('hours', '1.9') * 3600000, save = process.argv.includes('--commit'); fs.mkdirSync(OUT, { recursive: true });
  const read = () => fs.existsSync(file) ? fs.readFileSync(file, 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l)) : [], done = new Set(read().map(r => r.tag)), J = PARTS[part]().filter(j => !done.has(j.tag)), t0 = Date.now(); let last = t0, n = 0;
  await runJobs(J, { until, onResult: (r, j) => { n++; fs.appendFileSync(file, JSON.stringify({ tag: j.tag, me: j.me, map: j.map, f: j.f, p: j.p, who: j.who, d: j.d, seed: j.seed, ...slim(r) }) + '\n'); if (save && Date.now() - last > 50 * 60000) { last = Date.now(); commit(`Batch 9b ${part}: progress, ${done.size + n} matches`); } } });
  console.log(`${part}: ${n} matches in ${((Date.now() - t0) / 3600000).toFixed(2)} h; ${J.length - n} left${J.length === n ? ' DONE' : ''}`); if (save) commit(`Batch 9b ${part}: ${done.size + n} matches`);
})();
