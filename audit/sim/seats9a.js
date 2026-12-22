// Batch 9a, steps 1 and 6: the same seeds with the seats swapped. For each seed one faction plays the west and then the east side with
// everything else the same (opponent, both personalities, the dice); reports its wins by side, and the units stuck over 10 s.
//   node audit/sim/seats9a.js --map frontier --fac axiarchs --seeds 700-735 --out FILE.jsonl [--rw '{"b9a":false}'] [--report]     (--fac all: the three pairings in turn)
// Each result is saved as it lands; the same command goes on where it stopped. --report: only the tables of FILE.
const fs = require('fs'), path = require('path');
const { runJobs, HARD } = require('./farm');
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : d; }, FA = ['lastfist', 'bloomhost', 'axiarchs'];
const wilson = (k, n) => { if (!n) return '–'; const z = 1.96, p = k / n, d = 1 + z * z / n, c = (p + z * z / (2 * n)) / d, h = z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / d; return `${Math.round(p * 100)}% (${Math.round((c - h) * 100)}-${Math.round((c + h) * 100)})`; };
module.exports = { wilson };
function report(L, fac) {
  const rows = { west: [0, 0, 0], east: [0, 0, 0] }; let stuck = 0, units = 0; const spots = {};
  for (const r of L) {
    for (const s of [0, 1]) if (r.f[s] === fac) rows[s ? 'east' : 'west'][r.w === -1 ? 2 : r.w === s ? 0 : 1]++;
    if (r.stuck && r.stuck.length) { stuck++; units += r.stuck.length; for (const x of r.stuck) { const k = `${Math.round(x.u / 40) * 40},${Math.round(x.v / 40) * 40}`; spots[k] = (spots[k] || 0) + 1; } }
  }
  for (const k in rows) { const [w, l, d] = rows[k]; console.log(`${fac} ${k}: ${w} won, ${l} lost, ${d} drawn: ${wilson(w, w + l)} of the decided`); }
  const W = L.filter(r => r.w === 0).length, E = L.filter(r => r.w === 1).length; console.log(`all: west ${W}, east ${E}, draws ${L.length - W - E} of ${L.length}; west ${wilson(W, W + E)}`);
  for (const f of FA) { let w = 0, n = 0; for (const r of L) for (const s of [0, 1]) if (r.f[s] === f && r.w >= 0) { n++; if (r.w === s) w++; } if (n) console.log(`  ${f} ${wilson(w, n)} of ${n} decided`); }
  console.log(`stuck over 10 s: ${units} units in ${stuck} of ${L.length} matches; ` + Object.entries(spots).sort((a, b) => b[1] - a[1]).slice(0, 8).map(x => x.join(' ×')).join('; '));
}
if (require.main === module) (async () => {
  const out = arg('out'), map = arg('map', 'frontier'), fac = arg('fac', 'axiarchs'), [a, b] = arg('seeds', '700-735').split('-').map(Number), rw = JSON.parse(arg('rw', '{}'));
  const read = () => fs.existsSync(out) ? fs.readFileSync(out, 'utf8').trim().split('\n').filter(Boolean).map(l => JSON.parse(l)) : [];
  if (!process.argv.includes('--report')) {
    fs.mkdirSync(path.dirname(out), { recursive: true });
    const jobs = [];
    for (let i = 0; a + i <= b; i++) { const A = fac === 'all' ? FA[i % 3] : fac, o = fac === 'all' ? FA[(i + 1) % 3] : FA.filter(f => f !== fac)[i % 2], p = HARD[(i / (fac === 'all' ? 3 : 2) | 0) % 3], q = HARD[(i / (fac === 'all' ? 9 : 6) | 0) % 3]; jobs.push({ map, f: [A, o], p: [p, q], seed: a + i, rw, stuck: 1, tag: 'w' + (a + i) }, { map, f: [o, A], p: [q, p], seed: a + i, rw, stuck: 1, tag: 'e' + (a + i) }); }
    const done = new Set(read().map(r => r.tag)), todo = jobs.filter(j => !done.has(j.tag));
    await runJobs(todo, { onResult: (r, j) => fs.appendFileSync(out, JSON.stringify({ ...r, tag: j.tag }) + '\n') });
  }
  for (const x of fac === 'all' ? FA : [fac]) report(read(), x);
})();
