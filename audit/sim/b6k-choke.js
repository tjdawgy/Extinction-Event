// Batch 6k (v3.05), Part C: batch 6h's choke and cost check (audit/sim/b6h-choke.js) with b6k off and on (b6hbody on in both;
// the perf scene also with bodies off, the 6h baseline). Every map: 30 mixed units, one move order, 0 stuck after 30 s.
// Batch 6h's description of the scenes follows.
// Batch 6h (v2.98), Part E: unit bodies (b6hbody) in chokes and lanes, and their cost.
//   choke: 30 mixed ground units (10 Skitterlings, 6 Marines, 6 Tanks, 4 Chitin Wardens, 2 Titans, 2 Dreadthorns) under direct
//     control, sent with one move order through each map's narrowest passage (Classic: along its one lane; Two-Lane: across the
//     ridge's only crossing; Three-Lane: through the north wall's gap at the centre node); 30 s later: how many arrived, how many are
//     stuck (still on its move order and moved under 5 px in the last 5 s). Arrived: at its own spot of the move (each unit gets
//     one, spread out; it then holds). b6hbody on and off. No enemy (both AIs idle).
//   perf: a heavy fight in the Test Range (60 Skitterlings + 30 Mites against 40 Last Fist units: 16 Marines, 8 Heavies, 8 Tanks,
//     4 Flame Tanks, 4 Artillery), the SIM's time per tick over 20 s of fighting, b6hbody on and off (b6h on in both); median of
//     the per-run means over --reps runs. Node on this machine, not an iPhone.
//   node audit/sim/b6k-choke.js [--reps 5] [--seeds 3] [--out audit/logs-p1/b6k/chokes.md]
const { loadSim } = require('./load'), fs = require('fs'), path = require('path');
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : d; };
const H = `this.__sim.C6 = { directControl, command, spawnUnit, ctlHold, navShut: (u, v) => NAV.on && navShut(u, v), rangeGame, rangeUnits, rangeStep, TICK, useMap, body6h };`;
const MIX = [['skitterling', 10], ['rifle', 6], ['tank', 6], ['bulwark', 4], ['titan', 2], ['dreadthorn', 2]];
const CH = { classic: { from: [700, 0], to: [1100, 0] }, twolane: { from: [1100, -300], to: [1100, 300] }, threelane: { from: [1150, -420], to: [1150, 60] } };
function choke(map, k6, seed) {
  const S = loadSim(seed, { instrument: H }), C = S.C6; Object.assign(S.REWORK, { b6hbody: true, b6k: k6 });
  const g = S.newGame('hard', { seed, map, factions: ['bloomhost', 'lastfist'] }); g.countdown = 0;
  for (const s of g.sides) s.aiT = 1e9;
  C.directControl(g, 0);
  const [fu, fv] = CH[map].from, [tu, tv] = CH[map].to, us = [];
  let k = 0;
  for (const [t, n] of MIX) for (let i = 0; i < n; i++, k++) { let u = fu + ((k % 6) - 2.5) * 18, v = fv + (Math.floor(k / 6) - 2) * 22; if (C.navShut(u, v)) { u = fu; v = fv; } const e = C.spawnUnit(g, 0, t, u, v); C.ctlHold(e, e.u, e.v); us.push(e); }
  C.command(g, 0, us.map(e => e.id), 'go', tu, tv);
  const hist = [];
  for (let i = 0; i < 60 * 30; i++) { S.update(g, S.TICK); g.events.length = 0; if (i % 60 === 0) hist.push(us.map(e => [e.u, e.v])); }
  const last = hist[hist.length - 5] || hist[0];
  let arrived = 0, stuck = 0;
  us.forEach((e, i) => { if (!e.po || e.po.o !== 'go') arrived++; /* at its own spot of the move: it holds there */ else if (Math.hypot(e.u - last[i][0], e.v - last[i][1]) < 5) stuck++; });
  return { map, k6, arrived, stuck, far: us.length - arrived - stuck };
}
function perf(body, k6, seed, fixed) { // fixed: every unit unkillable, so both runs keep the same 130 units for the whole 20 s (b6k changes how long the swarm lives)
  const S = loadSim(seed, { instrument: H }), C = S.C6;
  const g = C.rangeGame({ seed, factions: ['bloomhost', 'lastfist'], rework: Object.assign({}, S.REWORK, { b6hbody: body, b6k: k6 }) });
  C.rangeUnits(g, 0, 'skitterling', 560, 0, 60); C.rangeUnits(g, 0, 'mite', 600, 0, 30);
  for (const [t, n, u] of [['rifle', 16, 900], ['heavy', 8, 930], ['tank', 8, 980], ['flame', 4, 960], ['artillery', 4, 1150]]) C.rangeUnits(g, 1, t, u, 0, n);
  g.sides[0].mode = 'attack'; g.sides[1].mode = 'hold';
  if (fixed) for (const e of g.ents) if (e.kind === 'u') e.hp = e.maxHp = 1e9;
  for (let i = 0; i < 120; i++) C.rangeStep(g); // warm up (the JIT, the first contact)
  const t0 = process.hrtime.bigint(); let n = 0;
  for (let i = 0; i < 60 * 20; i++) { C.rangeStep(g); n++; }
  const tick = Number(process.hrtime.bigint() - t0) / 1e6 / n;
  // the body pass alone on the state reached (dt 0: it measures every push, moves nothing), 200 calls
  const t1 = process.hrtime.bigint(); for (let i = 0; i < 200; i++) C.body6h(g, 0);
  return { tick, pass: Number(process.hrtime.bigint() - t1) / 1e6 / 200, units: g.ents.filter(e => e.kind === 'u' && e.hp > 0).length };
}
const reps = +arg('reps', '5'), NS = +arg('seeds', '3'), lines = ['# Batch 6k: unit bodies in chokes, and their cost (b6k off and on)', ''];
lines.push(`## Chokes (30 mixed units, one move order, 30 s; ${NS} seeds, 4001-${4000 + NS})`, '', '| map | b6k | arrived | stuck | still on the way |', '|---|---|---|---|---|');
for (const map of ['classic', 'twolane', 'threelane']) for (const k6 of [false, true]) {
  const R = Array.from({ length: NS }, (_, i) => choke(map, k6, 4001 + i));
  lines.push(`| ${map} | ${k6 ? 'on' : 'off'} | ${R.map(r => r.arrived).join(' / ')} | ${R.map(r => r.stuck).join(' / ')} | ${R.map(r => r.far).join(' / ')} |`);
}
lines.push('', `## SIM time per tick, heavy scene (60 Skitterlings + 30 Mites vs 40 Last Fist units), ${reps} runs each`, '', 'Whole tick over 20 s of fighting, and the body pass alone (200 calls on the state reached, dt 0: every pair checked, nothing moved).', '', '| bodies | b6k | ms per tick, each run | median | body pass alone, ms (median) | units left |', '|---|---|---|---|---|---|');
const med = a => a.slice().sort((x, y) => x - y)[a.length >> 1];
const P = { off: [], on: [], k6: [], foff: [], fon: [], fk6: [] };
for (let r = 0; r < reps; r++) { P.off.push(perf(false, false, 5000 + r)); P.on.push(perf(true, false, 5000 + r)); P.k6.push(perf(true, true, 5000 + r)); P.foff.push(perf(false, false, 5000 + r, 1)); P.fon.push(perf(true, false, 5000 + r, 1)); P.fk6.push(perf(true, true, 5000 + r, 1)); }
for (const [k, b, x] of [['off', 'off', 'off'], ['on', 'on', 'off'], ['k6', 'on', 'on']]) lines.push(`| ${b} | ${x} | ${P[k].map(x => x.tick.toFixed(3)).join(', ')} | ${med(P[k].map(x => x.tick)).toFixed(3)} | ${b === 'on' ? med(P[k].map(x => x.pass)).toFixed(3) : '-'} | ${P[k].map(x => x.units).join(', ')} |`);
lines.push('', 'The same scene with every unit unkillable (the same 130 units in every run, the whole 20 s):', '', '| bodies | b6k | ms per tick, each run | median | body pass alone, ms (median) |', '|---|---|---|---|---|');
for (const [k, b, x] of [['foff', 'off', 'off'], ['fon', 'on', 'off'], ['fk6', 'on', 'on']]) lines.push(`| ${b} | ${x} | ${P[k].map(x => x.tick.toFixed(3)).join(', ')} | ${med(P[k].map(x => x.tick)).toFixed(3)} | ${b === 'on' ? med(P[k].map(x => x.pass)).toFixed(3) : '-'} |`);
const fOff = med(P.foff.map(x => x.tick)), fOn = med(P.fon.map(x => x.tick)), fK = med(P.fk6.map(x => x.tick));
lines.push('', `Unkillable: bodies on (b6k off) ${(fOn / fOff * 100 - 100).toFixed(1)}% vs bodies off; b6k on ${(fK / fOff * 100 - 100).toFixed(1)}% vs bodies off (6h target: no more than +25%), ${(fK / fOn * 100 - 100).toFixed(1)}% vs b6k off.`);
const mOff = med(P.off.map(x => x.tick)), mOn = med(P.on.map(x => x.tick)), mK = med(P.k6.map(x => x.tick)), pOn = med(P.on.map(x => x.pass)), pK = med(P.k6.map(x => x.pass));
lines.push('', `Whole tick: bodies on (b6k off) ${(mOn / mOff * 100 - 100).toFixed(1)}% vs bodies off; b6k on ${(mK / mOff * 100 - 100).toFixed(1)}% vs bodies off, ${(mK / mOn * 100 - 100).toFixed(1)}% vs b6k off. Body pass alone (slots6k runs after it, timed in the whole tick): ${pOn.toFixed(3)} ms (b6k off), ${pK.toFixed(3)} ms (b6k on); ${(pK / mOff * 100).toFixed(1)}% of a bodies-off tick (6h target: the bodies cost no more than +25%).`);
const out = arg('out', null); if (out) { fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, lines.join('\n') + '\n'); }
console.log(lines.join('\n'));
