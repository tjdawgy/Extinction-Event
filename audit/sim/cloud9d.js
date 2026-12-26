// Batch 9d, step 2: is the blinding Gnatcloud worth its price? A Bloomhost ground army with and without 480 credits (3 clouds) of its value
// in Gnatclouds against equal-price ranged armies, both sides attacking or the enemy holding by two Turrets, 20 seeds each, sides swapped.
//   node audit/sim/cloud9d.js [r=60] [dps=3]
const sim = require('../../tests/load-sim').loadSim(), K = sim.B9D.gnat;
for (const a of process.argv.slice(2)) { const [k, v] = a.split('='); (['hp', 'speed'].includes(k) ? sim.B9D.unit.gnatcloud : K)[k] = +v; }
const val = (g, us) => us.filter(e => e.hp > 0 && !e.dead).reduce((a, e) => { const c = sim.unitCost6(g, e.type); return a + (c.c + c.e) / (e.type === 'skitterling' ? 4 : 1); }, 0);
function fight(own, foe, seed, tur, hold) {
  const me = seed % 2, f = []; f[me] = 'bloomhost'; f[1 - me] = foe.fac; const g = sim.rangeGame({ seed, factions: f }), x = s => s ? 1040 : 660, A = [], B = [];
  for (const [t, n] of own) A.push(...sim.rangeUnits(g, me, t, x(me), 0, n)); for (const [t, n] of foe.u) B.push(...sim.rangeUnits(g, 1 - me, t, x(1 - me), 0, n));
  if (tur) for (const v of [-50, 50]) B.push(sim.rangeBuilding(g, 1 - me, foe.fac, 'turret', x(1 - me), v));
  g.sides[me].mode = 'attack'; g.sides[1 - me].mode = hold ? 'hold' : 'attack'; const units = B.filter(e => e.kind === 'u'), a0 = val(g, A), b0 = val(g, units);
  const C = A.filter(e => e.type === 'gnatcloud'); // used as a player would: the clouds first (one on each half of the enemy, a third kept back), the army goes in once one has settled
  if (C.length) { g.sides[me].manual = true; C.forEach((c, i) => { if (i < 2) sim.command(g, me, [c.id], 'attack', x(1 - me), i ? 40 : -40); }); }
  for (let i = 0; i < 60 * 75; i++) { sim.rangeStep(g); if (g.sides[me].manual && (C.some(c => c.gc9 || Math.abs(c.u - x(1 - me)) < 170) || C.every(c => c.hp <= 0) || i > 1200)) { g.sides[me].manual = false; for (const c of C) if (!c.gc9) c.gnP6 = 0; } if (i % 60 === 0 && (!A.some(e => e.hp > 0 && e.type !== 'gnatcloud') || !B.some(e => e.hp > 0))) break; }
  return [val(g, A) / a0, val(g, units) / b0, B.some(e => e.hp > 0) ? 0 : 1];
}
// each enemy army at three sizes, so a close fight is among them; the clouds' side spends the same credits on Skitterlings and Chitin Wardens instead
const FOES = [{ n: 'Marines', fac: 'lastfist', u: k => [['rifle', 20 + 10 * k]] }, { n: 'Heavies', fac: 'lastfist', u: k => [['heavy', 6 + 2 * k]] }, { n: 'Artillery+Marines', fac: 'lastfist', u: k => [['artillery', 2 + k], ['rifle', 14 + 6 * k]] }, { n: 'Marksmen+Lancers', fac: 'axiarchs', u: k => [['marksman', 2 + k], ['lancer', 5 + 2 * k]] }];
const OWN = { 'no clouds': [['skitterling', 24], ['bulwark', 4], ['spitter', 4]], '2 clouds': [['skitterling', 13], ['bulwark', 4], ['spitter', 4], ['gnatcloud', 2]] };
const pick = +process.env.PART, N = +(process.env.N || 10);
if (!process.env.PART) { // four parts at once
  const { fork } = require('child_process'); for (let i = 0; i < 4; i++) fork(__filename, process.argv.slice(2), { env: { ...process.env, PART: String(i) } });
} else for (const [tur, hold] of [[0, 0], [1, 1]].slice(process.env.TUR ? 1 : 0)) for (const o in OWN) {
  const F = FOES[pick], out = []; let T = 0;
  for (let k = 0; k < 3; k++) { let w = 0, l = 0, d = 0; for (let s = 0; s < N; s++) { const [a, b, r] = fight(OWN[o], { ...F, u: F.u(tur ? k - 1 : k) }, 100 + s, tur, hold); w += r; l += a; d += 1 - b; } T += l + d; out.push(`${w}/${N} (left ${(l / N * 100).toFixed(0)}, killed ${(d / N * 100).toFixed(0)})`); }
  console.log(`${F.n.padEnd(18)} ${tur ? 'by 2 Turrets' : 'open field  '} ${o.padEnd(10)} ${out.join('  ')}  score ${(T / N / 3 * 100).toFixed(0)}`);
}
