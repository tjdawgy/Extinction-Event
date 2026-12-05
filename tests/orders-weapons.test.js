// v2.31 playtest fixes. (1) Units that appear somewhere other than their own building (a warp-in, a Mass Warp arrival,
// Emergency Brood Skitterlings, Cloudwing offspring) follow the army's current orders; on Hold they hold where they arrived
// instead of walking back to the rally flag (arriveOrders). (2) The Gravemantle and the Eventide hit buildings (weapon table
// grav, building 0.5), so they stop and fight at enemy buildings instead of walking to the end of the lane; the Shardstorm
// the same way (storm, building 0.4; its chain still never jumps to a building). (3) Every unit of all three factions has a
// weapon its targeting can use, or is a listed non-combat unit that stays with the army. SIM only (Node).
const test = require('node:test');
const assert = require('node:assert');
const { loadSim } = require('./load-sim');

const sim = loadSim();
sim.BREAK.prod.on = false; // v2.69: these tests shield an HQ with any finished building (the rule before v2.69); tests/base-break.test.js covers the production rule
const U = sim.UDEF, A = sim.ABIL;
const step = (g, secs) => { for (let i = 0; i < Math.round(secs * 30); i++) sim.update(g, 1 / 30); };
const quiet = (f0 = 'axiarchs', f1 = 'lastfist') => { const g = sim.newGame('normal', { factions: [f0, f1] }); g.countdown = 0; for (const s of g.sides) { s.aiT = 1e9; s.res.c = s.res.e = 9000; } sim.setStance(g, 0, 'hold'); sim.setStance(g, 1, 'hold'); return g; };
const finish = (g, s, k) => { assert.ok(sim.tryBuild(g, s, k).ok, k); const b = g.ents.filter(e => e.side === s && e.type === k).at(-1); b.built = true; b.progress = 1; b.hp = b.maxHp; b.shp = b.maxShp; return b; };
const seeAll = g => { for (const f of g.fog) { f.vis.fill(1); f.exp.fill(1); } };
const ready = (g, s = 0) => { for (const k in g.sides[s].ab) g.sides[s].ab[k] = 0; };
const moved = (e, p) => Math.hypot(e.u - p.u, e.v - p.v);

// Non-combat units: no weapon by design; they follow the army (supportSpot) and never walk off on their own
const NON_COMBAT = ['medic', 'drone'];
// Air-only units: their weapon hits aircraft only; they escort their own aircraft or wait behind the front
const AIR_ONLY = ['interceptor'];

// A scene: one unit of side 0 on Attack walks toward a single enemy target (a building, or a unit it can hit) on the lane line
function walkUp(type, kind) {
  const d = U[type], g = sim.newGame('normal', { factions: [d.fac || 'lastfist', 'lastfist'] }); g.countdown = 0;
  for (const s of g.sides) s.aiT = 1e9;
  sim.setStance(g, 1, 'hold'); sim.setStance(g, 0, 'attack');
  let t;
  if (kind === 'b') { t = finish(g, 1, 'refinery'); t.v = 0; t.hp = t.maxHp = 1e6; }
  else { t = sim.spawnUnit(g, 1, d.hitsGround === false ? 'aircraft' : 'tank', 1300, 0); t.holdU = 1300; t.holdV = 0; t.cd = 1e9; t.hp = t.maxHp = 1e6; }
  const u = sim.spawnUnit(g, 0, type, t.u - 500, 0); u.laneV = 0; u.hp = u.maxHp = 1e7;
  for (let i = 0; i < 30 * 35; i++) { sim.update(g, 1 / 30); seeAll(g); }
  return { dealt: 1e6 - t.hp, past: u.u > t.u + 20, u, t };
}

test('the Gravemantle and the Eventide attack an enemy unit and an enemy building in range, and stop to fight (v2.30 walked past buildings)', () => {
  assert.ok(sim.DMG.grav.building > 0 && sim.DMG.grav.air === 0, 'grav: ground units and buildings, never aircraft');
  for (const type of ['gravemantle', 'eventide']) {
    for (const kind of ['u', 'b']) {
      const r = walkUp(type, kind);
      assert.ok(r.dealt > 0, `${type} damages the enemy ${kind === 'b' ? 'building' : 'unit'} (${r.dealt.toFixed(0)})`);
      assert.ok(!r.past && !r.u.moving, `${type} stopped at the ${kind === 'b' ? 'building' : 'unit'} (at ${r.u.u.toFixed(0)}, target ${r.t.u.toFixed(0)})`);
    }
  }
  // the aura and the pulse still work on top
  const g = quiet(); seeAll(g);
  const gm = sim.spawnUnit(g, 0, 'gravemantle', 800, 0), ev = sim.spawnUnit(g, 0, 'eventide', 1200, 0); gm.cd = ev.cd = 1e6; ev.pulseCd = 0;
  const r = sim.spawnUnit(g, 1, 'rifle', 860, 0), r2 = sim.spawnUnit(g, 1, 'rifle', 1300, 0); r2.holdU = 1300; r2.holdV = 0;
  step(g, 0.2); assert.ok(r.slowT > g.t && r.slow > 0, 'the slow aura'); assert.ok(r2.u < 1300, 'the pull pulse');
});

test('the Shardstorm stops at buildings and hits them weakly; its chain never jumps to a building', () => {
  const r = walkUp('shardstorm', 'b'); assert.ok(r.dealt > 0 && !r.past, `it fights the building (${r.dealt.toFixed(0)})`);
  const g = quiet(); seeAll(g);
  const s = sim.spawnUnit(g, 0, 'shardstorm', 800, 0); s.cd = 1e6;
  const b = finish(g, 1, 'refinery'); b.u = 940; b.v = 0;
  const x = sim.spawnUnit(g, 1, 'rifle', 900, 0); x.hp = x.maxHp = 1e5;
  const hit = sim.chainBeam(g, s, x, U.shardstorm);
  assert.ok(!hit.includes(b) && b.hp === b.maxHp, 'no jump to the building');
});

test('every unit of all three factions has a weapon its targeting can use, or is a listed non-combat unit', () => {
  const direct = d => d.melee || d.beam || d.weapon === 'flame' || d.weapon === 'shell' || d.lob; // no projectile speed needed
  for (const type of sim.UNIT_ORDER) {
    const d = U[type];
    if (!d.weapon) { assert.ok(NON_COMBAT.includes(type), `${type} has no weapon and is not a listed non-combat unit`); continue; }
    assert.ok(!NON_COMBAT.includes(type), `${type} is listed as non-combat but has a weapon`);
    const T = sim.DMG[d.weapon]; assert.ok(T, `${type}: weapon table ${d.weapon}`);
    assert.ok(d.dmg > 0 && d.cd > 0 && d.range > 0, `${type}: damage, cooldown and range`);
    assert.ok(direct(d) || sim.PSPEED[d.weapon] > 0, `${type}: projectile speed for ${d.weapon}`);
    if (d.hitsAir) assert.ok(T.air > 0, `${type} hits aircraft by its table`);
    if (AIR_ONLY.includes(type)) { assert.ok(d.hitsGround === false && T.air > 0, `${type}: air only`); continue; }
    assert.ok(d.hitsGround !== false, `${type} hits ground`);
    assert.ok(['light', 'heavy', 'vehicle'].every(a => T[a] > 0), `${type} can hurt every ground armor`);
    assert.ok(T.building > 0, `${type} can hurt buildings, so enemy buildings stop it`);
  }
});

// v3.09 (batch 7b2): the Emergency Brood part of the v2.31 test (its Cloudwing half went with batch 6i's roster; at v3.08 the test held
// batch 6g and 6h off: with 6g an enemy Tank shot by a Cloudwing pulls back and the offspring follow it)
test('Emergency Brood Skitterlings on Hold stay where they appear (spread by their bodies); on Attack the next brood advances', () => {
  const g = quiet('bloomhost', 'lastfist'); seeAll(g); ready(g);
  assert.ok(sim.useAbility(g, 0, 'brood', 700, 0).ok); step(g, A.brood.delay + 0.1);
  const brood = g.ents.filter(e => e.side === 0 && e.tSrc === 'brood'); assert.strictEqual(brood.length, A.brood.n);
  // with unit bodies (6h) a clump spreads to its own spots (up to about 30 px), then stands; the rally point is hundreds of px away
  const at = brood.map(e => ({ u: e.u, v: e.v })); step(g, 6); const mid = brood.map(e => ({ u: e.u, v: e.v })); step(g, 4);
  brood.forEach((e, i) => assert.ok(moved(e, at[i]) < 40, `brood ${i} moved ${moved(e, at[i]).toFixed(1)} (v2.30 walked to the rally flag)`));
  brood.forEach((e, i) => assert.ok(moved(e, mid[i]) < 2, `brood ${i} still moving after 6 s (${moved(e, mid[i]).toFixed(1)})`));
  sim.setStance(g, 0, 'attack'); ready(g); assert.ok(sim.useAbility(g, 0, 'brood', 600, 0).ok); step(g, A.brood.delay + 0.1);
  const b2 = g.ents.filter(e => e.side === 0 && e.tSrc === 'brood' && e.hp > 0 && e.holdU === undefined); assert.ok(b2.length > 0);
  const u0 = b2.map(e => e.u); step(g, 3); assert.ok(b2.every((e, i) => e.u > u0[i] + 20), 'on Attack they advance');
});
