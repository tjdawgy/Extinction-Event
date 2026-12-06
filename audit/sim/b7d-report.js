// Batch 7d (v3.11): the self-play tables for Shattered Isles (108 persona-balanced Hard-vs-Hard matches: two runs of selfplay-6c.js
// --maps isles, --seedBase 600 and 1000) and Rift Canyon v2 (54, --maps riftcanyon --seedBase 600) against v3.10's Rift Canyon
// (selfplay7c-rift600, the same seeds, and selfplay7c-rift1000).
//   node audit/sim/b7d-report.js [--isles dir1,dir2] [--rift dir] [--vs dir1,dir2] [--out file]
// Bars (the batch prompt): Shattered Isles every faction 30-65%; at most 8 draws in 108; every node type captured; all three
// factions capture cliff islands with aircraft; no faction above 45% of hazard losses (value); each start side 40-60%.
// Rift Canyon: Last Fist at most 65%; no faction above 45% of rockfall losses (value); Bloomhost and the Axiarchs each clear rubble
// in some matches. CLAUDE.md (v3.11): each map's win rate by start side, a side above 60% or below 40% flagged.
// Win rate = wins / all matches (a draw is not a win). Start side: wins / decided matches. Intervals: Wilson score, 95%.
const fs = require('fs'), path = require('path');
const A = process.argv.slice(2), arg = (k, d) => { const i = A.indexOf('--' + k); return i >= 0 ? A[i + 1] : d; };
const L = path.join(__dirname, '..', 'logs-p1');
const ID = arg('isles', [path.join(L, 'selfplay7d-isles600'), path.join(L, 'selfplay7d-isles1000')].join(',')).split(','), RD = arg('rift', path.join(L, 'selfplay7d-rift600'));
const VS = arg('vs', [path.join(L, 'selfplay7c-rift600'), path.join(L, 'selfplay7c-rift1000')].join(',')).split(',');
const OUTF = arg('out', path.join(L, 'b7d', 'report7d.md'));
const load = d => fs.existsSync(path.join(d, 'matches.jsonl')) ? fs.readFileSync(path.join(d, 'matches.jsonl'), 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l)) : [];
const I = ID.flatMap(load), R = load(RD), R0all = VS.flatMap(load), R0 = load(VS[0]);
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
const XC = m => (m.x7b && m.x7b.x7c) || null, XD = m => (m.x7b && m.x7b.x7d) || null;
const perF = (ms, get) => { const o = Object.fromEntries(F.map(f => [f, 0])); for (const m of ms) m.f.forEach((f, s) => { o[f] += get(m, s) || 0; }); return o; };
const loss = (ms, cause) => perF(ms, (m, s) => { const L7 = m.sides[s].loss7; return L7 ? (cause ? (L7.by || {})[cause] || 0 : L7.v) : 0; });
const sum = o => F.reduce((a, f) => a + o[f], 0);
const side = ms => { const d = ms.filter(m => !isDraw(m)), w0 = d.filter(m => m.winner === 0).length; return { d: d.length, w0, w1: d.length - w0 }; };
const errs = ms => ms.filter(m => m.err).length;

say('# Batch 7d self-play: Shattered Isles and Rift Canyon v2'); say('');
const all = [...I, ...R];
say(`Shattered Isles ${I.length} matches (${errs(I)} errors), Rift Canyon ${R.length} (${errs(R)} errors); version ${[...new Set(all.map(m => m.ver))].join(', ')}; b7d ${all.every(m => m.rw && m.rw.b7d) ? 'on in every match' : 'NOT on in every match'}, switches off: ${JSON.stringify([...new Set(all.flatMap(m => Object.keys(m.rw || {}).filter(k => !m.rw[k])))])}; Rift Canyon compared with v3.10's (${R0all.length} matches; ${R0.length} on the same seeds).`); say('');

// 1. bars
const bars = [];
for (const f of F) { const r = rec(I, f), w = pc(r.w / r.n); bars.push([`Isles: ${FN[f]} 30-65%`, `${w}%`, w >= 30 && w <= 65 ? 'met' : 'MISSED']); }
const drI = I.filter(isDraw).length; bars.push([`Isles: at most 8 draws in ${I.length}`, String(drI), drI <= 8 ? 'met' : 'MISSED']);
const types = new Set(); for (const m of I) m.sides.forEach(s => { Object.entries(s.hold7s || {}).forEach(([t, v]) => { if (v > 0) types.add(t); }); if (s.n7s && s.n7s.cache) types.add('cache'); });
const TT = ['ref', 'forge', 'spring', 'relay', 'tower', 'cache'], miss = TT.filter(t => !types.has(t));
bars.push(['Isles: every node type captured', miss.length ? `not: ${miss.join(', ')}` : TT.join(', '), miss.length ? 'MISSED' : 'met']);
const cc = perF(I, (m, s) => XD(m) ? XD(m).cc[s] : 0), ccM = perF(I, (m, s) => XD(m) && XD(m).cc[s] > 0 ? 1 : 0);
bars.push(['Isles: all three factions capture cliffs with aircraft', F.map(f => `${FN[f]} ${cc[f]} (${ccM[f]} matches)`).join(', '), F.every(f => cc[f] > 0) ? 'met' : 'MISSED']);
const lI = loss(I), lIT = sum(lI);
for (const f of F) { const sh = lIT ? pc(lI[f] / lIT) : 0; bars.push([`Isles: ${FN[f]} at most 45% of hazard losses (value)`, `${sh}%`, sh <= 45 ? 'met' : 'MISSED']); }
const sI = side(I); for (const [k, w] of [[0, sI.w0], [1, sI.w1]]) { const p = pc(w / sI.d); bars.push([`Isles: ${k ? 'right' : 'left'} start 40-60% (of decided)`, `${p}%`, p >= 40 && p <= 60 ? 'met' : 'MISSED']); }
{ const r = rec(R, 'lastfist'), w = pc(r.w / r.n); bars.push(['Rift Canyon: Last Fist at most 65%', `${w}%`, w <= 65 ? 'met' : 'MISSED']); }
const lR = loss(R, 'rock7'), lRT = sum(lR);
for (const f of F) { const sh = lRT ? pc(lR[f] / lRT) : 0; bars.push([`Rift Canyon: ${FN[f]} at most 45% of rockfall losses (value)`, `${sh}%`, sh <= 45 ? 'met' : 'MISSED']); }
const clrM = perF(R, (m, s) => XC(m) && XC(m).clr[s] > 0 ? 1 : 0);
for (const f of ['bloomhost', 'axiarchs']) bars.push([`Rift Canyon: ${FN[f]} clears rubble in some matches`, `${clrM[f]} matches`, clrM[f] > 0 ? 'met' : 'MISSED']);
say('## 1. The bars'); say(''); table(['bar', 'result', ''], bars);

// 2. win rates
const wins = (ms, lbl) => {
  say(`### ${lbl}`); say('');
  table(['faction', 'W-L-D', 'win rate'], F.map(f => { const r = rec(ms, f); return [FN[f], `${r.w}-${r.l}-${r.d}`, ci(r.w, r.n)]; }));
  table(['pairing (first named)', 'W-L-D', 'win rate'], [['lastfist', 'bloomhost'], ['lastfist', 'axiarchs'], ['bloomhost', 'axiarchs']].map(([a, b]) => { const s = ms.filter(m => m.f.includes(a) && m.f.includes(b)), r = rec(s, a); return [`${FN[a]} vs ${FN[b]}`, `${r.w}-${r.l}-${r.d}`, ci(r.w, r.n)]; }));
  table(['personality', 'W-L-D', 'win rate'], P.map(p => { let w = 0, l = 0, d = 0; for (const m of ms) m.sides.forEach((s, i) => { if (s.persona !== p) return; if (isDraw(m)) d++; else if (m.winner === i) w++; else l++; }); return [p, `${w}-${l}-${d}`, ci(w, w + l + d)]; }));
};
say('## 2. Win rates (95% Wilson intervals)'); say('');
wins(I, `Shattered Isles (${I.length})`); wins(R, `Rift Canyon v2 (${R.length})`);
if (R0all.length) { say('Rift Canyon v1 (v3.10) and v2 (v3.11):'); say(''); table(['faction', `v3.10, ${R0all.length}`, `v3.10 same seeds, ${R0.length}`, `v3.11, ${R.length}`], F.map(f => { const a = rec(R0all, f), a0 = rec(R0, f), b = rec(R, f); return [FN[f], ci(a.w, a.n), ci(a0.w, a0.n), ci(b.w, b.n)]; })); }

// 3. start side (CLAUDE.md v3.11)
say('## 3. Win rate by start side (of decided matches; flagged above 60% or below 40%)'); say('');
const sr = (lbl, ms) => { const s = side(ms), a = pc(s.w0 / s.d), b = pc(s.w1 / s.d); return [lbl, String(s.d), `${s.w0} (${ci(s.w0, s.d)})`, `${s.w1} (${ci(s.w1, s.d)})`, a > 60 || a < 40 ? 'FLAG' : 'ok']; };
table(['map', 'decided', 'left wins', 'right wins', ''], [sr('Shattered Isles', I), sr('Rift Canyon v2', R)]);
table(['Isles faction', 'from the left', 'from the right'], F.map(f => { const a = I.filter(m => m.f[0] === f), b = I.filter(m => m.f[1] === f); return [FN[f], ci(a.filter(m => winF(m) === f && m.winner === 0).length, a.length), ci(b.filter(m => winF(m) === f && m.winner === 1).length, b.length)]; }));

// 4. lengths, draws, stages
say('## 4. Length, draws and stages reached'); say('');
const row = (lbl, ms) => { const ts = ms.map(m => m.t), at = k => `${ms.filter(m => m.x7b && m.x7b.reach >= k).length}`; return [lbl, String(ms.length), mmss(med(ts)), mmss(Math.max(...ts)), String(ms.filter(isDraw).length), at(1), at(2), at(3), at(4), String(ms.filter(m => m.t >= 1799).length)]; };
table(['map', 'matches', 'median', 'longest', 'draws', 'Warning', 'Stage 1', 'Stage 2', 'Stage 3', '30:00'], [row('Shattered Isles', I), row('Rift Canyon v2', R), ...(R0all.length ? [row('Rift Canyon v3.10', R0all)] : [])]);

// 5. the islands
say('## 5. Shattered Isles: cliff islands, nodes, the sea'); say('');
const ccK = {}; for (const m of I) if (XD(m)) m.f.forEach((f, s) => { for (const [t, v] of Object.entries(XD(m).ccK[s] || {})) { ccK[f] = ccK[f] || {}; ccK[f][t] = (ccK[f][t] || 0) + v; } });
const ex = perF(I, (m, s) => XD(m) ? XD(m).ex[s] : 0);
table(['faction', 'cliff captures', 'matches with one', 'by node type', 'walk-outs (sea)', 'sea losses (value)', 'share'], F.map(f => [FN[f], String(cc[f]), String(ccM[f]), JSON.stringify(ccK[f] || {}), String(ex[f]), String(Math.round(lI[f])), lIT ? `${pc(lI[f] / lIT)}%` : '-']));
const dec = I.filter(m => !isDraw(m)), avg = (who, t) => { let a = 0; for (const m of dec) a += (m.sides[who(m)].hold7s || {})[t] || 0; return dec.length ? a / dec.length : 0; };
const ts = new Set(); for (const m of I) m.sides.forEach(s => Object.keys(s.hold7s || {}).forEach(t => ts.add(t)));
say('Average hold time per node type (s per side per match), winner and loser:'); say('');
table(['node type', 'winner', 'loser', 'difference'], [...ts].sort().map(t => { const w = avg(m => m.winner, t), l = avg(m => 1 - m.winner, t); return [t, w.toFixed(0), l.toFixed(0), `${w - l >= 0 ? '+' : ''}${(w - l).toFixed(0)}`]; }));
const ccW = dec.filter(m => XD(m)).map(m => XD(m).cc[m.winner] - XD(m).cc[1 - m.winner]);
say(`Decided matches where the winner made more cliff captures: ${ccW.filter(x => x > 0).length}, fewer: ${ccW.filter(x => x < 0).length}, the same: ${ccW.filter(x => x === 0).length}.`); say('');

// 6. Rift Canyon v2
say('## 6. Rift Canyon v2: passages, flanks, rubble, Rim and Floor (v3.10 alongside)'); say('');
const canyon = (ms) => { const cx = perF(ms, (m, s) => XC(m) ? XC(m).cx[s].n : 0), fl = perF(ms, (m, s) => XC(m) ? XC(m).fl[s] : 0), flR = perF(ms, (m, s) => XC(m) && XC(m).flR ? XC(m).flR[s] : 0), clr = perF(ms, (m, s) => XC(m) ? XC(m).clr[s] : 0), use = [0, 1].map(k => perF(ms, (m, s) => XC(m) ? XC(m).use[s][k] : 0)); return { cx, fl, flR, clr, use }; };
const c1 = canyon(R), c0 = canyon(R0all);
table(['faction', 'crossings (v3.10 → v3.11, per match)', 'flank groups', 'flank units that crossed', 'piles cleared (v3.10 → v3.11)', 'matches clearing', 'Rim share (v3.10 → v3.11)'], F.map(f => { const n0 = rec(R0all, f).n || 1, n1 = rec(R, f).n || 1, rim = c => c.use[0][f] + c.use[1][f] ? `${pc(c.use[0][f] / (c.use[0][f] + c.use[1][f]))}%` : '-'; return [FN[f], `${(c0.cx[f] / n0).toFixed(1)} → ${(c1.cx[f] / n1).toFixed(1)}`, String(c1.fl[f]), String(c1.flR[f]), `${c0.clr[f]} → ${c1.clr[f]}`, String(clrM[f]), `${rim(c0)} → ${rim(c1)}`]; }));
const dR = { clear: 0, go: 0, rim: 0 }; for (const m of R) if (XC(m) && XC(m).aiR) for (const o of XC(m).aiR) for (const v of Object.values(o)) dR[v] = (dR[v] || 0) + 1;
say(`The AI's rubble decisions (one per pile per side): ${JSON.stringify(dR)}.`); say('');
const lR0 = loss(R0all, 'rock7');
table(['faction', 'rockfall losses v3.10', 'share', 'v3.11', 'share'], F.map(f => [FN[f], String(Math.round(lR0[f])), sum(lR0) ? `${pc(lR0[f] / sum(lR0))}%` : '-', String(Math.round(lR[f])), lRT ? `${pc(lR[f] / lRT)}%` : '-']));

fs.mkdirSync(path.dirname(OUTF), { recursive: true }); fs.writeFileSync(OUTF, out.join('\n'));
console.log(out.join('\n'));
