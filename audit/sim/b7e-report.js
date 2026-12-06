// Batch 7e (v3.13): the self-play tables for The Citadel (108 persona-balanced Hard-vs-Hard matches: two runs of selfplay-6c.js
// --maps citadel, --seedBase 600 and 1000) and Shattered Isles with the 10 s water warnings (54, --maps isles --seedBase 600).
//   node audit/sim/b7e-report.js [--cit dir1,dir2] [--isles dir] [--out file]
// Bars (the batch prompt): The Citadel: no faction below 30% or above 65%; at most 8 draws in 108; each start side 40-60% (of decided
// matches); every node type captured (the Vault and the Gun included); the first side to take the Vault wins at most 75%; no faction
// above 50% of hazard losses by value (CLAUDE.md v3.13). Shattered Isles: Last Fist at most 50% of sea losses by value.
// Win rate = wins / all matches (a draw is not a win). Start side: wins / decided matches. Intervals: Wilson score, 95%.
const fs = require('fs'), path = require('path');
const A = process.argv.slice(2), arg = (k, d) => { const i = A.indexOf('--' + k); return i >= 0 ? A[i + 1] : d; };
const L = path.join(__dirname, '..', 'logs-p1');
const CD = arg('cit', [path.join(L, 'selfplay7e-cit600'), path.join(L, 'selfplay7e-cit1000')].join(',')).split(','), ID = arg('isles', path.join(L, 'selfplay7e-isles600'));
const OUTF = arg('out', path.join(L, 'b7e', 'report7e.md'));
const load = d => fs.existsSync(path.join(d, 'matches.jsonl')) ? fs.readFileSync(path.join(d, 'matches.jsonl'), 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l)) : [];
const C = CD.flatMap(load), I = load(ID), I0 = load(path.join(L, 'selfplay7d-isles600')); // I0: v3.11's Isles run, the same seeds (5 s warnings)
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
const XE = m => m.x7e || (m.x7b && m.x7b.x7e) || null;
const perF = (ms, get) => { const o = Object.fromEntries(F.map(f => [f, 0])); for (const m of ms) m.f.forEach((f, s) => { o[f] += get(m, s) || 0; }); return o; };
const loss = ms => perF(ms, (m, s) => { const L7 = m.sides[s].loss7; return L7 ? L7.v : 0; });
const sum = o => F.reduce((a, f) => a + o[f], 0);
const side = ms => { const d = ms.filter(m => !isDraw(m)), w0 = d.filter(m => m.winner === 0).length; return { d: d.length, w0, w1: d.length - w0 }; };
const errs = ms => ms.filter(m => m.err).length;

say('# Batch 7e self-play: The Citadel and Shattered Isles (10 s water warnings)'); say('');
const all = [...C, ...I];
say(`The Citadel ${C.length} matches (${errs(C)} errors), Shattered Isles ${I.length} (${errs(I)} errors); version ${[...new Set(all.map(m => m.ver))].join(', ')}; b7e ${all.every(m => m.rw && m.rw.b7e) ? 'on in every match' : 'NOT on in every match'}, switches off: ${JSON.stringify([...new Set(all.flatMap(m => Object.keys(m.rw || {}).filter(k => !m.rw[k])))])}.`); say('');

// 1. bars
const bars = [];
for (const f of F) { const r = rec(C, f), w = pc(r.w / r.n); bars.push([`Citadel: ${FN[f]} 30-65%`, `${w}%`, w >= 30 && w <= 65 ? 'met' : 'MISSED']); }
const drC = C.filter(isDraw).length; bars.push([`Citadel: at most 8 draws in ${C.length}`, String(drC), drC <= 8 ? 'met' : 'MISSED']);
const sC = side(C); for (const [k, w] of [[0, sC.w0], [1, sC.w1]]) { const p = pc(w / sC.d); bars.push([`Citadel: ${k ? 'right' : 'left'} start 40-60% (of decided)`, `${p}%`, p >= 40 && p <= 60 ? 'met' : 'MISSED']); }
const types = new Set(); for (const m of C) m.sides.forEach(s => Object.entries(s.hold7s || {}).forEach(([t, v]) => { if (v > 0) types.add(t); }));
const TT = ['ref', 'forge', 'tower', 'relay', 'spring', 'gun', 'vault'], miss = TT.filter(t => !types.has(t));
bars.push(['Citadel: every node type captured', miss.length ? `not: ${miss.join(', ')}` : TT.join(', '), miss.length ? 'MISSED' : 'met']);
const vfM = C.filter(m => XE(m) && XE(m).vf && !isDraw(m)), vfW = vfM.filter(m => XE(m).vf[0] === m.winner).length;
bars.push(['Citadel: the first Vault taker wins at most 75% (of decided)', `${vfM.length ? pc(vfW / vfM.length) : '-'}% (${vfW} of ${vfM.length})`, vfM.length && vfW / vfM.length <= 0.75 ? 'met' : 'MISSED']);
const lC = loss(C), lCT = sum(lC);
for (const f of F) { const sh = lCT ? pc(lC[f] / lCT) : 0; bars.push([`Citadel: ${FN[f]} at most 50% of hazard losses (value)`, `${sh}%`, sh <= 50 ? 'met' : 'MISSED']); }
const lI = loss(I), lIT = sum(lI);
{ const sh = lIT ? pc(lI.lastfist / lIT) : 0; bars.push(['Isles: Last Fist at most 50% of sea losses (value)', `${sh}%`, sh <= 50 ? 'met' : 'MISSED']); }
say('## 1. The bars'); say(''); table(['bar', 'result', ''], bars);

// 2. win rates
const wins = (ms, lbl) => {
  say(`### ${lbl}`); say('');
  table(['faction', 'W-L-D', 'win rate'], F.map(f => { const r = rec(ms, f); return [FN[f], `${r.w}-${r.l}-${r.d}`, ci(r.w, r.n)]; }));
  table(['pairing (first named)', 'W-L-D', 'win rate'], [['lastfist', 'bloomhost'], ['lastfist', 'axiarchs'], ['bloomhost', 'axiarchs']].map(([a, b]) => { const s = ms.filter(m => m.f.includes(a) && m.f.includes(b)), r = rec(s, a); return [`${FN[a]} vs ${FN[b]}`, `${r.w}-${r.l}-${r.d}`, ci(r.w, r.n)]; }));
  table(['personality', 'W-L-D', 'win rate'], P.map(p => { let w = 0, l = 0, d = 0; for (const m of ms) m.sides.forEach((s, i) => { if (s.persona !== p) return; if (isDraw(m)) d++; else if (m.winner === i) w++; else l++; }); return [p, `${w}-${l}-${d}`, ci(w, w + l + d)]; }));
};
say('## 2. Win rates (95% Wilson intervals)'); say('');
wins(C, `The Citadel (${C.length})`); wins(I, `Shattered Isles (${I.length})`);
if (I0.length) { say('Shattered Isles with 5 s warnings (v3.11, the same seeds) and 10 s (v3.13):'); say(''); const l0 = loss(I0), l0T = sum(l0); table(['faction', `v3.11 win, ${I0.length}`, `v3.13 win, ${I.length}`, 'v3.11 sea-loss share', 'v3.13 sea-loss share'], F.map(f => { const a = rec(I0, f), b = rec(I, f); return [FN[f], ci(a.w, a.n), ci(b.w, b.n), l0T ? `${pc(l0[f] / l0T)}%` : '-', lIT ? `${pc(lI[f] / lIT)}%` : '-']; })); }

// 3. start side
say('## 3. Win rate by start side (of decided matches; flagged above 60% or below 40%)'); say('');
const sr = (lbl, ms) => { const s = side(ms), a = pc(s.w0 / s.d); return [lbl, String(s.d), `${s.w0} (${ci(s.w0, s.d)})`, `${s.w1} (${ci(s.w1, s.d)})`, a > 60 || a < 40 ? 'FLAG' : 'ok']; };
table(['map', 'decided', 'left wins', 'right wins', ''], [sr('The Citadel', C), sr('Shattered Isles', I)]);

// 4. lengths, draws, stages
say('## 4. Length, draws and stages reached'); say('');
const row = (lbl, ms) => { const ts = ms.map(m => m.t), at = k => `${ms.filter(m => m.x7b && m.x7b.reach >= k).length}`; return [lbl, String(ms.length), mmss(med(ts)), mmss(Math.max(...ts)), String(ms.filter(isDraw).length), at(1), at(2), at(3), at(4), String(ms.filter(m => m.t >= 1799).length)]; };
table(['map', 'matches', 'median', 'longest', 'draws', 'Warning', 'Stage 1', 'Stage 2', 'Stage 3', '30:00'], [row('The Citadel', C), row('Shattered Isles', I)]);

// 5. hazard losses
say('## 5. Hazard losses by faction (value of units lost to meteors / the sea)'); say('');
table(['faction', 'Citadel meteors', 'share', 'Isles sea', 'share'], F.map(f => [FN[f], String(Math.round(lC[f])), lCT ? `${pc(lC[f] / lCT)}%` : '-', String(Math.round(lI[f])), lIT ? `${pc(lI[f] / lIT)}%` : '-']));

// 6. node hold times, winners vs losers
const holds = (ms, lbl) => {
  const dec = ms.filter(m => !isDraw(m)), avg = (who, t) => { let a = 0; for (const m of dec) a += (m.sides[who(m)].hold7s || {})[t] || 0; return dec.length ? a / dec.length : 0; };
  const ts = new Set(); for (const m of ms) m.sides.forEach(s => Object.keys(s.hold7s || {}).forEach(t => ts.add(t)));
  say(`${lbl}: average hold time per node type (s per side per match), winner and loser:`); say('');
  table(['node type', 'winner', 'loser', 'difference'], [...ts].sort().map(t => { const w = avg(m => m.winner, t), l = avg(m => 1 - m.winner, t); return [t, w.toFixed(0), l.toFixed(0), `${w - l >= 0 ? '+' : ''}${(w - l).toFixed(0)}`]; }));
};
say('## 6. Node hold time'); say(''); holds(C, 'The Citadel'); holds(I, 'Shattered Isles');

// 7. The Citadel: the Vault, the Gun, ways in
say('## 7. The Citadel: the Vault, the Gun, ways in'); say('');
const gfM = C.filter(m => XE(m) && XE(m).gf && !isDraw(m)), gfW = gfM.filter(m => XE(m).gf[0] === m.winner).length;
const vc = C.filter(XE).map(m => XE(m).vc), vt = C.filter(m => XE(m) && XE(m).vf).map(m => XE(m).vf[1]);
table(['', 'result'], [
  ['first Vault taker wins (of decided)', ci(vfW, vfM.length)], ['first Gun taker wins (of decided)', ci(gfW, gfM.length)],
  ['matches where the Vault was taken', `${vt.length} of ${C.length}`], ['first Vault capture, median time', mmss(med(vt))],
  ['Vault captures per match (changes of hands), median / max', `${med(vc)} / ${Math.max(...vc)}`],
  ['matches with the Stage 2 breach / the Stage 3 collapse', `${C.filter(m => XE(m) && XE(m).br.length === 2).length} / ${C.filter(m => XE(m) && XE(m).col).length}`],
]);
const vfF = perF(C, (m, s) => XE(m) && XE(m).vf && XE(m).vf[0] === s ? 1 : 0), gfF = perF(C, (m, s) => XE(m) && XE(m).gf && XE(m).gf[0] === s ? 1 : 0);
const ent = k => perF(C, (m, s) => XE(m) ? XE(m).ent[s][k] : 0);
const E = { gate: ent('gate'), breach: ent('breach'), air: ent('air'), bur: ent('bur'), other: ent('other') };
table(['faction', 'first to the Vault', 'first to the Gun', 'in by a gate', 'by a breach / fallen wall', 'by air', 'by burrowing', 'made inside'], F.map(f => [FN[f], String(vfF[f]), String(gfF[f]), String(E.gate[f]), String(E.breach[f]), String(E.air[f]), String(E.bur[f]), String(E.other[f])]));
const pk = [0, 1, 2].map(k => perF(C, (m, s) => XE(m) ? XE(m).pick[s][k] : 0)), sg = perF(C, (m, s) => XE(m) ? XE(m).sg[s] : 0), inG = perF(C, (m, s) => XE(m) ? XE(m).inG[s] : 0), ru = perF(C, (m, s) => XE(m) ? XE(m).rush[s] : 0);
say('The AI on The Citadel (totals over all matches):'); say('');
table(['faction', 'attack lane picks N / centre / S', 'gate sieges', 'infiltration groups', 'Vault rushes after a breach'], F.map(f => [FN[f], `${pk[0][f]} / ${pk[1][f]} / ${pk[2][f]}`, String(sg[f]), String(inG[f]), String(ru[f])]));

fs.mkdirSync(path.dirname(OUTF), { recursive: true }); fs.writeFileSync(OUTF, out.join('\n'));
console.log(out.join('\n'));
