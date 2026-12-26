// Batch 9c: equal-price fights in the Test Range (both sides attack), read at run time.
//   node audit/sim/duel9c.js titan:lancer wraithwing:rifle …  [--n 20] [--value 2400] [--rw b9c=0]    one line a pair: who wins, the value each has left
//   node audit/sim/duel9c.js matrix [--n 4]        every unit against every unit of the other factions: its mean share of value left minus the foe's
const S = require('./fast').loadFast(1, { exports: ['B9C', 'B9D', 'rangeGame', 'rangeUnits', 'rangeStep', 'rwD', 'rwShown', 'flockN6i', 'facOf', 'trainCost', 'rangeHurts'] });
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : d; }, RW = arg('rw') ? Object.fromEntries(arg('rw').split(',').map(x => { const [k, v] = x.split('='); return [k, v !== '0']; })) : null; if (RW) Object.assign(S.REWORK, RW);
// --set rifle.hp=80,lancer.dmg=11: try unit numbers on top of batch 9c's
if (arg('set')) for (const x of arg('set').split(',')) { const [k, v] = x.split('='), [t, q, r] = k.split('.'), o = S.B9D.unit[t] = S.B9D.unit[t] || {}; if (q === 'cost') o.cost = { ...S.UDEF[t].cost, ...o.cost, [r]: +v }; else if (r) o[q] = { ...S.UDEF[t][q], ...o[q], [r]: +v }; else o[q] = +v; } // batch 9d's own numbers; lancer.focus.max=9 and lancer.cost.c=100 too
const G0 = S.rangeGame({ seed: 1 }), fac = t => S.UDEF[t].fac || 'lastfist', price = t => { const c = S.rwD(G0, t).cost; return c.c + c.e; };
function duel(a, b, value, seed) { // the side with a on the left for even seeds
  const [A, B] = seed % 2 ? [b, a] : [a, b], g = S.rangeGame({ seed: 5000 + seed, factions: [fac(A), fac(B)] }), n = t => Math.max(1, Math.round(value / price(t) / S.flockN6i(t)));
  S.rangeUnits(g, 0, A, 700, 0, n(A)); S.rangeUnits(g, 1, B, 1000, 0, n(B)); g.sides[0].mode = g.sides[1].mode = 'attack';
  const val = s => g.ents.filter(e => e.kind === 'u' && e.side === s && e.hp > 0 && !e.temp).reduce((x, u) => x + price(u.type) * (u.hp + (u.shp || 0)) / (u.maxHp + (u.maxShp || 0)), 0), v0 = [val(0), val(1)];
  while (g.t < 90) { S.rangeStep(g); g.events.length = 0; if (Math.round(g.t * 60) % 30 === 0 && (!val(0) || !val(1))) break; }
  const l = [val(0) / v0[0], val(1) / v0[1]]; return seed % 2 ? [l[1], l[0]] : l;
}
module.exports = { duel };
if (require.main === module) {
  const V = +arg('value', 2400);
  if (process.argv[2] === 'matrix') {
    const N = +arg('n', 4), T = Object.keys(S.UDEF).filter(t => S.rwShown(t) && S.UDEF[t].cost && S.UDEF[t].dmg && ['lastfist', 'bloomhost', 'axiarchs'].includes(fac(t)) && !S.UDEF[t].support && t !== 'mite' && !/^fer/.test(t)), M = {};
    const hurts = (a, b) => S.rangeHurts(S.rwD(G0, a), { kind: 'u', type: b, hp: 1 });
    for (const a of T) for (const b of T) { if (fac(a) >= fac(b)) continue; if (!hurts(a, b) && !hurts(b, a)) continue; let x = 0; for (let k = 0; k < N; k++) { const [l, r] = duel(a, b, V, k); x += l - r; } x /= N; (M[a] = M[a] || {})[b] = x; (M[b] = M[b] || {})[a] = -x; }
    for (const f of ['lastfist', 'bloomhost', 'axiarchs']) { const O = ['lastfist', 'bloomhost', 'axiarchs'].filter(x => x !== f); console.log(`\n${f}: mean margin v ${O.join(' / ')} (its fights with units it can fight; +1 wins untouched)`);
      for (const t of T.filter(t => fac(t) === f).sort((a, b) => S.UDEF[a].tier - S.UDEF[b].tier)) { const mean = o => { const q = Object.entries(M[t] || {}).filter(([u]) => fac(u) === o); return q.length ? q.reduce((s, x) => s + x[1], 0) / q.length : 0; }, q = Object.entries(M[t] || {}).sort((a, b) => b[1] - a[1]); console.log(`${S.UDEF[t].name.padEnd(16)} T${S.UDEF[t].tier}  ${O.map(o => mean(o).toFixed(2).padStart(6)).join(' ')}   best ${q.slice(0, 3).map(x => x[0]).join(', ')}   worst ${q.slice(-3).map(x => x[0]).join(', ')}`); } }
  } else for (const p of process.argv.slice(2).filter(x => /^\w+:\w+$/.test(x))) { const [a, b] = p.split(':'), N = +arg('n', 20); let w = 0, l = 0, la = 0, lb = 0; for (let k = 0; k < N; k++) { const [x, y] = duel(a, b, V, k); if (y <= 0 && x > 0) w++; else if (x <= 0 && y > 0) l++; la += x; lb += y; } console.log(`${S.UDEF[a].name} v ${S.UDEF[b].name} (${V} each): ${w}-${l}${N - w - l ? `-${N - w - l}` : ''}, left ${Math.round(100 * la / N)}% / ${Math.round(100 * lb / N)}%`); }
}
