// Batch 7f2 (v3.16): the self-play tables for Dust Basin (108 persona-balanced Hard-vs-Hard matches: two runs of selfplay-6c.js
// --maps dustbasin, --seedBase 600 and 1000) and The Citadel (54, --maps citadel --seedBase 600), every switch on.
//   node audit/sim/b7f2-report.js [--dust dir1,dir2] [--cit dir] [--out file]
// Bars (the batch prompt): Dust Basin: no faction below 30% or above 65%; at most 8 draws in 108; median length at most 20:00; each
// start side 40-60% (of decided); a unit stuck over 10 s in at most 2 matches; no faction above 50% of hazard losses by value.
// The Citadel: the first Gun taker wins at most 70% (of decided); the Axiarchs at most 65%.
// Win rate = wins / all matches (a draw is not a win). Start side: wins / decided. Intervals: Wilson score, 95%.
const fs = require('fs'), path = require('path');
const A = process.argv.slice(2), arg = (k, d) => { const i = A.indexOf('--' + k); return i >= 0 ? A[i + 1] : d; };
const L = path.join(__dirname, '..', 'logs-p1');
const DD = arg('dust', [path.join(L, 'selfplay7f2-dust600'), path.join(L, 'selfplay7f2-dust1000')].join(',')).split(','), CD = arg('cit', path.join(L, 'selfplay7f2-cit600'));
const OUTF = arg('out', path.join(L, 'b7f2', 'report7f2.md'));
const load = d => fs.existsSync(path.join(d, 'matches.jsonl')) ? fs.readFileSync(path.join(d, 'matches.jsonl'), 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l)) : [];
const D = DD.flatMap(load), C = load(CD), C7e = load(path.join(L, 'selfplay7e-cit600')), C7eAll = [...C7e, ...load(path.join(L, 'selfplay7e-cit1000'))];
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
const XE = m => m.x7e || (m.x7b && m.x7b.x7e) || null;
const perF = (ms, get) => { const o = Object.fromEntries(F.map(f => [f, 0])); for (const m of ms) m.f.forEach((f, s) => { o[f] += get(m, s) || 0; }); return o; };
const loss = ms => perF(ms, (m, s) => { const L7 = m.sides[s].loss7; return L7 ? L7.v : 0; });
const sum = o => F.reduce((a, f) => a + o[f], 0);
const side = ms => { const d = ms.filter(m => !isDraw(m)), w0 = d.filter(m => m.winner === 0).length; return { d: d.length, w0, w1: d.length - w0 }; };
const errs = ms => ms.filter(m => m.err).length;
const stuckM = ms => ms.filter(m => (m.stk7 || []).length);
const firstTake = (ms, k) => { const M = ms.filter(m => XE(m) && XE(m)[k] && !isDraw(m)); return [M.filter(m => XE(m)[k][0] === m.winner).length, M.length]; };
const beam = m => { let n = 0, dm = 0; m.sides.forEach(s => { if (s.ab7 && s.ab7.beam) n += s.ab7.beam[0]; dm += (s.dmg || {})['?beam'] || 0; }); return { n, dm, known: m.sides.some(s => s.ab7) }; };
const axM = ms => ms.filter(m => m.f.includes('axiarchs'));

say('# Batch 7f2 self-play: Dust Basin and The Citadel (every switch on)'); say('');
const all = [...D, ...C];
say(`Dust Basin ${D.length} matches (${errs(D)} errors), The Citadel ${C.length} (${errs(C)} errors); version ${[...new Set(all.map(m => m.ver))].join(', ')}; b7f2 ${all.every(m => m.rw && m.rw.b7f2) ? 'on in every match' : 'NOT on in every match'}, switches off: ${JSON.stringify([...new Set(all.flatMap(m => Object.keys(m.rw || {}).filter(k => !m.rw[k])))])}.`); say('');

// 1. bars
const bars = [];
for (const f of F) { const r = rec(D, f), w = pc(r.w / r.n); bars.push([`Dust Basin: ${FN[f]} 30-65%`, `${w}%`, w >= 30 && w <= 65 ? 'met' : 'MISSED']); }
const drD = D.filter(isDraw).length; bars.push([`Dust Basin: at most 8 draws in ${D.length}`, String(drD), drD <= 8 ? 'met' : 'MISSED']);
const mD = med(D.map(m => m.t)); bars.push(['Dust Basin: median length at most 20:00', mmss(mD), mD <= 1200 ? 'met' : 'MISSED']);
const sD = side(D); for (const [k, w] of [[0, sD.w0], [1, sD.w1]]) { const p = pc(w / sD.d); bars.push([`Dust Basin: ${k ? 'east' : 'west'} start 40-60% (of decided)`, `${p}%`, p >= 40 && p <= 60 ? 'met' : 'MISSED']); }
const sk = stuckM(D); bars.push(['Dust Basin: a unit stuck over 10 s in at most 2 matches', `${sk.length} matches`, sk.length <= 2 ? 'met' : 'MISSED']);
const lD = loss(D), lDT = sum(lD);
for (const f of F) { const sh = lDT ? pc(lD[f] / lDT) : 0; bars.push([`Dust Basin: ${FN[f]} at most 50% of hazard losses (value)`, `${sh}%`, sh <= 50 ? 'met' : 'MISSED']); }
const [gW, gN] = firstTake(C, 'gf'); bars.push(['Citadel: the first Gun taker wins at most 70% (of decided)', `${gN ? pc(gW / gN) : '-'}% (${gW} of ${gN})`, gN && gW / gN <= 0.7 ? 'met' : 'MISSED']);
{ const r = rec(C, 'axiarchs'), w = pc(r.w / r.n); bars.push(['Citadel: Axiarchs at most 65%', `${w}%`, w <= 65 ? 'met' : 'MISSED']); }
say('## 1. The bars'); say(''); table(['bar', 'result', ''], bars);

// 2. win rates
const wins = (ms, lbl) => {
  say(`### ${lbl}`); say('');
  table(['faction', 'W-L-D', 'win rate'], F.map(f => { const r = rec(ms, f); return [FN[f], `${r.w}-${r.l}-${r.d}`, ci(r.w, r.n)]; }));
  table(['matchup (first named)', 'W-L-D', 'win rate'], [['lastfist', 'bloomhost'], ['lastfist', 'axiarchs'], ['bloomhost', 'axiarchs']].map(([a, b]) => { const s = ms.filter(m => m.f.includes(a) && m.f.includes(b)), r = rec(s, a); return [`${FN[a]} vs ${FN[b]}`, `${r.w}-${r.l}-${r.d}`, ci(r.w, r.n)]; }));
  table(['personality', 'W-L-D', 'win rate'], P.map(p => { const r = recP(ms, p); return [p, `${r.w}-${r.l}-${r.d}`, ci(r.w, r.n)]; }));
};
say('## 2. Win rates (95% Wilson intervals)'); say('');
wins(D, `Dust Basin (${D.length})`); wins(C, `The Citadel (${C.length})`);

// 3. start side
say('## 3. Win rate by start side (of decided matches; flagged above 60% or below 40%)'); say('');
const sr = (lbl, ms, a0, a1) => { const s = side(ms), a = pc(s.w0 / s.d); return [lbl, String(s.d), `${s.w0} (${ci(s.w0, s.d)})`, `${s.w1} (${ci(s.w1, s.d)})`, a > 60 || a < 40 ? 'FLAG' : 'ok']; };
table(['map', 'decided', 'west/left wins', 'east/right wins', ''], [sr('Dust Basin', D), sr('The Citadel', C)]);

// 4. lengths, draws, stages
say('## 4. Length, draws and stages reached'); say('');
const row = (lbl, ms) => { const ts = ms.map(m => m.t), at = k => `${ms.filter(m => m.x7b && m.x7b.reach >= k).length}`; return [lbl, String(ms.length), mmss(med(ts)), mmss(Math.max(...ts)), String(ms.filter(isDraw).length), at(1), at(2), at(3), at(4), String(ms.filter(m => m.t >= 1799).length)]; };
table(['map', 'matches', 'median', 'longest', 'draws', 'Warning', 'Stage 1', 'Stage 2', 'Stage 3', '30:00'], [row('Dust Basin', D), row('The Citadel', C)]);
say(`How matches ended (Dust Basin): ${JSON.stringify(D.reduce((o, m) => { const k = isDraw(m) ? 'draw' : (m.how || m.by || '?'); o[k] = (o[k] || 0) + 1; return o; }, {}))}.`); say('');

// 5. hazard losses
say('## 5. Hazard losses by faction (value of units lost to the meteor storm)'); say('');
const lC = loss(C), lCT = sum(lC);
table(['faction', 'Dust Basin', 'share', 'Citadel', 'share'], F.map(f => [FN[f], String(Math.round(lD[f])), lDT ? `${pc(lD[f] / lDT)}%` : '-', String(Math.round(lC[f])), lCT ? `${pc(lC[f] / lCT)}%` : '-']));

// 6. Dust Basin: stuck units, the AI's moves, node hold
say('## 6. Dust Basin: stuck units, the positional AI, node hold time'); say('');
const st = D.flatMap(m => (m.stk7 || []).map(x => ({ ...x, seed: m.seed, f: m.f })));
table(['', 'result'], [['matches with a ground unit stuck over 10 s on a move order', `${sk.length} of ${D.length}`], ['stuck units (total)', String(st.length)], ['longest', st.length ? `${Math.max(...st.map(x => x.s))} s` : '-']]);
if (st.length) { say('Stuck units (type, faction, place, seconds, when):'); say(''); table(['seed', 'faction', 'type', 'at', 's', 'at time'], st.sort((a, b) => b.s - a.s).slice(0, 20).map(x => [String(x.seed), FN[x.f[x.side]] || '?', x.type, `${x.u}, ${x.v}`, String(x.s), mmss(x.t)])); }
const q = D.filter(m => m.st7f2).map(m => m.st7f2), qs = k => q.reduce((a, x) => a + (x[k] || 0), 0);
if (q.length) { say(`Traffic rule per match (mean): waits ${Math.round(qs('wait') / q.length)} unit-ticks, side steps ${(qs('side') / q.length).toFixed(1)}, yields ${(qs('stop') / q.length).toFixed(1)}, re-paths ${(qs('repath') / q.length).toFixed(1)}.`); say(''); }
const K = { fl: 'flanks', rd: 'raids', bk: 'pull-backs', at: 'attacks', df: 'defences', en: 'engages', ct: 'contests' };
const per = p => { const o = {}; let n = 0; for (const m of D) m.sides.forEach(s => { if (s.persona !== p || !s.f7) return; n++; for (const k in K) o[k] = (o[k] || 0) + (s.f7[k] || 0); }); return [o, n]; };
say('The positional AI, per side per match (mean):'); say('');
table(['personality', 'sides', ...Object.values(K)], P.map(p => { const [o, n] = per(p); return [p, String(n), ...Object.keys(K).map(k => n ? (o[k] / n).toFixed(1) : '-')]; }));
{ const fp = f => { const o = {}; let n = 0; for (const m of D) m.sides.forEach((s, i) => { if (m.f[i] !== f || !s.f7) return; n++; for (const k in K) o[k] = (o[k] || 0) + (s.f7[k] || 0); }); return [o, n]; };
  table(['faction', 'sides', ...Object.values(K)], F.map(f => { const [o, n] = fp(f); return [FN[f], String(n), ...Object.keys(K).map(k => n ? (o[k] / n).toFixed(1) : '-')]; })); }
const holds = (ms, lbl) => {
  const dec = ms.filter(m => !isDraw(m)), avg = (who, t) => { let a = 0; for (const m of dec) a += (m.sides[who(m)].hold7s || {})[t] || 0; return dec.length ? a / dec.length : 0; };
  const ts = new Set(); for (const m of ms) m.sides.forEach(s => Object.keys(s.hold7s || {}).forEach(t => ts.add(t)));
  say(`${lbl}: average hold time per node type (s per side per match), winner and loser:`); say('');
  table(['node type', 'winner', 'loser', 'difference'], [...ts].sort().map(t => { const w = avg(m => m.winner, t), l = avg(m => 1 - m.winner, t); return [t, w.toFixed(0), l.toFixed(0), `${w - l >= 0 ? '+' : ''}${(w - l).toFixed(0)}`]; }));
};
holds(D, 'Dust Basin');

// 7. The Citadel vs 7e
say('## 7. The Citadel against batch 7e (v3.13)'); say('');
const [vW, vN] = firstTake(C, 'vf'), [vW0, vN0] = firstTake(C7eAll, 'vf'), [gW0, gN0] = firstTake(C7eAll, 'gf'), [gW6, gN6] = firstTake(C7e, 'gf');
const tu = recP(C, 'turtle'), ec = recP(C, 'economist'), tu0 = recP(C7eAll, 'turtle'), ec0 = recP(C7eAll, 'economist');
const bm = ms => { const A = axM(ms), b = A.map(beam); return { n: A.length, casts: b.some(x => x.known) ? (b.reduce((a, x) => a + x.n, 0) / A.length).toFixed(2) : '-', dmg: A.length ? Math.round(b.reduce((a, x) => a + x.dm, 0) / A.length) : 0 }; };
const B1 = bm(C), B0 = bm(C7eAll);
table(['', `7f2 (${C.length})`, `7e (${C7eAll.length})`], [
  ['first Gun taker wins (of decided)', ci(gW, gN), `${ci(gW0, gN0)} (seeds 600 only: ${ci(gW6, gN6)})`],
  ['first Vault taker wins (of decided)', ci(vW, vN), ci(vW0, vN0)],
  ['Turtle win rate', ci(tu.w, tu.n), ci(tu0.w, tu0.n)], ['Economist win rate', ci(ec.w, ec.n), ci(ec0.w, ec0.n)],
  ['Purification Beam casts per match with the Axiarchs', B1.casts, B0.casts],
  ['Purification Beam damage per match with the Axiarchs', String(B1.dmg), String(B0.dmg)],
]);
{ const bmD = bm(D); say(`Dust Basin: Purification Beam ${bmD.casts} casts and ${bmD.dmg} damage per match with the Axiarchs (${bmD.n} matches).`); say(''); }
holds(C, 'The Citadel');

fs.mkdirSync(path.dirname(OUTF), { recursive: true }); fs.writeFileSync(OUTF, out.join('\n'));
console.log(out.join('\n'));
