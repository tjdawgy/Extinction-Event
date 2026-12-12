// v3.09 (batch 7b2, Part B): REWORK.b7b2, src/sim/rework-7b2.js. B1: a Classic meteor skips shields and deals 50 + 8% of the
// unit's max health (the giant one the same over its bigger radius); B2: the Lancer's bolt 14 → 12. Off plays v3.08 exactly
// (FP_V308 in tests/determinism.test.js; FP_V309 there too, every switch on).
const test = require('node:test');
const assert = require('node:assert');
const { loadSim, readHtml } = require('./load-sim');
const sim = loadSim();
const game = (on, f = ['axiarchs', 'lastfist']) => { const g = sim.newGame('normal', { seed: 3, factions: f, rework: { b7b2: on, b7c: false, b7d: false } }); /* v3.10: b7c held off (its meteor numbers: tests/rework-7c.test.js); v3.11: b7d too (tests/rework-7d.test.js) */ g.countdown = 0; for (const s of g.sides) s.aiT = 1e9; return g; };

test('the switch: on by default, per game, saved; a v3.08 save (no b7b2 in its record) loads with it off', () => {
  assert.strictEqual(sim.REWORK.b7b2, true); assert.strictEqual(sim.rwInit().b7b2, true);
  const g = sim.newGame('normal', { seed: 5 }); assert.strictEqual(g.rw.b7b2, true);
  const o = JSON.parse(sim.serialize(g, {})); assert.strictEqual(o.rw.b7b2, true);
  assert.strictEqual(sim.deserialize(JSON.stringify(o)).rw.b7b2, true);
  const off = game(false); assert.strictEqual(off.rw.b7b2, false);
  delete o.rw.b7b2; assert.strictEqual(sim.deserialize(JSON.stringify(o)).rw.b7b2, false, 'a v3.08 save plays as v3.08');
});

test('B1: an Axiarch unit with full shields loses health to a meteor, its shields untouched (off: shields first, health kept)', () => {
  for (const t of ['lancer', 'bastion', 'marksman']) { // (a Shardling's parry still negates one hit every 4 s, a meteor's too, as in v3.08)
    const g = game(true), u = sim.spawnUnit(g, 0, t, 900, 0), sh = u.shp, hp = u.hp;
    assert.ok(sh > 0 && sh === u.maxShp, `${t}: full shields`);
    sim.impact7b(g, { u: 900, v: 0, r: sim.EV7B.meteor.r });
    assert.strictEqual(u.shp, sh, `${t}: shields untouched`);
    assert.ok(Math.abs(hp - u.hp - Math.min(hp, 50 + 0.08 * u.maxHp)) < 1e-9, `${t}: health ${hp} -> ${u.hp} (50 + 8% of ${u.maxHp})`);
    const g2 = game(false), u2 = sim.spawnUnit(g2, 0, t, 900, 0);
    sim.impact7b(g2, { u: 900, v: 0, r: sim.EV7B.meteor.r });
    const d = 70 + 0.03 * u2.maxHp;
    assert.ok(Math.abs(u2.maxShp - u2.shp - Math.min(d, u2.maxShp)) < 1e-9 && u2.hp === u2.maxHp - Math.max(0, d - u2.maxShp), `${t} off: v3.08's 70 + 3%, shields first`);
  }
});

test('B1: the formula for every faction (50 + 8% of max health); the giant meteor the same over 3× the radius; an overshield is skipped too', () => {
  const g = game(true, ['lastfist', 'bloomhost']);
  const R = sim.EV7B.meteor.r, big = R * sim.EV7B.meteor.big.mul;
  const us = [['tank', 900, 0], ['skitterling', 910, 10], ['rifle', 900 + R + 20, 0], ['heavy', 900 + big + 10, 0]].map(([t, u, v]) => { const e = sim.spawnUnit(g, 0, t, u, v); e.hp = e.maxHp = Math.max(e.maxHp, 100); return e; });
  sim.impact7b(g, { u: 900, v: 0, r: R });
  assert.ok(Math.abs(us[0].maxHp - us[0].hp - (50 + 0.08 * us[0].maxHp)) < 1e-9, 'a Tank inside');
  assert.ok(us[2].hp === us[2].maxHp, 'outside the small one');
  for (const e of us) e.hp = e.maxHp;
  sim.impact7b(g, { u: 900, v: 0, r: big, big: 1 });
  assert.ok(Math.abs(us[2].maxHp - us[2].hp - (50 + 0.08 * us[2].maxHp)) < 1e-9, 'the giant reaches further, same formula');
  assert.ok(us[3].hp === us[3].maxHp, 'outside the giant');
  const a = game(true), x = sim.spawnUnit(a, 0, 'lancer', 900, 0); x.osh = 30; x.oshT = a.t + 20; const hp = x.hp;
  sim.impact7b(a, { u: 900, v: 0, r: R });
  assert.strictEqual(x.osh, 30, 'an Echo overshield untouched'); assert.ok(x.hp < hp);
});

test('B2: the Lancer fires 12 a bolt with the switch, 14 without; the Codex reads the game default; UDEF untouched', () => {
  assert.strictEqual(sim.rwD(game(true), 'lancer').dmg, 12); assert.strictEqual(sim.rwD(game(false), 'lancer').dmg, 14);
  assert.strictEqual(sim.rwShow(null, 'lancer').dmg, 12); assert.strictEqual(sim.rwShow(game(false), 'lancer').dmg, 14);
  assert.notStrictEqual(sim.UDEF.lancer.dmg, 12);
  for (const t of ['shardling', 'bastion', 'marksman', 'rifle', 'skitterling']) assert.deepStrictEqual(sim.rwD(game(true), t), sim.rwD(game(false), t), `${t} unchanged`);
});

test('the Test Range has the switch', () => {
  assert.match(readHtml(), /const TR_RW = \[\['b7b2', 'Batch 7b2 fixes'\], \['b7c', 'Batch 7c canyon'\], \['b7d', 'Batch 7d isles'\], \['b7e', 'Batch 7e citadel'\], \['b7f', 'Batch 7f open map'\], \['b7f2', 'Batch 7f2 open-map AI'\], \['b7g', 'Batch 7g frontier'\], \['b7h', 'Batch 7h guardians'\]\]/); // v3.18: and 7h's; v3.10: and 7c's; v3.11: and 7d's; v3.13: and 7e's; v3.14: and 7f's; v3.16: and 7f2's; v3.17: and 7g's
});
