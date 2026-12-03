// v3.05 (batch 6k): the switches-on counterparts of the tests held off with pin6k (tests/load-sim.js). Each checks, with every
// switch on (the new-game default), the intent of the pinned test under batch 6k's rules.
const test = require('node:test');
const assert = require('node:assert');
const { loadSim } = require('./load-sim');

const sim = loadSim(); sim.BREAK.prod.on = false; // as orders-weapons: an HQ shielded by any finished building
const A = sim.ABIL;
const step = (g, secs) => { for (let i = 0; i < Math.round(secs * 30); i++) sim.update(g, 1 / 30); };
const quiet = () => { const g = sim.newGame('normal', { factions: ['axiarchs', 'lastfist'] }); g.countdown = 0; for (const s of g.sides) { s.aiT = 1e9; s.res.c = s.res.e = 9000; } sim.setStance(g, 0, 'hold'); sim.setStance(g, 1, 'hold'); return g; };
const seeAll = g => { for (const f of g.fog) { f.vis.fill(1); f.exp.fill(1); } };
const ready = (g, s = 0) => { for (const k in g.sides[s].ab) g.sides[s].ab[k] = 0; };
const moved = (e, p) => Math.hypot(e.u - p.u, e.v - p.v);
const step2 = (g, secs) => { for (let i = 0; i < Math.round(secs * 60); i++) sim.update(g, sim.TICK); }; // 60 Hz, as split-army

// orders-weapons' "Mass Warp arrivals on Hold stay where they arrive": held b6k off, because with b6k two arrivals set down
// closer than their bodies each take their own spot beside where they arrived (arrival spots) instead of holding the exact
// point. The intent with every switch on: both arrive at the warp point, hold there (a unit that had no hold spot too), never
// on top of each other, and once settled they stay put.
test('Mass Warp counterpart (orders-weapons): arrivals on Hold take their own spots at the warp point and stay put', () => {
  const g = quiet(); assert.ok(sim.rwB6k(g)); step(g, 40); g.t = Math.max(g.t, 200); seeAll(g); ready(g);
  const wp = sim.warpPoint(g, 0);
  const a = sim.spawnUnit(g, 0, 'bastion', 600, 0); // no hold spot (like a unit trained after Hold was set)
  const b = sim.spawnUnit(g, 0, 'lancer', 610, 20); b.holdU = 610; b.holdV = 20; // an old hold spot
  a.cd = b.cd = 1e6;
  assert.ok(sim.useAbility(g, 0, 'mwarp', 605, 10).ok); step(g, A.mwarp.ch + 0.1);
  for (const e of [a, b]) { assert.ok(moved(e, wp) < 60, `${e.type} arrived at the warp point`); assert.ok(e.holdU !== undefined, `${e.type} holds`); }
  step(g, 3); // each settles at its own spot
  for (const e of [a, b]) assert.ok(moved(e, wp) < 80 && Math.hypot(e.u - e.holdU, e.v - e.holdV) < 60, `${e.type} holds by the warp point`);
  const ra = sim.body6hR(a.type), rb = sim.body6hR(b.type);
  assert.ok(Math.hypot(a.u - b.u, (a.v - b.v) * sim.DY) >= ra + rb - sim.BODY6.allow - sim.B6K.dead - 1e-6, 'never on top of each other');
  const pa = { u: a.u, v: a.v }, pb = { u: b.u, v: b.v }; step(g, 15);
  assert.ok(moved(a, pa) < 2 && moved(b, pb) < 2, `both still there after 15 s (${moved(a, pa).toFixed(1)}, ${moved(b, pb).toFixed(1)})`);
});

// split-army's "a squad order moves only that squad": held b6k off, because with b6k the four Marines spawned on one spot each
// take their own arrival spot beside it (up to 25 px aside over 20 seeds) instead of holding the exact spot. The intent with every
// switch on: North attacks along its lane while South holds: it only spreads to its own spots near where it stood, then stays put.
test('split-army counterpart: North attacks along its lane while South holds at its own spots by the start', () => {
  const g = sim.newGame('normal', { map: 'twolane', seed: 7, factions: ['lastfist', 'lastfist'] }); g.countdown = 0; for (const s of g.sides) s.aiT = 1e9;
  g.ents = g.ents.filter(e => e.kind !== 'u'); assert.ok(sim.rwB6k(g));
  try {
    const us = [0, 1, 2, 3].map(() => sim.spawnUnit(g, 0, 'rifle', 470, 0));
    assert.deepStrictEqual(us.map(u => u.lane), [0, 1, 0, 1]);
    assert.ok(sim.giveOrder(g, 0, 'lane', 1, 'hold').ok); assert.ok(sim.giveOrder(g, 0, 'lane', 0, 'attack').ok);
    const s0 = us.map(u => ({ u: u.u, v: u.v })); step2(g, 5); const mid = us.map(u => ({ u: u.u, v: u.v })); step2(g, 10);
    assert.ok(us[0].u > s0[0].u + 250 && us[2].u > s0[2].u + 250, `North pushes (${us[0].u.toFixed(0)})`);
    for (const i of [1, 3]) {
      assert.ok(moved(us[i], s0[i]) < 30, `South holds by its start (${moved(us[i], s0[i]).toFixed(1)})`);
      assert.ok(moved(us[i], mid[i]) < 1, `and stays put (${moved(us[i], mid[i]).toFixed(2)})`);
    }
    assert.ok(moved(us[1], us[3]) > 8, 'the two South Marines stand apart');
  } finally { sim.useMap('classic'); }
});

// regression's "stances: Attack advances, Hold stays put, Retreat returns to the rally flag": held b6k off, because with b6k a unit
// on Hold that overlaps another steps to its own arrival spot (up to 21 px, in 12 of seeds 1-20) instead of freezing on the spot.
// The intent with every switch on: Attack advances; on Hold each stays by where it stood and, once settled (within 1.23 s over seeds
// 1-20), does not move at all;
// Retreat brings them back to the rally flag.
test('regression counterpart: Attack advances, Hold stays by the spot and then still, Retreat returns to the rally flag', () => {
  const S = loadSim(); S.setBalance7b(false); S.BREAK.prod.on = false; const run = (g, s) => { for (let i = 0; i < s * 30; i++) S.update(g, 1 / 30); };
  for (const seed of [1, 2, 3, 4, 5]) {
    const g = S.newGame('normal', { seed }); g.sides[1].aiT = 1e9; assert.ok(S.rwB6k(g));
    const us = [0, 1, 2].map(i => S.spawnUnit(g, 0, 'rifle', 560 + i * 10, 0));
    S.setStance(g, 0, 'attack'); run(g, 3);
    assert.ok(us.every((u, i) => u.u > 560 + i * 10 + 90), `seed ${seed}: moved forward ~38/s`);
    S.setStance(g, 0, 'hold'); const held = us.map(u => ({ u: u.u, v: u.v })); run(g, 2); // settled by 1.23 s at the latest over seeds 1-20
    const h1 = us.map(u => ({ u: u.u, v: u.v })); run(g, 1);
    us.forEach((u, i) => { assert.ok(moved(u, held[i]) < 30, `seed ${seed}: holds by its spot (${moved(u, held[i]).toFixed(2)})`); assert.strictEqual(moved(u, h1[i]), 0, `seed ${seed}: then still`); });
    S.setStance(g, 0, 'retreat'); run(g, 6);
    assert.ok(us.every(u => Math.abs(u.u - S.rallyU(0)) < 110), `seed ${seed}: back at the rally flag`);
    assert.ok(us.every((u, i) => u.u < held[i].u));
  }
});
