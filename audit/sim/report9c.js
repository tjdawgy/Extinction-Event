// Batch 9c: the tables from diag9c.js's files.   node audit/sim/report9c.js DIR [--units]
//   win rates (draws are not wins but are counted apart; [95% Wilson]), by faction, map, pairing, personality; draws a map; signature buildings;
//   the rushes; with --units each unit's value for cost against each enemy faction (from the counters)
const fs = require('fs'), path = require('path'), DIR = process.argv[2] || 'audit/logs-p1/b9c/base', has = n => process.argv.includes('--' + n);
const FA = ['lastfist', 'bloomhost', 'axiarchs'], NM = { lastfist: 'Last Fist', bloomhost: 'Bloomhost', axiarchs: 'Axiarchs' }, MAPS = ['classic', 'twolane', 'threelane', 'riftcanyon', 'isles', 'citadel', 'dustbasin', 'frontier'];
const read = p => { const f = path.join(DIR, p + '.jsonl'); return fs.existsSync(f) ? fs.readFileSync(f, 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l)) : []; };
const wil = (w, n) => { if (!n) return '-'; const z = 1.96, p = w / n, d = 1 + z * z / n, c = p + z * z / (2 * n), h = z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)); return `${(100 * p).toFixed(0)}% (${(100 * (c - h) / d).toFixed(0)}-${(100 * (c + h) / d).toFixed(0)}, ${w}/${n})`; };
const rate = (R, ok) => { let w = 0, n = 0; for (const r of R) for (const s of [0, 1]) if (ok(r, s)) { if (r.w < 0) { w += 0.5; } else if (r.w === s) w++; n++; } return wil(w, n); }; // a draw counts half: the three factions then average 50%
const S = require('./fast').loadFast(1, { exports: ['rwD'] });
const R = read('rr');
if (R.length) {
  console.log(`\n### Round-robin, ${R.length} matches (a draw counts half)\n\n| | Overall | v Last Fist | v Bloomhost | v Axiarchs | ${MAPS.join(' | ')} |\n|${'---|'.repeat(13)}`);
  for (const f of FA) console.log(`| ${NM[f]} | ${rate(R, (r, s) => r.f[s] === f)} | ${FA.map(o => o === f ? '' : rate(R, (r, s) => r.f[s] === f && r.f[1 - s] === o)).join(' | ')} | ${MAPS.map(m => rate(R, (r, s) => r.map === m && r.f[s] === f).replace(/ \(.*/, '')).join(' | ')} |`);
  console.log(`| Draws | ${wil(R.filter(r => r.w < 0).length, R.length)} | | | | ${MAPS.map(m => { const q = R.filter(r => r.map === m); return q.length ? Math.round(100 * q.filter(r => r.w < 0).length / q.length) + '%' : ''; }).join(' | ')} |`);
  console.log(`| Left start | ${rate(R, (r, s) => s === 0)} | | | | ${MAPS.map(m => rate(R, (r, s) => r.map === m && s === 0).replace(/ \(.*/, '')).join(' | ')} |`);
  console.log('\nPersonalities: ' + FA.map(f => NM[f] + ' ' + [...new Set(R.flatMap(r => r.who.filter((w, s) => r.f[s] === f)))].sort().map(w => `${w} ${rate(R, (r, s) => r.f[s] === f && r.who[s] === w).replace(/,.*/, ')')}`).join(', ')).join('; '));
  for (const [n, a, b] of [['before 8:00', 0, 480], ['8:00 to 12:00', 480, 720], ['after 12:00', 720, 9e9]]) console.log(`\nMatches ending ${n}: ` + FA.map(f => `${NM[f]} ${rate(R, (r, s) => r.f[s] === f && r.t >= a && r.t < b)}`).join(', ')); // batch 9e
  const ts = R.map(r => r.t).sort((a, b) => a - b), mm = t => `${Math.floor(t / 60)}:${String(Math.round(t % 60)).padStart(2, '0')}`; console.log(`\nLength: median ${mm(ts[ts.length >> 1])}, a tenth under ${mm(ts[ts.length / 10 | 0])}`);
}
const K = R.filter(r => r.a9), SIG = { lastfist: ['Salvage Yard', 'Fortification Depot'], bloomhost: ['Brood Mound', 'Rootheart'], axiarchs: ['Phase Beacon', 'Echo Reliquary'] };
if (K.length) {
  console.log('\n### Signature buildings\n\n| | Built in | median time | reached T2 / T3 | won with it | won without any |\n|---|---|---|---|---|---|');
  for (const f of FA) { const Sd = K.flatMap(r => [0, 1].filter(s => r.f[s] === f).map(s => ({ r, s, a: r.a9[s] }))), nw = q => q.reduce((x, y) => x + (y.r.w < 0 ? 0.5 : y.r.w === y.s ? 1 : 0), 0);
    const no = Sd.filter(x => !x.a.sig.length); console.log(`| ${NM[f]}, either | ${wil(Sd.length - no.length, Sd.length)} | | | ${wil(nw(Sd.filter(x => x.a.sig.length)), Sd.length - no.length)} | ${wil(nw(no), no.length)} |`);
    for (const k of ['sigA', 'sigB']) { const q = Sd.filter(x => x.a.sig.some(y => y[1] === k)), t = q.map(x => x.a.sig.find(y => y[1] === k)[0]).sort((a, b) => a - b), up = n => q.filter(x => x.a.tech.some(y => y[1] === k && y[2] === n)).length; console.log(`| ${SIG[f][+(k === 'sigB')]} | ${wil(q.length, Sd.length)} | ${t.length ? Math.round(t[t.length >> 1]) + ' s' : ''} | ${up(2)} / ${up(3)} | ${wil(nw(q), q.length)} | |`); } }
}
const N = read('none'), by = Object.fromEntries(R.map(r => [r.tag, r]));
if (N.length) { console.log('\n### The same matches without a signature building\n'); for (const f of FA) { const q = N.filter(r => r.tag.startsWith('none:' + f)).map(r => [r, by[r.tag.split('|')[1]]]).filter(x => x[1] && x[1].a9[x[1].f.indexOf(f)].sig.length), v = r => r.w < 0 ? 0.5 : r.f[r.w] === f ? 1 : 0; for (const k of ['sigA', 'sigB']) { const z = q.filter(x => x[1].a9[x[1].f.indexOf(f)].sig[0][1] === k); console.log(`- ${SIG[f][+(k === 'sigB')]}: with ${wil(z.reduce((a, x) => a + v(x[1]), 0), z.length)}, without ${wil(z.reduce((a, x) => a + v(x[0]), 0), z.length)}`); } } }
const U = read('rush');
if (U.length) {
  console.log(`\n### The scripted rushes, ${U.length} matches (a draw or an unfinished match is not a win)\n`); const won = q => wil(q.filter(r => r.w === r.me).length, q.length);
  console.log(`| Rush | v greedy openers | v defensive | ${MAPS.join(' | ')} |\n|${'---|'.repeat(11)}`);
  for (const f of [...FA, null]) { const q = U.filter(r => !f || r.f[r.me] === f); console.log(`| ${f ? NM[f] : 'All'} | ${won(q.filter(r => r.kind === 'greedy'))} | ${won(q.filter(r => r.kind === 'fort'))} | ${MAPS.map(m => won(q.filter(r => r.map === m && r.kind === 'greedy')).replace(/ \(.*/, '')).join(' | ')} |`); }
  const P = {}; for (const r of U) { const k = NM[r.f[1 - r.me]] + ' ' + r.who[1 - r.me]; (P[k] = P[k] || []).push(r); } console.log('\nRushes won against: ' + Object.keys(P).sort().map(k => `${k} ${won(P[k])}`).join('; '));
}
if (K.length && has('units')) {
  console.log('\n### Units: per 100 of price spent on it (credits + energy), damage dealt / enemy value destroyed / damage absorbed; the share that died and the seconds one lived\n'); S.reseed(1); const g0 = S.newGame('hard', { seed: 1, autoPlayer: true, autoDiff: 'hard', factions: ['lastfist', 'axiarchs'] });
  const price = {}; for (const t in S.UDEF) { const d = S.rwD(g0, t); price[t] = d && d.cost ? d.cost.c + d.cost.e : 0; }
  const agg = {}; for (const r of K) for (const s of [0, 1]) { const f = r.f[s], o = r.f[1 - s], a = r.a9[s]; for (const [t, n] of Object.entries(r.sides[s].built)) { const q = agg[f + ':' + t] = agg[f + ':' + t] || { f, t, n: 0, dead: 0, life: 0, sides: 0, o: {} }; q.n += n; q.dead += a.dead[t] || 0; q.life += a.life[t] || 0; q.sides++; const z = q.o[o] = q.o[o] || { v: 0, d: 0, k: 0, b: 0, tk: 0 }; z.v += n * price[t]; z.d += a.dmg[t] || 0; z.b += a.dmgB[t] || 0; z.k += a.kval[t] || 0; z.tk += a.tak[t] || 0; } }
  console.log(`| Unit | built (sides) | spent share | all: dmg / killed / absorbed | ${FA.map(f => 'v ' + NM[f]).join(' | ')} | building dmg | died | lived |\n|${'---|'.repeat(10)}`);
  for (const f of FA) { const Q = Object.values(agg).filter(q => q.f === f), tot = Q.reduce((a, q) => a + Object.values(q.o).reduce((x, z) => x + z.v, 0), 0), sum = q => Object.values(q.o).reduce((x, z) => ({ v: x.v + z.v, d: x.d + z.d, k: x.k + z.k, b: x.b + z.b, tk: x.tk + z.tk }), { v: 0, d: 0, k: 0, b: 0, tk: 0 }), c = z => z && z.v ? `${Math.round(100 * z.d / z.v)} / ${Math.round(100 * z.k / z.v)} / ${Math.round(100 * z.tk / z.v)}` : '';
    const T = Q.reduce((a, q) => { const z = sum(q); for (const k in z) a[k] += z[k]; return a; }, { v: 0, d: 0, k: 0, b: 0, tk: 0 }); console.log(`| **${NM[f]}, all** | | | ${c(T)} | | | | ${Math.round(100 * T.b / T.v)} | | |`);
    for (const q of Q.sort((a, b) => sum(b).k / (sum(b).v || 1) - sum(a).k / (sum(a).v || 1))) { const z = sum(q); if (!z.v) continue; console.log(`| ${S.UDEF[q.t].name} | ${q.n} (${q.sides}) | ${(100 * z.v / tot).toFixed(1)}% | ${c(z)} | ${FA.map(o => c(q.o[o])).join(' | ')} | ${Math.round(100 * z.b / z.v)} | ${Math.round(100 * q.dead / q.n)}% | ${Math.round(q.life / q.n)} s |`); } }
}
