// v3.20 (batch 9a, step 1): Dust Basin's crater corners and the left/right leans (src/sim/rework-9a.js, docs/MAPS.md "9a").
const test = require('node:test'), assert = require('node:assert');
const { loadSim } = require('./load-sim'), { loadFast } = require('../audit/sim/fast');
const sim = loadSim();
const game = (map, rw, f = ['axiarchs', 'axiarchs']) => { const g = sim.newGame('hard', { seed: 4, map, factions: f, autoPlayer: true, autoDiff: 'hard', rework: rw }); g.countdown = 0; sim.update(g, sim.TICK); return g; };
const OFF = { b8a: true, b9a: false };

test('Dust Basin: the crater\'s corners by both openings are open with b9a, as a 180° pair; off, the old rim', () => {
  const shut = g => { sim.update(g, sim.TICK); const N = sim.cur().NAV; return Array.from(N.b); };
  const off = shut(game('dustbasin', OFF)), on = shut(game('dustbasin')), n = on.length, opened = [];
  for (let k = 0; k < n; k++) { if (on[k] !== off[k]) { assert.strictEqual(on[k], 0, 'only opens'); opened.push(k); } assert.strictEqual(on[k], on[n - 1 - k], 'still its own image turned 180°'); }
  assert.strictEqual(opened.length, sim.NAV9.dustbasin.length * 2);
  for (const m of ['frontier']) assert.deepStrictEqual(shut(game(m)), shut(game(m, OFF)), `${m}: the same ground`);
});

// (a guard: the old rim passes this scene too; the evidence for the fix is the self-play count, docs/MAPS.md "9a")
test('Dust Basin: a big army through each opening of the crater: nobody is left standing', () => {
  const N = 40, stuck = {};
  for (const side of [0, 1]) {
    const g = game('dustbasin'); g.sides.forEach(s => { s.hush = 1; }); g.ents = g.ents.filter(e => e.kind === 'b'); g.guards = []; g.noStorm = true;
    const { L } = sim.cur(), im = (u, v) => side ? [L - u, -v] : [u, v], us = [];
    for (let i = 0; i < N; i++) { const [u, v] = im(1000 + (i % 8) * 18, -60 + (i / 8 | 0) * 18), x = sim.spawnUnit(g, side, i % 3 ? 'shardling' : 'bastion', u, v); if (x) { x.u = u; x.v = v; us.push(x); } }
    const [tu, tv] = im(1330, -330), at = new Map(us.map(x => [x.id, [x.u, x.v, 0]])); let bad = 0;
    for (let i = 0; i < 60 * 60; i++) { for (const x of us) x.p7 = [tu, tv, 0]; sim.update(g, sim.TICK); g.events.length = 0; if (i % 60 === 0) for (const x of us) { if (x.hp <= 0) continue; const p = at.get(x.id); if (Math.hypot(x.u - p[0], x.v - p[1]) > 8 || !x.moving) at.set(x.id, [x.u, x.v, g.t]); else if (g.t - p[2] > 12) bad++; } }
    stuck[side] = bad;
  }
  assert.deepStrictEqual(stuck, { 0: 0, 1: 0 });
});

test('Axiarch warp-ins look for room the same way from both seats: the east side\'s spots are the west\'s turned (off: both began due east)', () => {
  for (const map of ['frontier', 'dustbasin', 'classic']) for (const on of [true, false]) {
    const g = game(map, on ? undefined : OFF), { L } = (g.field.flat().forEach(f => { f.r = f.R; }), sim.cur()), rot = map !== 'classic', W = [], E = [], h = g.sides[0].hq, S0 = { u: h.u + 100, v: h.v }, S1 = { u: L - S0.u, v: rot ? -S0.v : S0.v }; // a point in each HQ's power field
    for (let k = 0; k < 6; k++) { const a = sim.warpSpot(g, 0, S0.u, S0.v), b = sim.warpSpot(g, 1, S1.u, S1.v); W.push([a.u, a.v]); E.push([L - b.u, rot ? -b.v : b.v]); g.warps.push({ side: 0, type: 'shardling', u: a.u, v: a.v, t0: g.t, end: 1e9 }, { side: 1, type: 'shardling', u: b.u, v: b.v, t0: g.t, end: 1e9 }); }
    const d = Math.max(...W.map((p, i) => Math.hypot(p[0] - E[i][0], p[1] - E[i][1])));
    if (on) assert.ok(d < 0.5, `${map}: ${d.toFixed(1)} apart`); else assert.ok(d > 5, `${map}, off: ${d.toFixed(1)} apart (the lean this batch removed)`);
  }
});

test('seats swapped: the same seed plays the same match turned round, with Axiarchs west or east', () => {
  const S = loadFast(1, {}), at = (west, T) => {
    S.reseed(1); const o = 'lastfist', g = S.newGame('hard', { seed: 3, map: 'frontier', autoPlayer: true, autoDiff: 'hard', factions: west ? ['axiarchs', o] : [o, 'axiarchs'], autoPersona: west ? 'boomer' : 'turtle', persona: west ? 'turtle' : 'boomer' }); g.countdown = 0;
    while (g.t < T) { S.update(g, S.TICK); g.events.length = 0; } const L = S.cur().L;
    return g.ents.map(e => [(e.side === (west ? 0 : 1) ? 'ax ' : 'foe ') + e.type, west ? e.u : L - e.u, west ? e.v : -e.v]).sort((a, b) => a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : a[1] - b[1] || a[2] - b[2]);
  };
  const a = at(true, 60), b = at(false, 60); assert.deepStrictEqual(a.map(x => x[0]), b.map(x => x[0]), 'the same units and buildings');
  a.forEach((x, i) => assert.ok(Math.hypot(x[1] - b[i][1], x[2] - b[i][2]) < 25, `${x[0]} at ${x.slice(1).map(Math.round)} against ${b[i].slice(1).map(Math.round)}`));
});
