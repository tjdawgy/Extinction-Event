// Batch 7b2, Step B2: what shows up in the Axiarchs' Classic and Three-Lane wins against their losses (7b's self-play logs only,
// no new matches). node audit/sim/b7b2-diag.js [audit/logs-p1/selfplay7b-final/matches.jsonl]
const fs = require('fs'), path = require('path');
const file = process.argv[2] || path.join(__dirname, '..', 'logs-p1', 'selfplay7b-final', 'matches.jsonl');
const L = fs.readFileSync(file, 'utf8').trim().split('\n').map(JSON.parse);
const pct = (a, b) => b ? Math.round(100 * a / b) + '%' : '-';
const rows = [];
for (const m of L) m.sides.forEach((s, i) => { if (s.fac === 'axiarchs' && (m.map === 'classic' || m.map === 'threelane') && m.f[0] !== m.f[1]) rows.push({ m, s, foe: m.sides[1 - i], win: m.winner === i, loss: m.winner === 1 - i }); });
const W = rows.filter(r => r.win), Lo = rows.filter(r => r.loss);
console.log(`Axiarch sides on Classic + Three-Lane: ${rows.length} (wins ${W.length}, losses ${Lo.length}, draws ${rows.length - W.length - Lo.length})\n`);
const avg = (a, f) => a.length ? a.reduce((x, r) => x + (f(r) || 0), 0) / a.length : 0;
const r0 = x => Math.round(x);
console.log('| measure | wins | losses |\n|---|---|---|');
for (const [k, f] of [['match length (s)', r => r.m.t], ['T2 at (s)', r => r.s.tier2], ['T3 at (s)', r => r.s.tier3], ['first T3 unit (s)', r => r.s.t3unit], ['credits earned', r => r.s.earn[0]], ['energy earned', r => r.s.earn[1]], ['spent on units', r => r.s.spentU[0]], ['spent on upgrades', r => r.s.spentUp[0]], ['peak army size', r => r.s.peak], ['enemy peak army', r => r.foe.peak]]) console.log(`| ${k} | ${r0(avg(W, f))} | ${r0(avg(Lo, f))} |`);
// per unit: share of unit spending, damage per 100 credits+energy spent
const units = {}; const add = (grp, r) => { const sp = r.s.spentBy || {}, tot = Object.values(sp).reduce((a, b) => a + b, 0) || 1; for (const [u, v] of Object.entries(sp)) { const o = units[u] || (units[u] = { W: { sp: 0, sh: 0, dmg: 0, n: 0 }, L: { sp: 0, sh: 0, dmg: 0, n: 0 } }); o[grp].sp += v; o[grp].sh += v / tot; o[grp].dmg += (r.s.dmg || {})[u] || 0; o[grp].n++; } };
W.forEach(r => add('W', r)); Lo.forEach(r => add('L', r));
console.log('\n| unit | in wins (share of unit spend) | in losses | damage per 100 spent, wins | losses |\n|---|---|---|---|---|');
for (const [u, o] of Object.entries(units).sort((a, b) => b[1].W.sh - a[1].W.sh)) console.log(`| ${u} | ${pct(o.W.sh, W.length)} (${o.W.n}) | ${pct(o.L.sh, Lo.length)} (${o.L.n}) | ${o.W.sp ? r0(100 * o.W.dmg / o.W.sp) : '-'} | ${o.L.sp ? r0(100 * o.L.dmg / o.L.sp) : '-'} |`);
// personas, paths, signature
const tally = (a, f) => { const c = {}; for (const r of a) for (const k of [].concat(f(r))) c[k] = (c[k] || 0) + 1; return c; };
const show = (nm, f) => { const a = tally(W, f), b = tally(Lo, f); console.log(`\n${nm}:`); for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const w = a[k] || 0, l = b[k] || 0; console.log(`  ${k}: ${w}-${l} (${pct(w, w + l)} won)`); } };
show('personality', r => r.s.persona); show('opponent', r => r.foe.fac); show('map', r => r.m.map);
show('tech paths', r => (r.s.paths || []).map(p => p.type + ':' + p.name)); show('signature building', r => r.s.sig7 || '?');
show('how the match ended', r => r.m.how);
// value lost by the foe to each Axiarch unit, per spent: the efficiency leaders over every Axiarch side (all maps)
const all = []; for (const m of L) m.sides.forEach((s, i) => { if (s.fac === 'axiarchs') all.push({ m, s, win: m.winner === i }); });
const eff = {}; for (const r of all) for (const [u, v] of Object.entries(r.s.spentBy || {})) { const o = eff[u] || (eff[u] = { sp: 0, dmg: 0, kv: 0 }); o.sp += v; o.dmg += (r.s.dmg || {})[u] || 0; o.kv += (r.s.kval || {})[u] || 0; }
console.log('\nEvery Axiarch side, every map: damage and kill value per 100 credits spent, by unit');
for (const [u, o] of Object.entries(eff).sort((a, b) => b[1].sp - a[1].sp)) console.log(`  ${u}: spent ${r0(o.sp)}, damage/100 ${r0(100 * o.dmg / o.sp)}`);
