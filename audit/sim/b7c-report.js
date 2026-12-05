// Batch 7c (v3.10): the self-play tables for Rift Canyon (108 persona-balanced Hard-vs-Hard matches: two runs of selfplay-6c.js
// --maps riftcanyon, --seedBase 600 and 1000) and Classic (54, --seedBase 600) against v3.09's final (7b2).
//   node audit/sim/b7c-report.js [--rift dir1,dir2] [--classic dir] [--vs v309dir] [--out file]
// Bars (the batch prompt): Rift Canyon every faction 30-65%; at most 8 draws in 108; every node type captured; every faction
// crossing the passages; rubble cleared in some matches. Classic: no faction above 45% of hazard losses (value).
// Win rate = wins / all matches (a draw is not a win). Intervals: Wilson score, 95%.
const fs = require('fs'), path = require('path');
const A = process.argv.slice(2), arg = (k, d) => { const i = A.indexOf('--' + k); return i >= 0 ? A[i + 1] : d; };
const L = path.join(__dirname, '..', 'logs-p1');
const RD = arg('rift', [path.join(L, 'selfplay7c-rift600'), path.join(L, 'selfplay7c-rift1000')].join(',')).split(','), CD = arg('classic', path.join(L, 'selfplay7c-classic')), VS = arg('vs', path.join(L, 'selfplay7b2-final'));
const OUTF = arg('out', path.join(L, 'b7c', 'report7c.md'));
const load = d => fs.existsSync(path.join(d, 'matches.jsonl')) ? fs.readFileSync(path.join(d, 'matches.jsonl'), 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l)) : [];
const R = RD.flatMap(load), C = load(CD), C0 = load(VS).filter(m => m.map === 'classic');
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
const X = m => (m.x7b && m.x7b.x7c) || null;
const perF = (ms, get) => { const o = Object.fromEntries(F.map(f => [f, 0])); for (const m of ms) m.f.forEach((f, s) => { o[f] += get(m, s) || 0; }); return o; };
const loss = (ms, cause) => perF(ms, (m, s) => { const L7 = m.sides[s].loss7; return L7 ? (cause ? (L7.by || {})[cause] || 0 : L7.v) : 0; });

say('# Batch 7c self-play: Rift Canyon and Classic'); say('');
say(`Rift Canyon ${R.length} matches (${R.filter(m => m.err).length} errors), Classic ${C.length} (${C.filter(m => m.err).length} errors); version ${[...new Set([...R, ...C].map(m => m.ver))].join(', ')}; b7c ${[...R, ...C].every(m => m.rw && m.rw.b7c) ? 'on in every match' : 'NOT on in every match'}, switches off: ${JSON.stringify([...new Set([...R, ...C].flatMap(m => Object.keys(m.rw || {}).filter(k => !m.rw[k])))])}. Classic compared with v3.09's final (${C0.length} Classic matches, ${path.basename(VS)}).`); say('');

// 1. bars
const bars = [];
for (const f of F) { const r = rec(R, f), w = pc(r.w / r.n); bars.push([`Rift Canyon: ${FN[f]} 30-65%`, `${w}%`, w >= 30 && w <= 65 ? 'met' : 'MISSED']); }
const drR = R.filter(isDraw).length; bars.push([`Rift Canyon: at most 8 draws in ${R.length}`, String(drR), drR <= 8 ? 'met' : 'MISSED']);
const types = new Set(); for (const m of R) m.sides.forEach(s => { Object.entries(s.hold7s || {}).forEach(([t, v]) => { if (v > 0) types.add(t); }); Object.entries((s.n7s && s.n7s.cap) || {}).forEach(([t, v]) => { if (v > 0) types.add(t); }); if (s.n7s && s.n7s.cache) types.add('cache'); }); // held, captured or (the Cache) taken
const TT = ['ref', 'spring', 'relay', 'tower', 'cache'], miss = TT.filter(t => !types.has(t));
bars.push(['Rift Canyon: every node type captured', miss.length ? `not: ${miss.join(', ')}` : TT.join(', '), miss.length ? 'MISSED' : 'met']);
const cx = perF(R, (m, s) => X(m) ? X(m).cx[s].n : 0), cxB = perF(R, (m, s) => X(m) ? X(m).cx[s].b : 0);
bars.push(['Rift Canyon: all three factions use the passages', F.map(f => `${FN[f]} ${cx[f]}`).join(', '), F.every(f => cx[f] > 0) ? 'met' : 'MISSED']);
const clr = perF(R, (m, s) => X(m) ? X(m).clr[s] : 0), clrM = R.filter(m => X(m) && X(m).clr[0] + X(m).clr[1] > 0).length;
bars.push(['Rift Canyon: rubble cleared in some matches', `${clrM} matches`, clrM > 0 ? 'met' : 'MISSED']);
const lC = loss(C), lCT = F.reduce((a, f) => a + lC[f], 0);
for (const f of F) { const sh = lCT ? pc(lC[f] / lCT) : 0; bars.push([`Classic: ${FN[f]} at most 45% of hazard losses (value)`, `${sh}%`, sh <= 45 ? 'met' : 'MISSED']); }
say('## 1. The bars'); say(''); table(['bar', 'result', ''], bars);

// 2. win rates
const wins = (ms, lbl) => {
  say(`### ${lbl}`); say('');
  table(['faction', 'W-L-D', 'win rate'], F.map(f => { const r = rec(ms, f); return [FN[f], `${r.w}-${r.l}-${r.d}`, ci(r.w, r.n)]; }));
  table(['pairing (first named)', 'W-L-D', 'win rate'], [['lastfist', 'bloomhost'], ['lastfist', 'axiarchs'], ['bloomhost', 'axiarchs']].map(([a, b]) => { const s = ms.filter(m => m.f.includes(a) && m.f.includes(b)), r = rec(s, a); return [`${FN[a]} vs ${FN[b]}`, `${r.w}-${r.l}-${r.d}`, ci(r.w, r.n)]; }));
  table(['personality', 'W-L-D', 'win rate'], P.map(p => { let w = 0, l = 0, d = 0; for (const m of ms) m.sides.forEach((s, i) => { if (s.persona !== p) return; if (isDraw(m)) d++; else if (m.winner === i) w++; else l++; }); return [p, `${w}-${l}-${d}`, ci(w, w + l + d)]; }));
};
say('## 2. Win rates (95% Wilson intervals)'); say('');
wins(R, `Rift Canyon (${R.length})`); wins(C, `Classic (${C.length})`);
if (C0.length) { say('Classic in v3.09 (7b2 final):'); say(''); table(['faction', 'v3.09', 'v3.10'], F.map(f => { const a = rec(C0, f), b = rec(C, f); return [FN[f], ci(a.w, a.n), ci(b.w, b.n)]; })); }

// 3. lengths, draws, stages
say('## 3. Length, draws and stages reached'); say('');
const row = (lbl, ms) => { const ts = ms.map(m => m.t), at = k => `${ms.filter(m => m.x7b && m.x7b.reach >= k).length}`; return [lbl, String(ms.length), mmss(med(ts)), mmss(Math.max(...ts)), String(ms.filter(isDraw).length), at(1), at(2), at(3), at(4), String(ms.filter(m => m.t >= 1799).length)]; };
table(['map', 'matches', 'median', 'longest', 'draws', 'Warning', 'Stage 1', 'Stage 2', 'Stage 3', '30:00'], [row('Rift Canyon', R), row('Classic', C), ...(C0.length ? [row('Classic v3.09', C0)] : [])]);

// 4. canyon use
say('## 4. Rift Canyon: passages, rubble, Rim and Floor'); say('');
const use = [0, 1].map(k => perF(R, (m, s) => X(m) ? X(m).use[s][k] : 0)), pick = [0, 1].map(k => perF(R, (m, s) => X(m) ? X(m).pick[s][k] : 0)), fl = perF(R, (m, s) => X(m) ? X(m).fl[s] : 0), rbD = perF(R, (m, s) => X(m) ? X(m).rbD[s] : 0);
table(['faction', 'passage crossings', 'of them burrowed', 'flank groups', 'piles cleared', 'damage to rubble', 'Rim share (unit-s)', 'attack picks Rim / Floor'], F.map(f => [FN[f], String(cx[f]), String(cxB[f]), String(fl[f]), String(clr[f]), String(Math.round(rbD[f])), use[0][f] + use[1][f] ? `${pc(use[0][f] / (use[0][f] + use[1][f]))}%` : '-', `${pick[0][f]} / ${pick[1][f]}`]));
say(`Matches with any rubble cleared: ${clrM} of ${R.filter(m => m.x7b && m.x7b.reach >= 3).length} that reached Stage 2. Passage crossings per match: ${(F.reduce((a, f) => a + cx[f], 0) / Math.max(1, R.length)).toFixed(1)}.`); say('');

// 5. node hold time
say('## 5. Rift Canyon: average hold time per node type (s per side per match), winner and loser'); say('');
const dec = R.filter(m => !isDraw(m)), avg = (who, t) => { let a = 0; for (const m of dec) a += (m.sides[who(m)].hold7s || {})[t] || 0; return dec.length ? a / dec.length : 0; };
const ts = new Set(); for (const m of R) m.sides.forEach(s => Object.keys(s.hold7s || {}).forEach(t => ts.add(t)));
table(['node type', 'winner', 'loser', 'difference'], [...ts].sort().map(t => { const w = avg(m => m.winner, t), l = avg(m => 1 - m.winner, t); return [t, w.toFixed(0), l.toFixed(0), `${w - l >= 0 ? '+' : ''}${(w - l).toFixed(0)}`]; }));
say(`(${dec.length} decided matches.)`); say('');

// 6. hazard losses
say('## 6. Units lost to hazards (value), by faction and hazard'); say('');
const lR = loss(R, 'rock7'), lM = loss(C, 'meteor7'), lM0 = loss(C0, 'meteor7'), t = o => F.reduce((a, f) => a + o[f], 0);
table(['faction', 'Rift Canyon rockslides', 'share', 'Classic meteors', 'share', 'Classic meteors v3.09', 'share'], F.map(f => [FN[f], String(Math.round(lR[f])), t(lR) ? `${pc(lR[f] / t(lR))}%` : '-', String(Math.round(lM[f])), t(lM) ? `${pc(lM[f] / t(lM))}%` : '-', String(Math.round(lM0[f])), t(lM0) ? `${pc(lM0[f] / t(lM0))}%` : '-']));

fs.mkdirSync(path.dirname(OUTF), { recursive: true }); fs.writeFileSync(OUTF, out.join('\n'));
console.log(out.join('\n'));
