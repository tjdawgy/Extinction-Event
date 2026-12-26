// v3.27 (batch 9d): the blinding Gnatcloud, the varied openings, Normal's fix (src/sim/rework-9d.js). On the real SIM in the Test Range
// (rangeGame) or a match; every number is read from the game's data.
const test = require('node:test');
const assert = require('node:assert');
const { loadSim } = require('./load-sim');
const sim = loadSim();
const K = sim.B9D.gnat;
const range = (f = ['bloomhost', 'lastfist'], seed = 77, rework) => sim.rangeGame({ seed, factions: f, rework });
const step = (g, s) => { for (let i = 0; i < Math.round(s * 60); i++) sim.rangeStep(g); };
const cloud = (g, u, v = 0, side = 0) => sim.rangeUnits(g, side, 'needlewing', u, v, 1)[0];

test('a settled cloud: enemies inside see and shoot half as far; outside, all of it back', () => {
  const g = range(); g.sides[1].mode = 'hold'; const R = sim.rwD(g, 'rifle').range;
  const [m] = sim.rangeUnits(g, 1, 'rifle', 900, 0, 1), [t] = sim.rangeUnits(g, 0, 'bulwark', 900 - R * 0.8, 0, 1), c = cloud(g, 300); g.sides[0].hush = true;
  step(g, 2); assert.ok(t.hp < t.maxHp, 'in reach before the cloud'); assert.ok(!(m.gb9 > g.t));
  g.sides[0].hush = false; c.u = m.u; c.v = m.v; sim.settle9d(g, c); t.dzT = 1e9; step(g, 0.5); const h = t.hp; m.cd = 0; step(g, 3);
  assert.ok(m.gb9 > g.t && t.hp >= h && !sim.acquire(g, m, sim.dim9d(sim.rwD(g, 'rifle')), [t]).best && sim.acquire(g, m, sim.rwD(g, 'rifle'), [t]).best === t, 'blinded: the same target is out of reach'); assert.strictEqual(sim.dim9d(sim.rwD(g, 'rifle')).range, R * K.blind); assert.strictEqual(sim.see9d(g, m), K.blind);
  m.u += K.r * 3; m.holdU = m.u; t.u = m.u - R * 0.8; step(g, 1); const h2 = t.hp; step(g, 2); assert.ok(!(m.gb9 > g.t) && t.hp < h2, 'out of it: full reach');
});
test('sight on a real map: a blinded unit lights half the ground', () => {
  const g = sim.newGame('normal', { seed: 5, map: 'frontier', factions: ['bloomhost', 'lastfist'] }); g.countdown = 0;
  const u = sim.spawnUnit(g, 1, 'rifle', 1500, 0), lit = () => { sim.updateVision(g); return g.fog[1].vis.reduce((a, b) => a + b, 0); };
  const a = lit(); u.gb9 = g.t + 1; const b = lit(); u.hp = 0; const none = lit(); assert.ok((b - none) < (a - none) * 0.4 && b > none, `${a - none} cells, blinded ${b - none}`);
  sim.useMap('classic');
});
test('a Turret and a bunker are blinded, the HQ and melee reach are not', () => {
  const g = range(), T = sim.rangeBuilding(g, 1, 'lastfist', 'turret', 900, 0), G = sim.BDEF.turret.gun[1].range, [t] = sim.rangeUnits(g, 0, 'bulwark', 900 - G * 0.8, 0, 1), c = cloud(g, 900);
  g.sides[1].mode = 'hold'; t.dzT = 1e9; sim.settle9d(g, c); step(g, 1); const h = t.hp; step(g, 2); assert.ok(T.gb9 > g.t && t.hp >= h);
  c.hp = 0; step(g, 2); assert.ok(t.hp < h, 'with the cloud gone it fires again');
  const claw = sim.rwD(g, 'skitterling'); assert.strictEqual(sim.dim9d(claw), claw);
});
test('clouds do not stack: two over one enemy bite as one', () => {
  const bite = n => { const g = range(); g.sides[1].hush = true; const [m] = sim.rangeUnits(g, 1, 'tank', 900, 0, 1); for (let i = 0; i < n; i++) { const c = cloud(g, 900); c.u = 900; c.v = 0; sim.settle9d(g, c); } step(g, 5); return m.maxHp - m.hp; };
  const a = bite(1), b = bite(2); assert.ok(a > 0 && Math.abs(a - b) < 1e-6, `${a} ${b}`); assert.ok(Math.abs(a - 5 * K.dps * sim.DMG.gnat6.vehicle) < K.dps * 0.1);
});
test('it settles for 10 s, stays put, then rests for 15 s', () => {
  const g = range(); g.sides[1].hush = true; sim.rangeUnits(g, 1, 'artillery', 900, 0, 2); const c = cloud(g, 800); g.sides[0].mode = 'attack';
  let t0 = null, t1 = null, t2 = null, t3 = null, at = null;
  for (let i = 0; i < 60 * 45 && t3 === null; i++) { sim.rangeStep(g); const m = c.gc9 ? c.gc9.m : 0; if (m === 1) { if (t0 === null) { t0 = g.t; at = c.u; } if (t1 === null) assert.strictEqual(c.u, at); } else if (m === 2 && t1 === null) t1 = g.t; if (t1 !== null && t2 === null && m !== 2) t2 = g.t; if (t2 !== null && m === 1) t3 = g.t; }
  assert.strictEqual(K.set, 10); assert.strictEqual(K.rest, 15);
  assert.ok(Math.abs(t1 - t0 - K.set) < 0.05 && Math.abs(t2 - t1 - K.rest) < 0.05, `${t0} ${t1} ${t2}`); assert.ok(t3 !== null, 'and settles again');
});
test('splash always hurts it in full; a single shot only while it rests', () => {
  const g = range(), c = cloud(g, 600), cut = K.cut; g.sides[0].hush = true;
  const hit = w => { const h = c.hp; sim.damage(g, c, 10, w, 1); return h - c.hp; }, near = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, `${a} ${b}`);
  sim.settle9d(g, c); near(hit('rifle'), 10 * sim.DMG.rifle.air * (1 - cut)); near(hit('shell'), 10 * sim.DMG.shell.light);
  sim.rest9d(g, c); near(hit('rifle'), 10 * sim.DMG.rifle.air); near(hit('shell'), 10 * sim.DMG.shell.light);
});
test('a player\'s cloud: Attack at a spot flies there and settles, a new order lifts it, Move never settles', () => {
  const g = sim.newGame('normal', { seed: 5, map: 'frontier', factions: ['bloomhost', 'lastfist'] }); g.countdown = 0; sim.directControl(g, 0); const run = s => { for (let i = 0; i < s * 60; i++) sim.update(g, sim.TICK); };
  const c = sim.spawnUnit(g, 0, 'gnatcloud', 1000, 0); assert.ok(sim.command(g, 0, [c.id], 'attack', 1100, 0).ok); run(5);
  assert.strictEqual(c.gc9 && c.gc9.m, 1, 'settled on the spot'); assert.ok(Math.hypot(c.u - 1100, c.v) < 40);
  sim.command(g, 0, [c.id], 'go', 1000, 0); assert.strictEqual(c.gc9.m, 2, 'lifted: it rests'); run(1); assert.ok(c.u < 1099, 'and goes');
  c.gc9 = undefined; sim.command(g, 0, [c.id], 'go', 1200, 0); run(2); assert.ok(!c.gc9); sim.useMap('classic');
});
test('an AI\'s ranged units walk out of an enemy cloud; a player\'s never move by themselves', () => {
  for (const ai of [true, false]) {
    const g = sim.newGame('hard', { seed: 5, map: 'frontier', factions: ['bloomhost', 'lastfist'] }); g.countdown = 0; if (!ai) sim.directControl(g, 1);
    const m = sim.spawnUnit(g, 1, 'heavy', 1500, 0), c = sim.spawnUnit(g, 0, 'gnatcloud', 1500, 0); m.laneV = 0; c.u = m.u; c.v = m.v; sim.settle9d(g, c); let out = false;
    for (let i = 0; i < 60 * 6; i++) { g.sides[1].aiT = 1e9; if (ai) { m.p7 = undefined; g.sides[1].stance = 'hold'; m.holdU = c.u; m.holdV = c.v; } sim.update(g, sim.TICK); if (m.ex7 && m.ex7.gn) out = true; }
    assert.strictEqual(out, ai); if (!ai) assert.ok(Math.hypot(m.u - c.u, m.v - c.v) < K.r);
  }
  sim.useMap('classic');
});
test('b9d off: the old Gnatcloud, no state of the new one', () => {
  const g = range(undefined, 77, { ...sim.rwInit(), b9d: false }); g.sides[1].hush = true; const [m] = sim.rangeUnits(g, 1, 'tank', 900, 0, 1), c = cloud(g, 900); g.sides[0].mode = 'attack'; step(g, 3);
  assert.ok(m.hp < m.maxHp && !c.gc9 && m.gb9 === undefined);
});
