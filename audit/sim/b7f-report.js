// v3.14 (batch 7f1): the Dust Basin smoke run's summary (audit/logs-p1/b7f/smoke.jsonl from audit/sim/b7f-smoke.js)
const L = require('fs').readFileSync(process.argv[2] || 'audit/logs-p1/b7f/smoke.jsonl', 'utf8').trim().split('\n').map(JSON.parse);
const mm = s => Math.floor(s / 60) + ':' + String(Math.round(s % 60)).padStart(2, '0'), med = a => { const s = a.slice().sort((x, y) => x - y), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
const ok = L.filter(x => !x.err), st = ok.flatMap(x => x.stuck.map(s => ({ ...s, i: x.i })));
console.log(`matches ${L.length}, errors ${L.length - ok.length}`);
console.log('endings', JSON.stringify(ok.reduce((a, x) => (a[x.why] = (a[x.why] || 0) + 1, a), {})), `start side wins ${ok.filter(x => x.winner === 0).length} / ${ok.filter(x => x.winner === 1).length}`);
console.log(`median length ${mm(med(ok.map(x => x.t)))} (shortest ${mm(Math.min(...ok.map(x => x.t)))}, longest ${mm(Math.max(...ok.map(x => x.t)))}); first unit hurt median ${mm(med(ok.map(x => x.fight)))}, latest ${mm(Math.max(...ok.map(x => x.fight)))}; never fought ${ok.filter(x => x.fight == null).length}`);
console.log(`stuck over 10 s: ${st.length} units in ${ok.filter(x => x.stuck.length).length} matches; longest ${st.length ? Math.max(...st.map(s => s.s)) : 0} s`, JSON.stringify(st.map(s => [s.i, s.type, s.u, s.v, s.s])));
const F = {}; for (const x of ok) for (const [k, w] of [[x.f0, x.winner === 0], [x.f1, x.winner === 1]]) { F[k] = F[k] || [0, 0]; F[k][0] += w; F[k][1]++; }
console.log('wins by faction (no bar)', JSON.stringify(F));
const s7 = ok.reduce((a, x) => ({ a: a.a + x.st7.a, hit: a.hit + x.st7.hit, def: a.def + x.st7.def }), { a: 0, hit: 0, def: 0 });
console.log(`paths: ${s7.a} searches, ${s7.hit} shared (${Math.round(100 * s7.hit / (s7.a + s7.hit))}% of requests), ${s7.def} deferred`);
for (const x of L) console.log(x.i, x.f0, 'v', x.f1, 'seed', x.seed, x.err ? 'ERROR ' + x.err : `${x.why} ${x.winner} ${mm(x.t)} stuck ${x.stuck.length}`);
