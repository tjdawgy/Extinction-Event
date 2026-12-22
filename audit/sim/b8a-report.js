// Batch 8a (v3.19; b7h-report.js with 8a's bars, start sides per faction, sieges and the Turtle, against 7h's logs): the self-play tables for Frontier (108 persona-balanced Hard-vs-Hard matches: selfplay-6c.js --maps frontier,
// --seedBase 600 and 1000) and Dust Basin (54, --maps dustbasin --seedBase 600), every switch on. Report only, no tuning.
//   node audit/sim/b8a-report.js [--fr dir1,dir2] [--dust dir] [--out file]
// Bars (the batch prompt): Frontier: each faction 30-65%; at most 8 draws in 108; median at most 22:00; each start side 40-60% (of
// decided); each personality 35-65%; Ferals cleared in most matches; the first pack clearer wins at most 70% (of decided); a unit
// stuck over 10 s in at most 2 matches; no faction above 50% of hazard losses by value. Dust Basin: stuck in at most 2 matches;
// each faction 30-65%; the crater Cache's pack cleared in most matches.
// Win rate = wins / all matches (a draw is not a win). Start side: wins / decided. Intervals: Wilson score, 95%.
const fs = require('fs'), path = require('path');
const A = process.argv.slice(2), arg = (k, d) => { const i = A.indexOf('--' + k); return i >= 0 ? A[i + 1] : d; };
const L = path.join(__dirname, '..', 'logs-p1');
const load = d => fs.existsSync(path.join(d, 'matches.jsonl')) ? fs.readFileSync(path.join(d, 'matches.jsonl'), 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l)) : [];
const FD = arg('fr', [path.join(L, 'selfplay8a-fr600'), path.join(L, 'selfplay8a-fr1000')].join(',')).split(','), DD = arg('dust', path.join(L, 'selfplay8a-dust600'));
const OUTF = arg('out', path.join(L, 'b8a', 'report8a.md'));
const R = FD.flatMap(load).filter(m => m.map === 'frontier'), D = load(DD).filter(m => m.map === 'dustbasin');
const R7h = [...load(path.join(L, 'selfplay7h-fr600')), ...load(path.join(L, 'selfplay7h-fr1000'))].filter(m => m.map === 'frontier');
const D7h = load(path.join(L, 'selfplay7h-dust600')).filter(m => m.map === 'dustbasin');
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
const packs = m => (m.x7h && m.x7h.pk) || [];
const firstClr = m => { let b = null; for (const P of packs(m)) if (P.clr && (P.clr.by === 0 || P.clr.by === 1) && (!b || P.clr.t < b.t)) b = P.clr; return b ? b.by : null; };
const hqLate = ms => ms.filter(m => !isDraw(m) && m.t >= 1500 && /hq/i.test(m.how || m.by || '')).length;

say('# Batch 8a self-play: Frontier and Dust Basin (every switch on)'); say('');
const all = [...R, ...D];
say(`Frontier ${R.length} matches (${errs(R)} errors), Dust Basin ${D.length} (${errs(D)} errors); version ${[...new Set(all.map(m => m.ver))].join(', ')}; b8a ${all.every(m => m.rw && m.rw.b8a) ? 'on in every match' : 'NOT on in every match'}, switches off: ${JSON.stringify([...new Set(all.flatMap(m => Object.keys(m.rw || {}).filter(k => !m.rw[k])))])}.`); say('');

// 1. bars
const bars = [], ok = c => c ? 'met' : 'MISSED';
for (const f of F) { const r = rec(R, f), w = pc(r.w / r.n); bars.push([`Frontier: ${FN[f]} 30-65%`, `${w}%`, ok(w >= 30 && w <= 65)]); }
const dr = R.filter(isDraw).length; bars.push([`Frontier: at most 8 draws in ${R.length}`, String(dr), ok(dr <= 8)]);
const mR = med(R.map(m => m.t)); bars.push(['Frontier: median length at most 22:00', mmss(mR), ok(mR <= 1320)]);
const sR = side(R); for (const [k, w] of [[0, sR.w0], [1, sR.w1]]) { const p = pc(w / sR.d); bars.push([`Frontier: ${k ? 'east' : 'west'} start 40-60% (of decided)`, `${p}%`, ok(p >= 40 && p <= 60)]); }
for (const p of P) { const r = recP(R, p), w = pc(r.w / r.n); bars.push([`Frontier: ${p} 35-65%`, `${w}%`, ok(w >= 35 && w <= 65)]); }
const clrAny = R.filter(m => packs(m).some(P => P.clr)).length;
const fc = R.filter(m => !isDraw(m) && firstClr(m) !== null), fcW = fc.filter(m => firstClr(m) === m.winner).length;
const skR = stuckM(R); bars.push(['Frontier: a unit stuck over 10 s in at most 2 matches', `${skR.length} matches`, ok(skR.length <= 2)]);
const lR = loss(R), lRT = sum(lR);
const skD = stuckM(D); bars.push(['Dust Basin: a unit stuck over 10 s in at most 2 matches', `${skD.length} matches`, ok(skD.length <= 2)]);
for (const f of F) { const r = rec(D, f), w = pc(r.w / r.n); bars.push([`Dust Basin: ${FN[f]} 30-65%`, `${w}%`, ok(w >= 30 && w <= 65)]); }
const clrD = D.filter(m => packs(m).some(P => P.clr)).length;
say('## 1. The bars'); say(''); table(['bar', 'result', ''], bars);

// 2. win rates
const wins = (ms, lbl) => {
  say(`### ${lbl}`); say('');
  table(['faction', 'W-L-D', 'win rate'], F.map(f => { const r = rec(ms, f); return [FN[f], `${r.w}-${r.l}-${r.d}`, ci(r.w, r.n)]; }));
  table(['matchup (first named)', 'W-L-D', 'win rate'], [['lastfist', 'bloomhost'], ['lastfist', 'axiarchs'], ['bloomhost', 'axiarchs']].map(([a, b]) => { const s = ms.filter(m => m.f.includes(a) && m.f.includes(b)), r = rec(s, a); return [`${FN[a]} vs ${FN[b]}`, `${r.w}-${r.l}-${r.d}`, ci(r.w, r.n)]; }));
  table(['personality', 'W-L-D', 'win rate'], P.map(p => { const r = recP(ms, p); return [p, `${r.w}-${r.l}-${r.d}`, ci(r.w, r.n)]; }));
  table(['start side, by faction', 'west W-L-D', 'west', 'east W-L-D', 'east'], F.map(f => [FN[f], ...[0, 1].flatMap(k => { const q = ms.filter(m => m.f[k] === f), w = q.filter(m => m.winner === k).length, d = q.filter(isDraw).length; return [`${w}-${q.length - w - d}-${d}`, ci(w, q.length)]; })]));
  const s = side(ms); table(['start side', 'wins (of decided)', 'win rate'], [['west', String(s.w0), ci(s.w0, s.d)], ['east', String(s.w1), ci(s.w1, s.d)]]);
};
say('## 2. Win rates (95% Wilson intervals)'); say('');
wins(R, `Frontier (${R.length})`); wins(D, `Dust Basin (${D.length})`);

// 3. lengths, draws, endings
say('## 3. Length, draws, endings'); say('');
const row = (lbl, ms) => { const ts = ms.map(m => m.t); return [lbl, String(ms.length), mmss(med(ts)), mmss(Math.max(...ts)), String(ms.filter(isDraw).length), String(hqLate(ms))]; };
table(['map', 'matches', 'median', 'longest', 'draws', 'HQ kills from 25:00'], [row('Frontier', R), row('Frontier at 7h (v3.18)', R7h), row('Dust Basin', D), row('Dust Basin at 7h (v3.18)', D7h)]);
for (const [lbl, ms] of [['Frontier', R], ['Dust Basin', D]]) { say(`How matches ended (${lbl}): ${JSON.stringify(ms.reduce((o, m) => { const k = isDraw(m) ? 'draw' : (m.how || m.by || '?'); o[k] = (o[k] || 0) + 1; return o; }, {}))}.`); say(''); }

// 4. the siege and the back ramp (Frontier)
say('## 4. Frontier: the siege and the back ramp'); say('');
const kk = (ms, k) => ms.reduce((a, m) => a + ((m.x7h && m.x7h.k7s) || []).reduce((b, x) => b + ((x && x[k]) || 0), 0), 0);
const brU = ms => ms.filter(m => m.x7h && m.x7h.br && (m.x7h.br[0] + m.x7h.br[1]) > 0).length;
table(['', 'Frontier', 'Dust Basin'], [['siege commits (all matches)', String(kk(R, 'n')), String(kk(D, 'n'))], ['sieges given up', String(kk(R, 'off')), String(kk(D, 'off'))], ['routes by the back ramp', String(kk(R, 'b')), '-'], ['switched to the back ramp when stuck', String(kk(R, 'sw')), '-'], ['matches with a commit', String(R.filter(m => kk([m], 'n') > 0).length), String(D.filter(m => kk([m], 'n') > 0).length)], ['matches with units on a back ramp', String(brU(R)), '-'], ['ground unit-seconds on a back ramp (mean a match)', (R.reduce((a, m) => a + (m.x7h ? m.x7h.br[0] + m.x7h.br[1] : 0), 0) / Math.max(1, R.length)).toFixed(0), '-']]);

// 4b. the Turtle's attacks, 8a
const T8 = (ms, k) => ms.flatMap(m => m.sides.map((x, i) => x.persona === 'turtle' ? ((m.x7h && m.x7h.k7s || [])[i] || {}) : null).filter(Boolean)).filter(x => k === undefined || x.t8f === k);
table(['', 'Frontier', 'Frontier at 7h', 'Dust Basin', 'Dust Basin at 7h'], [
  ['sieges started', ...[R, R7h, D, D7h].map(x => String(kk(x, 'n')))], ['given up', ...[R, R7h, D, D7h].map(x => `${kk(x, 'off')} (${pc(kk(x, 'off') / Math.max(1, kk(x, 'n')))}%)`)], ['led by long guns', String(kk(R, 'ld')), '-', String(kk(D, 'ld')), '-']]);
for (const [lbl, ms] of [['Frontier', R], ['Dust Basin', D]]) { const n = T8(ms).length, own = T8(ms, 0), f = T8(ms, 1); const none = ms.flatMap(m => m.sides.map((x, i) => x.persona === 'turtle' && (((m.x7h && m.x7h.k7s || [])[i] || {}).t8f === undefined) ? m.t : null)).filter(t => t !== null), late = none.filter(t => t > 1170); say(`Turtle sides (${lbl}): ${n}. Already attacking by 19:30: ${own.length}; the committed attack at 19:30: ${f.length}; the match ended by 19:30 without either: ${none.length - late.length}; it went on and neither is recorded: ${late.length}.`); say(''); }

// 5. Ferals
say('## 5. Ferals'); say('');
const packRow = (ms, i, lbl) => { const c = ms.filter(m => packs(m)[i] && packs(m)[i].clr), ts = c.map(m => packs(m)[i].clr.t), by = c.map(m => packs(m)[i].clr.by);
  const byF = F.map(f => c.filter(m => { const b = packs(m)[i].clr.by; return b >= 0 && b <= 1 && m.f[b] === f; }).length), byP = P.map(p => c.filter(m => { const b = packs(m)[i].clr.by; return b >= 0 && b <= 1 && m.sides[b].persona === p; }).length);
  return [lbl, `${c.length} of ${ms.length}`, mmss(med(ts)), `${by.filter(b => b === 0).length} / ${by.filter(b => b === 1).length}`, byF.join(' / '), byP.join(' / ')]; };
table(['pack', 'cleared', 'median time', 'by west / east', 'by LF / BH / AX', 'by boomer / econ / turtle'], [packRow(R, 0, 'Frontier contested site (west half)'), packRow(R, 1, 'Frontier contested site (east half)'), packRow(R, 2, 'Frontier basin Cache'), packRow(D, 0, 'Dust Basin crater Cache')]);
const lostF = ms => perF(ms, (m, s) => m.x7h ? m.x7h.lost[s] : 0), lostN = ms => perF(ms, (m, s) => m.x7h ? m.x7h.n[s] : 0);
const lf = lostF(R), ln = lostN(R), ld = lostF(D), lnd = lostN(D);
table(['faction', 'Frontier: units lost to Ferals (value, count, a side)', 'Dust Basin'], F.map(f => { const n = R.filter(m => m.f.includes(f)).length, nd = D.filter(m => m.f.includes(f)).length; return [FN[f], `${Math.round(lf[f] / n)} (${(ln[f] / n).toFixed(1)})`, `${Math.round(ld[f] / nd)} (${(lnd[f] / nd).toFixed(1)})`]; }));
const fcD = D.filter(m => !isDraw(m) && firstClr(m) !== null), fcDW = fcD.filter(m => firstClr(m) === m.winner).length;
say(`The first pack clearer wins: Frontier ${fcW} of ${fc.length} decided (${ci(fcW, fc.length)}); Dust Basin ${fcDW} of ${fcD.length} (${ci(fcDW, fcD.length)}).`); say('');
const ff = k => P.map(p => { let n = 0, o = 0; for (const m of R) m.sides.forEach((s, i) => { if (s.persona !== p || !m.x7h) return; n++; o += (m.x7h.f7h[i] || {})[k] || 0; }); return n ? (o / n).toFixed(1) : '-'; });
table(['AI pack clearing (Frontier, a side)', ...P], [['went for a pack', ...ff('go')], ['finished it', ...ff('done')], ['gave up', ...ff('quit')], ['waited (enemy at it)', ...ff('wait')]]);

// 6. hazard losses
say('## 6. Hazard losses by faction (value)'); say('');
const lD = loss(D), lDT = sum(lD);
table(['faction', 'Frontier (flood)', 'share', 'Dust Basin (meteors)', 'share'], F.map(f => [FN[f], String(Math.round(lR[f])), lRT ? `${pc(lR[f] / lRT)}%` : '-', String(Math.round(lD[f])), lDT ? `${pc(lD[f] / lDT)}%` : '-']));

// 7. stuck units by side and place
say('## 7. Stuck units (a ground unit on a move order within 8 px for over 10 s)'); say('');
for (const [lbl, ms, sk, old] of [['Frontier', R, skR, R7h], ['Dust Basin', D, skD, D7h]]) {
  const st = ms.flatMap(m => (m.stk7 || []).map(x => ({ ...x, seed: m.seed, f: m.f }))), W = lbl === 'Frontier' ? 2900 : 1900;
  const ost = old.flatMap(m => m.stk7 || []);
  say(`${lbl}: in ${sk.length} of ${ms.length} matches, ${st.length} units (west side's ${st.filter(x => x.side === 0).length}, east side's ${st.filter(x => x.side === 1).length}; in the west half ${st.filter(x => x.u < W / 2).length}, the east half ${st.filter(x => x.u >= W / 2).length}); longest ${st.length ? Math.max(...st.map(x => x.s)) + ' s' : '-'}. At 7h (v3.18): ${old.filter(m => (m.stk7 || []).length).length} of ${old.length} matches, west side's ${ost.filter(x => x.side === 0).length}, east side's ${ost.filter(x => x.side === 1).length}.`); say('');
  if (st.length) table(['seed', 'side', 'faction', 'type', 'at', 's', 'at time'], st.sort((a, b) => b.s - a.s).slice(0, 12).map(x => [String(x.seed), x.side ? 'east' : 'west', FN[x.f[x.side]] || '?', x.type, `${x.u}, ${x.v}`, String(x.s), mmss(x.t)]));
}

fs.mkdirSync(path.dirname(OUTF), { recursive: true }); fs.writeFileSync(OUTF, out.join('\n'));
console.log(out.join('\n'));
