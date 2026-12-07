// Batch 7g (v3.17): the self-play tables for Frontier (108 persona-balanced Hard-vs-Hard matches: selfplay-6c.js --maps frontier,
// --seedBase 600 and 1000) and Dust Basin (54, --maps dustbasin --seedBase 600), every switch on.
//   node audit/sim/b7g-report.js [--fr dir1,dir2] [--dust dir] [--out file]
// Bars (the batch prompt): Frontier: each faction 30-65%; at most 8 draws; median at most 22:00; each start side 40-60% (of decided);
// most matches expanding for every faction; the first expander wins at most 70% (of decided); a unit stuck over 10 s in at most 2
// matches; no faction above 50% of hazard losses by value. Dust Basin: stuck in at most 2 matches; no faction below 30%.
// Win rate = wins / all matches (a draw is not a win). Start side: wins / decided. Intervals: Wilson score, 95%.
const fs = require('fs'), path = require('path');
const A = process.argv.slice(2), arg = (k, d) => { const i = A.indexOf('--' + k); return i >= 0 ? A[i + 1] : d; };
const L = path.join(__dirname, '..', 'logs-p1');
const load = d => fs.existsSync(path.join(d, 'matches.jsonl')) ? fs.readFileSync(path.join(d, 'matches.jsonl'), 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l)) : [];
const FD = arg('fr', [path.join(L, 'selfplay7g-fr600'), path.join(L, 'selfplay7g-fr1000')].join(',')).split(','), DD = arg('dust', path.join(L, 'selfplay7g-dust600'));
const OUTF = arg('out', path.join(L, 'b7g', 'report7g.md'));
const R = FD.flatMap(load).filter(m => m.map === 'frontier'), D = load(DD).filter(m => m.map === 'dustbasin');
const D7f2 = [...load(path.join(L, 'selfplay7f2-dust600')), ...load(path.join(L, 'selfplay7f2-dust1000'))];
const F = ['lastfist', 'bloomhost', 'axiarchs'], FN = { lastfist: 'Last Fist', bloomhost: 'Bloomhost', axiarchs: 'Axiarchs' }, P = ['boomer', 'economist', 'turtle'];
const out = [], say = s => out.push(s);
const table = (head, rows) => { say('| ' + head.join(' | ') + ' |'); say('|' + head.map(() => '---').join('|') + '|'); for (const r of rows) say('| ' + r.join(' | ') + ' |'); say(''); };
const wilson = (k, n) => { if (!n) return [0, 0]; const z = 1.96, p = k / n, d = 1 + z * z / n, c = (p + z * z / (2 * n)) / d, h = z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / d; return [Math.max(0, c - h), Math.min(1, c + h)]; };
const pc = x => Math.round(100 * x);
const ci = (k, n) => { if (!n) return '-'; const [a, b] = wilson(k, n); return `${pc(k / n)}% (${pc(a)}-${pc(b)})`; };
const winF = m => m.winner == null || m.winner < 0 ? null : m.f[m.winner];
const isDraw = m => !winF(m);
const mmss = t => { if (t == null || !isFinite(t)) return '-'; t = Math.round(t); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };
const med = a => { if (!a.length) return null; const s = [...a].sort((x, y) => x - y); return s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2; };
const rec = (ms, f) => { const mine = ms.filter(m => m.f.includes(f)), w = mine.filter(m => winF(m) === f).length, d = mine.filter(m => !winF(m)).length; return { n: mine.length, w, d, l: mine.length - w - d }; };
const recP = (ms, p) => { let w = 0, l = 0, d = 0; for (const m of ms) m.sides.forEach((s, i) => { if (s.persona !== p) return; if (isDraw(m)) d++; else if (m.winner === i) w++; else l++; }); return { w, l, d, n: w + l + d }; };
const perF = (ms, get) => { const o = Object.fromEntries(F.map(f => [f, 0])); for (const m of ms) m.f.forEach((f, s) => { o[f] += get(m, s) || 0; }); return o; };
const loss = ms => perF(ms, (m, s) => { const L7 = m.sides[s].loss7; return L7 ? L7.v : 0; });
const sum = o => F.reduce((a, f) => a + o[f], 0);
const side = ms => { const d = ms.filter(m => !isDraw(m)), w0 = d.filter(m => m.winner === 0).length; return { d: d.length, w0, w1: d.length - w0 }; };
const errs = ms => ms.filter(m => m.err).length;
const stuckM = ms => ms.filter(m => (m.stk7 || []).length);
const firstExp = m => { const f = m.ex7s && m.ex7s.first; if (!f || (f[0] == null && f[1] == null)) return null; return f[1] == null || (f[0] != null && f[0] <= f[1]) ? 0 : 1; };

say('# Batch 7g self-play: Frontier and Dust Basin (every switch on)'); say('');
const all = [...R, ...D];
say(`Frontier ${R.length} matches (${errs(R)} errors), Dust Basin ${D.length} (${errs(D)} errors); version ${[...new Set(all.map(m => m.ver))].join(', ')}; b7g ${all.every(m => m.rw && m.rw.b7g) ? 'on in every match' : 'NOT on in every match'}, switches off: ${JSON.stringify([...new Set(all.flatMap(m => Object.keys(m.rw || {}).filter(k => !m.rw[k])))])}.`); say('');

// 1. bars
const bars = [], ok = c => c ? 'met' : 'MISSED';
for (const f of F) { const r = rec(R, f), w = pc(r.w / r.n); bars.push([`Frontier: ${FN[f]} 30-65%`, `${w}%`, ok(w >= 30 && w <= 65)]); }
const dr = R.filter(isDraw).length; bars.push([`Frontier: at most 8 draws in ${R.length}`, String(dr), ok(dr <= 8)]);
const mR = med(R.map(m => m.t)); bars.push(['Frontier: median length at most 22:00', mmss(mR), ok(mR <= 1320)]);
const sR = side(R); for (const [k, w] of [[0, sR.w0], [1, sR.w1]]) { const p = pc(w / sR.d); bars.push([`Frontier: ${k ? 'east' : 'west'} start 40-60% (of decided)`, `${p}%`, ok(p >= 40 && p <= 60)]); }
for (const f of F) { const mine = R.filter(m => m.f.includes(f)), ex = mine.filter(m => m.ex7s && m.ex7s.built[m.f.indexOf(f)] > 0).length; bars.push([`Frontier: ${FN[f]} expands in most matches`, `${ex} of ${mine.length}`, ok(ex > mine.length / 2)]); }
const fe = R.filter(m => !isDraw(m) && firstExp(m) !== null), feW = fe.filter(m => firstExp(m) === m.winner).length;
bars.push(['Frontier: the first expander wins at most 70% (of decided)', `${fe.length ? pc(feW / fe.length) : '-'}% (${feW} of ${fe.length})`, ok(fe.length && feW / fe.length <= 0.7)]);
const skR = stuckM(R); bars.push(['Frontier: a unit stuck over 10 s in at most 2 matches', `${skR.length} matches`, ok(skR.length <= 2)]);
const lR = loss(R), lRT = sum(lR);
for (const f of F) { const sh = lRT ? pc(lR[f] / lRT) : 0; bars.push([`Frontier: ${FN[f]} at most 50% of hazard losses (value)`, `${sh}%`, ok(sh <= 50)]); }
const skD = stuckM(D); bars.push(['Dust Basin: a unit stuck over 10 s in at most 2 matches', `${skD.length} matches`, ok(skD.length <= 2)]);
for (const f of F) { const r = rec(D, f), w = pc(r.w / r.n); bars.push([`Dust Basin: ${FN[f]} at least 30%`, `${w}%`, ok(w >= 30)]); }
say('## 1. The bars'); say(''); table(['bar', 'result', ''], bars);

// 2. win rates
const wins = (ms, lbl) => {
  say(`### ${lbl}`); say('');
  table(['faction', 'W-L-D', 'win rate'], F.map(f => { const r = rec(ms, f); return [FN[f], `${r.w}-${r.l}-${r.d}`, ci(r.w, r.n)]; }));
  table(['matchup (first named)', 'W-L-D', 'win rate'], [['lastfist', 'bloomhost'], ['lastfist', 'axiarchs'], ['bloomhost', 'axiarchs']].map(([a, b]) => { const s = ms.filter(m => m.f.includes(a) && m.f.includes(b)), r = rec(s, a); return [`${FN[a]} vs ${FN[b]}`, `${r.w}-${r.l}-${r.d}`, ci(r.w, r.n)]; }));
  table(['personality', 'W-L-D', 'win rate'], P.map(p => { const r = recP(ms, p); return [p, `${r.w}-${r.l}-${r.d}`, ci(r.w, r.n)]; }));
};
say('## 2. Win rates (95% Wilson intervals)'); say('');
wins(R, `Frontier (${R.length})`); wins(D, `Dust Basin (${D.length})`);
{ const a = rec(D, 'bloomhost'), b = rec(D7f2, 'bloomhost'), a1 = rec(D.filter(m => m.f.includes('axiarchs') && m.f.includes('bloomhost')), 'bloomhost');
  say(`Bloomhost on Dust Basin: ${ci(a.w, a.n)} here; 7f2 (v3.16, ${D7f2.length} matches): ${ci(b.w, b.n)}. Against the Axiarchs here: ${ci(a1.w, a1.n)}.`); say(''); }

// 3. start side
say('## 3. Win rate by start side (of decided matches; flagged above 60% or below 40%)'); say('');
const sr = (lbl, ms) => { const s = side(ms), a = pc(s.w0 / s.d); return [lbl, String(s.d), `${s.w0} (${ci(s.w0, s.d)})`, `${s.w1} (${ci(s.w1, s.d)})`, a > 60 || a < 40 ? 'FLAG' : 'ok']; };
table(['map', 'decided', 'west wins', 'east wins', ''], [sr('Frontier', R), sr('Dust Basin', D)]);

// 4. lengths, draws, stages
say('## 4. Length, draws and stages reached'); say('');
const row = (lbl, ms) => { const ts = ms.map(m => m.t), at = k => `${ms.filter(m => m.x7b && m.x7b.reach >= k).length}`; return [lbl, String(ms.length), mmss(med(ts)), mmss(Math.max(...ts)), String(ms.filter(isDraw).length), at(1), at(2), at(3), at(4), String(ms.filter(m => m.t >= 1799).length)]; };
table(['map', 'matches', 'median', 'longest', 'draws', 'Warning', 'Stage 1', 'Stage 2', 'Stage 3', '30:00'], [row('Frontier', R), row('Dust Basin', D)]);
for (const [lbl, ms] of [['Frontier', R], ['Dust Basin', D]]) { say(`How matches ended (${lbl}): ${JSON.stringify(ms.reduce((o, m) => { const k = isDraw(m) ? 'draw' : (m.how || m.by || '?'); o[k] = (o[k] || 0) + 1; return o; }, {}))}.`); say(''); }

// 5. expansions
say('## 5. Frontier: expansions'); say('');
const exRow = f => { let n = 0, any = 0, built = 0, lost = 0, reb = 0, safe = 0, cont = 0; const fs_ = [];
  for (const m of R) m.f.forEach((g, s) => { if (g !== f || !m.ex7s) return; n++; const X = m.ex7s; if (X.built[s]) any++; built += X.built[s]; lost += X.lost[s]; reb += X.rebuilt[s]; safe += X.safe[s]; cont += X.cont[s]; if (X.first[s] != null) fs_.push(X.first[s]); });
  return [FN[f], String(n), `${any} (${n ? pc(any / n) : 0}%)`, (built / n).toFixed(1), (safe / n).toFixed(1), (cont / n).toFixed(1), (lost / n).toFixed(1), (reb / n).toFixed(1), mmss(med(fs_))]; };
table(['faction', 'sides', 'expanded', 'built a match', 'safe', 'contested', 'lost', 'rebuilt', 'first (median)'], F.map(exRow));
const exP = p => { let n = 0, any = 0, built = 0, cont = 0; const fs_ = []; for (const m of R) m.sides.forEach((s, i) => { if (s.persona !== p || !m.ex7s) return; n++; const X = m.ex7s; if (X.built[i]) any++; built += X.built[i]; cont += X.cont[i]; if (X.first[i] != null) fs_.push(X.first[i]); }); return [p, String(n), `${any}`, (built / n).toFixed(1), (cont / n).toFixed(1), mmss(med(fs_))]; };
table(['personality', 'sides', 'expanded', 'built a match', 'contested', 'first (median)'], P.map(exP));
say(`First expander wins ${feW} of ${fe.length} decided matches (${ci(feW, fe.length)}).`); say('');

// 6. hazard losses
say('## 6. Hazard losses by faction (value of units lost to the flood / the meteor storm)'); say('');
const lD = loss(D), lDT = sum(lD);
table(['faction', 'Frontier (flood)', 'share', 'Dust Basin (meteors)', 'share'], F.map(f => [FN[f], String(Math.round(lR[f])), lRT ? `${pc(lR[f] / lRT)}%` : '-', String(Math.round(lD[f])), lDT ? `${pc(lD[f] / lDT)}%` : '-']));

// 7. stuck units and traffic
say('## 7. Stuck units, the crowd rules, the positional AI'); say('');
for (const [lbl, ms, sk] of [['Frontier', R, skR], ['Dust Basin', D, skD]]) {
  const st = ms.flatMap(m => (m.stk7 || []).map(x => ({ ...x, seed: m.seed, f: m.f })));
  say(`${lbl}: a ground unit stuck over 10 s on a move order in ${sk.length} of ${ms.length} matches (${st.length} units, longest ${st.length ? Math.max(...st.map(x => x.s)) + ' s' : '-'}).`); say('');
  if (st.length) table(['seed', 'faction', 'type', 'at', 's', 'at time'], st.sort((a, b) => b.s - a.s).slice(0, 12).map(x => [String(x.seed), FN[x.f[x.side]] || '?', x.type, `${x.u}, ${x.v}`, String(x.s), mmss(x.t)]));
  const q = ms.filter(m => m.st7g).map(m => m.st7g), qs = k => q.reduce((a, x) => a + (x[k] || 0), 0);
  if (q.length) { say(`${lbl} crowd rules per match (mean): joined a fight ${(qs('join') / q.length).toFixed(1)}, stepped aside ${(qs('spread') / q.length).toFixed(1)}, gathered outside an opening ${(qs('stage') / q.length).toFixed(1)}, file steps ${Math.round(qs('file') / q.length)} unit-ticks.`); say(''); }
}
{ const st = D7f2.filter(m => (m.stk7 || []).length).length; say(`Dust Basin at 7f2 (v3.16): stuck in ${st} of ${D7f2.length} matches.`); say(''); }
const K = { fl: 'flanks', rd: 'raids', bk: 'pull-backs', at: 'attacks', df: 'defences', en: 'engages', ct: 'contests' };
const per = (ms, p) => { const o = {}; let n = 0; for (const m of ms) m.sides.forEach(s => { if (s.persona !== p || !s.f7) return; n++; for (const k in K) o[k] = (o[k] || 0) + (s.f7[k] || 0); }); return [o, n]; };
say('The positional AI on Frontier, per side per match (mean):'); say('');
table(['personality', 'sides', ...Object.values(K)], P.map(p => { const [o, n] = per(R, p); return [p, String(n), ...Object.keys(K).map(k => n ? (o[k] / n).toFixed(1) : '-')]; }));

fs.mkdirSync(path.dirname(OUTF), { recursive: true }); fs.writeFileSync(OUTF, out.join('\n'));
console.log(out.join('\n'));
