// v3.24 (batch 9c, step 1, docs/CONTROLS.md, src/sim/fix-tap.js): once a tapped target is dead or gone, the units that were after it stay
// and guard the spot they are at; they never go back to where they started or to the base. The browser side: controls-refine-ui.test.js.
const test = require('node:test');
const assert = require('node:assert');
const { loadSim, pin } = require('./load-sim');
const sim = loadSim();
test.afterEach(() => sim.useMap('classic'));
const D = (e, x, y) => Math.hypot(e.u - x, e.v - y), LEASH = sim.B8A.leash;
function quiet(fac = 'lastfist', foe = 'lastfist') {
  const g = sim.newGame('normal', { seed: 5, map: 'classic', factions: [fac, foe] });
  g.countdown = 0; for (const s of g.sides) { s.aiT = 1e9; s.stance = 'hold'; }
  sim.directControl(g, 0); return g;
}
const step = (g, secs, each) => { for (let i = 0; i < Math.round(secs * 60); i++) { for (const s of g.sides) s.aiT = 1e9; if (each) each(); sim.update(g, sim.TICK); g.events.length = 0; } };
const squad = (g, type, u, v, n) => Array.from({ length: n }, (_, i) => { const e = sim.spawnUnit(g, 0, type, u + i * 14, v + (i - (n - 1) / 2) * 24); e.hp = e.maxHp = 1e6; return e; });
const foe = (g, type, u, v, hp = 60) => { const e = sim.spawnUnit(g, 1, type, u, v); e.holdU = u; e.holdV = v; e.hp = e.maxHp = hp; return e; };
function building(g, u, v) { // an enemy Refinery with a Turret beside it, in the open
  g.sides[1].res.c = 1e6; const put = (t, x, y) => { let k = 0; while (!sim.tryBuild(g, 1, t, k).ok && k < 8) k++; const b = g.ents.filter(e => e.side === 1 && e.type === t).pop(); b.built = true; b.progress = 1; b.u = x; b.v = y; return b; };
  const T = put('refinery', u, v), gun = put('turret', u + 60, v); T.hp = 300; gun.hp = gun.maxHp = 1e6; return T;
}
const kill = (g, T) => { let i = 0; for (; i < 60 * 60 && T.hp > 0; i++) { for (const s of g.sides) s.aiT = 1e9; sim.update(g, sim.TICK); g.events.length = 0; } assert.ok(T.hp <= 0, 'the target is dead'); };

for (const [fac, type] of [['lastfist', 'rifle'], ['lastfist', 'titan'], ['bloomhost', 'skitterling'], ['bloomhost', 'razor6'], ['axiarchs', 'riftstalker'], ['axiarchs', 'bastion']]) {
  test(`a tapped building under a Turret dies: ${type}s stay and guard that spot`, () => {
    const g = quiet(fac), T = building(g, 1000, 0), us = squad(g, type, 700, 0, 4); sim.updateVision(g);
    assert.ok(sim.command(g, 0, us.map(e => e.id), 'target', T.id).ok); kill(g, T);
    const at = us.map(e => [e.u, e.v]); let far = 0; step(g, 15, () => us.forEach((e, i) => { far = Math.max(far, D(e, ...at[i])); }));
    for (const e of us) { assert.strictEqual(e.po.o, 'hold'); assert.ok(e.po.g, 'guarding'); }
    us.forEach((e, i) => assert.ok(D(e, ...at[i]) < LEASH + 20, `ends ${D(e, ...at[i]).toFixed(0)} from where it fought`));
    assert.ok(us.every((e, i) => e.u > at[i][0] - 60), 'none went back toward its base');
    assert.ok(far < LEASH + 40, `never further than the leash (${far.toFixed(0)})`);
  });
}
test('a tapped building dies: off (v3.23), the group ran back out of the Turret\'s reach', pin(['fixTap'], () => {
  const g = quiet(), T = building(g, 1000, 0), us = squad(g, 'titan', 700, 0, 4); sim.updateVision(g);
  sim.command(g, 0, us.map(e => e.id), 'target', T.id); kill(g, T); const at = us.map(e => e.u); step(g, 12);
  assert.ok(us.every((e, i) => e.u < at[i] - 30));
}));
test('a tapped unit dies: they stay, fight what comes near, follow it no further than the leash and return to that spot', () => {
  const g = quiet(), us = squad(g, 'tank', 700, 0, 3), T = foe(g, 'rifle', 940, 0); sim.updateVision(g);
  assert.ok(sim.command(g, 0, us.map(e => e.id), 'target', T.id).ok); kill(g, T); step(g, 2);
  const spot = us.map(e => [e.holdU, e.holdV]); us.forEach((e, i) => assert.ok(D(e, ...spot[i]) < 15));
  // a runner passes just out of their range, away from the base: followed, on the leash
  const R = foe(g, 'rifle', us[2].u + 60, 0, 1e6); let far = 0, shot = false;
  step(g, 14, () => { R.u += 40 / 60; R.holdU = R.u; R.holdV = R.v; us.forEach((e, i) => { far = Math.max(far, D(e, ...spot[i])); if (e.tgt === R.id) shot = true; }); });
  assert.ok(shot, 'they fought it'); assert.ok(far > 30, `and followed (${far.toFixed(0)})`); assert.ok(far < LEASH + 25, `on the leash (${far.toFixed(0)})`);
  R.hp = 0; R.dead = true; g.ents = g.ents.filter(e => e !== R); step(g, 14);
  us.forEach((e, i) => assert.ok(D(e, ...spot[i]) < 25, `back at that spot (${D(e, ...spot[i]).toFixed(0)})`));
});
test('a target lost to fog: on to where it was last seen, fighting on the way, and guard there', () => {
  const g = quiet(), us = squad(g, 'tank', 600, 0, 3), T = foe(g, 'rifle', 800, 0, 1e6); sim.updateVision(g);
  assert.ok(sim.command(g, 0, us.map(e => e.id), 'target', T.id).ok); step(g, 0.2);
  const seen = T.u; T.u = T.holdU = 1250; step(g, 0.2); assert.ok(!sim.visibleTo(g, 0, T), 'out of sight');
  const mid = foe(g, 'rifle', 800, 60, 60); step(g, 20);
  assert.ok(mid.hp <= 0, 'what they met on the way was fought');
  for (const e of us) { assert.strictEqual(e.po.o, 'hold'); assert.ok(e.po.g); assert.ok(e.u > 600 && D(e, seen, 0) < sim.UDEF.tank.range + 60, `by where it was last seen (${e.u.toFixed(0)}, ${e.v.toFixed(0)})`); }
  const at = us.map(e => [e.u, e.v]); step(g, 10); us.forEach((e, i) => assert.ok(D(e, ...at[i]) < 20, 'and stays'));
});
test('a target that burrows or is taken out of the fight is let go; one that shows itself again on the way is taken up again', () => {
  const g = quiet(), us = squad(g, 'tank', 600, 0, 2), T = foe(g, 'rifle', 900, 0, 1e6); sim.updateVision(g);
  assert.ok(sim.command(g, 0, us.map(e => e.id), 'target', T.id).ok, 'in sight'); step(g, 0.1);
  T.gone = 1; step(g, 1); assert.ok(us.every(e => e.po.o === 'target'), 'on to the spot'); T.gone = 0; step(g, 0.1); assert.ok(us.every(e => e.po.o === 'target' && e.po.id === T.id));
  T.gone = 1; step(g, 14); for (const e of us) { assert.strictEqual(e.po.o, 'hold'); assert.ok(e.po.g && e.u > 600); }
});
test('a Riftstalker\'s strike that runs out of targets: the player\'s stays where it struck; off, and an AI\'s, it blinks back', () => {
  const run = (fix, direct) => {
    const g = sim.newGame('normal', { seed: 5, map: 'classic', factions: ['axiarchs', 'lastfist'], rework: { fixTap: fix } }); g.countdown = 0; for (const s of g.sides) { s.aiT = 1e9; s.stance = 'hold'; }
    if (direct) sim.directControl(g, 0);
    const e = sim.spawnUnit(g, 0, 'riftstalker', 800, 0); e.rsH = 1; e.rsC = 9; e.fu = 700; e.fv = 0; e.holdU = 800; e.holdV = 0; if (direct) e.po = { o: 'hold', g: 1 };
    sim.updateVision(g); step(g, 1.5); return [e.u, e.rsH];
  };
  assert.ok(run(true, true)[0] > 780 && !run(true, true)[1]); assert.ok(run(false, true)[0] < 780); assert.deepStrictEqual(run(true, false), run(false, false), 'an AI side plays the same either way');
});
test('the Test Range has the switch; a match keeps it', () => {
  const g = sim.newGame('normal', { seed: 1, rework: { fixTap: false } }); assert.strictEqual(sim.rwFixTap(g), false); assert.strictEqual(sim.rwFixTap(sim.deserialize(sim.serialize(g, {}))), false);
  assert.ok(sim.rwFixTap(sim.newGame('normal', { seed: 1 }))); assert.match(require('fs').readFileSync(require('path').join(__dirname, '../src/ui/testrange.js'), 'utf8'), /\['fixTap', 'Tap-target fix'\]/);
});
