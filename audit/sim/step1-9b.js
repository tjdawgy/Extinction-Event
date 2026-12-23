// Batch 9b, step 1: Bloomhost's Siege Master (the pilot's #57, ROSTER9.bloomhost.siege) against today's Hard of every faction on all
// eight maps, 24 matches a map, both seats.   node audit/sim/step1-9b.js [--report]     resumable: audit/logs-p1/b9b/step1.jsonl
const fs = require('fs'), { runJobs, HARD } = require('./farm'), { wilson } = require('./seats9a');
const OUT = 'audit/logs-p1/b9b/step1.jsonl', FA = ['lastfist', 'bloomhost', 'axiarchs'], MAPS = ['frontier', 'dustbasin', 'citadel', 'isles', 'riftcanyon', 'threelane', 'twolane', 'classic'];
const read = () => fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l)) : [];
(async () => {
  fs.mkdirSync('audit/logs-p1/b9b', { recursive: true });
  const jobs = [];
  MAPS.forEach((map, mi) => { for (let i = 0; i < 12; i++) for (const me of [0, 1]) { const f = [], p = [], who = [null, null]; f[me] = 'bloomhost'; f[1 - me] = FA[i % 3]; p[me] = 'boomer'; p[1 - me] = HARD[((i / 3 | 0) + mi) % 3]; who[me] = 'siege'; jobs.push({ map, f, p, who, seed: 910000 + mi * 100 + i, me, tag: `${map}:${i}:${me}` }); } });
  if (!process.argv.includes('--report')) { const done = new Set(read().map(r => r.tag)); await runJobs(jobs.filter(j => !done.has(j.tag)), { onResult: (r, j) => fs.appendFileSync(OUT, JSON.stringify({ ...r, tag: j.tag, me: j.me }) + '\n') }); }
  const R = read(), row = (n, a) => { const w = a.filter(r => r.w === r.me).length, d = a.filter(r => r.w === -1).length; console.log(`${n}: ${w}-${a.length - w - d}-${d}, won ${wilson(w, a.length)}`); };
  for (const m of MAPS) row(m, R.filter(r => r.map === m)); row('all', R); for (const f of FA) row('against ' + f, R.filter(r => r.f[1 - r.me] === f)); for (const s of [0, 1]) row(s ? 'east' : 'west', R.filter(r => r.me === s));
})();
