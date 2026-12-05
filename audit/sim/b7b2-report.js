// Batch 7b2 (v3.09): the self-play tables for a persona-balanced self-play (audit/sim/selfplay-6c.js) against v3.08's (7b final).
//   node audit/sim/b7b2-report.js [dir] [--vs v308dir]   writes <dir>/report7b2.md
// Bars (the batch prompt): Axiarchs at most 57% overall and 65% on Classic; no faction under 30% or over 65%;
// no faction more than 45% of all value lost to hazards; at most 14 draws. Classic's hazard is meteors, Two-Lane's lava, Three-Lane's flood.
// Win rate = wins / all matches (a draw is not a win). Intervals: Wilson score, 95%.
const fs = require('fs'), path = require('path');
const args = process.argv.slice(2), vsI = args.indexOf('--vs');
const dir = args.find((a, i) => !a.startsWith('--') && !(vsI >= 0 && i === vsI + 1)) || path.join(__dirname, '..', 'logs-p1', 'selfplay7b2-final');
const VS = vsI >= 0 ? args[vsI + 1] : path.join(__dirname, '..', 'logs-p1', 'selfplay7b-final');
const load = d => fs.readFileSync(path.join(d, 'matches.jsonl'), 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l));
const M = load(dir), M0 = fs.existsSync(path.join(VS, 'matches.jsonl')) ? load(VS) : [];
const F = ['lastfist', 'bloomhost', 'axiarchs'], FN = { lastfist: 'Last Fist', bloomhost: 'Bloomhost', axiarchs: 'Axiarchs' };
const MAPS = ['classic', 'twolane', 'threelane'], MN = { classic: 'Classic', twolane: 'Two-Lane', threelane: 'Three-Lane' }, P = ['boomer', 'economist', 'turtle'];
const OLD_LIMIT = 1620;
const out = [], say = s => out.push(s);
const table = (head, rows) => { say('| ' + head.join(' | ') + ' |'); say('|' + head.map(() => '---').join('|') + '|'); for (const r of rows) say('| ' + r.join(' | ') + ' |'); say(''); };
const wilson = (k, n) => { if (!n) return [0, 0]; const z = 1.96, p = k / n, d = 1 + z * z / n, c = (p + z * z / (2 * n)) / d, h = z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / d; return [Math.max(0, c - h), Math.min(1, c + h)]; };
const pc = x => Math.round(100 * x);
const ci = (k, n) => { if (!n) return '-'; const [a, b] = wilson(k, n); return `${pc(k / n)}% (${pc(a)}-${pc(b)})`; };
const winF = m => m.winner == null || m.winner < 0 ? null : m.f[m.winner];
const mmss = t => { if (t == null) return '-'; t = Math.round(t); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };
const med = a => { if (!a.length) return null; const s = [...a].sort((x, y) => x - y); return s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2; };
const rec = (ms, f) => { const mine = ms.filter(m => m.f.includes(f)), w = mine.filter(m => winF(m) === f).length, d = mine.filter(m => !winF(m)).length; return { n: mine.length, w, d, l: mine.length - w - d }; };
const isDraw = m => !winF(m);

say(`# Batch 7b2 self-play: meteors past shields, Lancer 14 -> 12`); say('');
say(`${M.length} matches (${M.filter(m => m.err).length} errors), version ${[...new Set(M.map(m => m.ver))].join(', ')}, switches off: ${JSON.stringify(Object.keys(M[0].rw).filter(k => !M[0].rw[k]))} (b7b2 ${M.every(m => m.rw.b7b2) ? 'on in every match' : 'NOT on in every match'}; the event ran in ${M.filter(m => m.x7b).length}). Compared with ${M0.length ? `v3.08's final (${M0.length} matches, ${path.basename(VS)})` : 'nothing'}.`); say('');

// 1. the bars
const bars = [];
for (const f of F) { const r = rec(M, f), w = pc(r.w / r.n); bars.push([`${FN[f]} overall 30-65%`, `${w}%`, w >= 30 && w <= 65 ? 'met' : 'MISSED']); }
{ const r = rec(M, 'axiarchs'), w = pc(r.w / r.n); bars.push(['Axiarchs overall at most 57%', `${w}%`, w <= 57 ? 'met' : 'MISSED']);
  const rc = rec(M.filter(m => m.map === 'classic'), 'axiarchs'), wc = pc(rc.w / rc.n); bars.push(['Axiarchs on Classic at most 65%', `${wc}%`, wc <= 65 ? 'met' : 'MISSED']); }
const draws = M.filter(isDraw).length; bars.push(['draws at most 14 (v3.08: 3)', String(draws), draws <= 14 ? 'met' : 'MISSED']);
const lossF = Object.fromEntries(F.map(f => [f, 0])), lossN = Object.fromEntries(F.map(f => [f, 0]));
for (const m of M) m.sides.forEach(s => { if (s.loss7) { lossF[s.fac] += s.loss7.v; lossN[s.fac] += s.loss7.n; } });
const lossT = F.reduce((a, f) => a + lossF[f], 0);
for (const f of F) { const sh = lossT ? pc(lossF[f] / lossT) : 0; bars.push([`${FN[f]} at most 45% of hazard losses (value)`, `${sh}%`, sh <= 45 ? 'met' : 'MISSED']); }
say('## 1. The bars'); say(''); table(['bar', 'result', ''], bars);

// 2. win rates
say('## 2. Win rates (95% Wilson intervals)'); say('');
table(['faction', 'W-L-D', 'win rate', 'v3.08'], F.map(f => { const r = rec(M, f), r0 = M0.length ? rec(M0, f) : null; return [FN[f], `${r.w}-${r.l}-${r.d}`, ci(r.w, r.n), r0 ? `${pc(r0.w / r0.n)}%` : '-']; }));
say('By map (win rate of all matches on that map):'); say('');
table(['map', ...F.map(f => FN[f]), 'draws', 'draws v3.08'], MAPS.map(mp => { const ms = M.filter(m => m.map === mp), m0 = M0.filter(m => m.map === mp); return [MN[mp], ...F.map(f => { const r = rec(ms, f); return ci(r.w, r.n); }), `${ms.filter(isDraw).length}/${ms.length}`, m0.length ? `${m0.filter(isDraw).length}/${m0.length}` : '-']; }));
say('By pairing (first-named faction):'); say('');
table(['pairing', 'W-L-D', 'win rate'], [['lastfist', 'bloomhost'], ['lastfist', 'axiarchs'], ['bloomhost', 'axiarchs']].map(([a, b]) => { const ms = M.filter(m => m.f.includes(a) && m.f.includes(b)), r = rec(ms, a); return [`${FN[a]} vs ${FN[b]}`, `${r.w}-${r.l}-${r.d}`, ci(r.w, r.n)]; }));
say('By personality (sides):'); say('');
table(['personality', 'W-L-D', 'win rate'], P.map(p => { let w = 0, l = 0, d = 0; for (const m of M) m.sides.forEach((s, i) => { if (s.persona !== p) return; if (isDraw(m)) d++; else if (m.winner === i) w++; else l++; }); return [p, `${w}-${l}-${d}`, ci(w, w + l + d)]; }));

// 3. lengths
say('## 3. Match length per map (median and longest) against v3.08'); say('');
table(['map', 'median', 'longest', 'median v3.08', 'longest v3.08', 'past 27:00', 'endings: HQ / draw'], MAPS.map(mp => { const ms = M.filter(m => m.map === mp), m0 = M0.filter(m => m.map === mp), ts = ms.map(m => m.t), t0 = m0.map(m => m.t);
  return [MN[mp], mmss(med(ts)), mmss(Math.max(...ts)), m0.length ? mmss(med(t0)) : '-', m0.length ? mmss(Math.max(...t0)) : '-', `${ms.filter(m => m.t > OLD_LIMIT).length}/${ms.length}`, `${ms.filter(m => !isDraw(m)).length} / ${ms.filter(isDraw).length}`]; }));
say(`All maps: median ${mmss(med(M.map(m => m.t)))} (v3.08 ${M0.length ? mmss(med(M0.map(m => m.t))) : '-'}).`); say('');

// 4. stages reached
say('## 4. Matches reaching each stage'); say('');
table(['map', 'Warning', 'Stage 1', 'Stage 2', 'Stage 3', '30:00 (Draw)'], MAPS.map(mp => { const ms = M.filter(m => m.map === mp), n = ms.length, at = k => `${ms.filter(m => m.x7b && m.x7b.reach >= k).length}/${n}`;
  return [MN[mp], at(1), at(2), at(3), at(4), `${ms.filter(m => m.t >= 1799).length}/${n}`]; }));
const lanes = M.filter(m => m.map === 'twolane' && m.x7b && m.x7b.lane >= 0).map(m => m.x7b.lane); if (lanes.length) say(`Two-Lane lava lane: north ${lanes.filter(l => l === 0).length}, south ${lanes.filter(l => l === 1).length}. Meteors fallen on Classic: ${M.filter(m => m.map === 'classic').reduce((a, m) => a + ((m.x7b && m.x7b.met) || 0), 0)}.`); say('');

// 5. hazard losses
say('## 5. Units lost to hazards, by faction'); say('');
table(['faction', 'value lost', 'share of value', 'units', 'per match played'], F.map(f => { const n = M.filter(m => m.f.includes(f)).length; return [FN[f], String(Math.round(lossF[f])), lossT ? `${pc(lossF[f] / lossT)}%` : '-', String(lossN[f]), (lossF[f] / n).toFixed(0)]; }));
say('By hazard (value; Classic meteors, Two-Lane lava, Three-Lane flood):'); say('');
const HZ = { classic: 'Classic meteors', twolane: 'Two-Lane lava', threelane: 'Three-Lane flood' };
table(['hazard', ...F.map(f => FN[f])], MAPS.map(mp => [HZ[mp], ...F.map(f => { let v = 0; for (const m of M.filter(m => m.map === mp)) m.sides.forEach(s => { if (s.fac === f && s.loss7) v += s.loss7.v; }); return String(Math.round(v)); })]));
const byT = {}; for (const m of M) m.sides.forEach(s => { if (s.loss7) for (const [t, v] of Object.entries(s.loss7.by || {})) byT[s.fac + ' ' + t] = (byT[s.fac + ' ' + t] || 0) + v; });
const top = Object.entries(byT).sort((a, b) => b[1] - a[1]).slice(0, 8); if (top.length) { say('The causes (meteor7 a meteor, haz7 lava or deep water) losing the most value:'); say(''); table(['faction and cause', 'value'], top.map(([k, v]) => [k, String(Math.round(v))])); }
const ax = { dodge: 0, out: 0, push: 0 }; for (const m of M) m.sides.forEach(s => { if (s.x7) for (const k in ax) ax[k] += s.x7[k] || 0; });
say(`The AI's event moves (all sides): meteor dodges ${ax.dodge}, walks out of lava or deep water ${ax.out}, Stage 3 final pushes ${ax.push}.`); say('');

// 6. node hold time by winner and loser
say('## 6. Average hold time per node type (seconds per side per match), winner and loser'); say('');
const types = new Set(); for (const m of M) m.sides.forEach(s => Object.keys(s.hold7s || {}).forEach(t => types.add(t)));
const dec = M.filter(m => !isDraw(m)), avg = (who, t) => { let a = 0; for (const m of dec) { const s = m.sides[who(m)]; a += (s.hold7s || {})[t] || 0; } return dec.length ? a / dec.length : 0; };
table(['node type', 'winner', 'loser', 'difference'], [...types].sort().map(t => { const w = avg(m => m.winner, t), l = avg(m => 1 - m.winner, t); return [t, w.toFixed(0), l.toFixed(0), `${w - l >= 0 ? '+' : ''}${(w - l).toFixed(0)}`]; }));
say(`(${dec.length} decided matches; a dormant node counts for nobody.)`); say('');

fs.writeFileSync(path.join(dir, 'report7b2.md'), out.join('\n'));
console.log(out.join('\n'));
