// v2.88 (the Bloomhost swarm pass, faction rework batch 5b): broods (one Skitterling order hatches four), swarm surge (Bloomhost
// ground units faster in numbers), kill frenzy (faster attacks after an enemy dies nearby), Spitter quill volleys (aircraft
// first, 1.5× to them) and Needlewings at aircraft, behind REWORK.b5b (per game, g.rw.b5b). Played on Test Range games and
// short matches (the real SIM).
const test = require('node:test');
const assert = require('node:assert');
const { loadSim } = require('./load-sim');

test('definitions: the batch\'s Skitterling and Spitter (UDEF untouched)', () => {
  const s = loadSim();
  const on = s.rangeGame({ factions: ['bloomhost', 'lastfist'] });
  const sk = s.rwD(on, 'skitterling'); assert.ok(sk.hp === s.B9C.unit.skitterling.hp /* v3.25: batch 9c's */ && sk.brood.n === 4 && sk.brood.time === 6 && sk.swarm && s.UDEF.skitterling.hp !== 50);
  const sp = s.rwD(on, 'spitter'); assert.ok(sp.quill && sp.weapon === 'quill' && sp.range === 150 && sp.hitsAir && sp.preferAir && sp.corrode && s.UDEF.spitter.weapon === 'acid');
  assert.strictEqual(s.DMG.quill.air, 1.5); assert.strictEqual(s.DMG.quill.light, s.DMG.acid.light);
  assert.strictEqual(s.rangeUnit(on, 0, 'skitterling', 500, 0).hp, s.B9C.unit.skitterling.hp);
});

test('kill frenzy: an enemy unit dying within 120 makes nearby Bloomhost units attack 30% faster for 4 s; refreshed, never stacked', () => {
  const s = loadSim();
  const g = s.rangeGame({ factions: ['bloomhost', 'lastfist'] });
  const near = s.rangeUnit(g, 0, 'spitter', 500, 0), far = s.rangeUnit(g, 0, 'spitter', 300, 0), air = s.rangeUnit(g, 0, 'needlewing', 520, 20);
  const A = s.rangeUnit(g, 1, 'rifle', 560, 0), B = s.rangeUnit(g, 1, 'rifle', 560, 20); g.sides[1].hush = true; g.sides[0].hush = true;
  s.kill(g, A, 0);
  assert.ok(near.kfT === g.t + 4 && air.kfT === g.t + 4 && !far.kfT, 'within 120, aircraft too');
  const k0 = near.kfS; for (let i = 0; i < 60; i++) s.update(g, s.TICK);
  s.kill(g, B, 0); assert.ok(Math.abs(near.kfT - (g.t + 4)) < 1e-9 && near.kfS === k0, 'refreshed (the pulse is the first start)');
  near.cd = 1; g.sides[0].hush = false; const t0 = g.t; s.updateUnit(g, near, [], 0.1); assert.ok(Math.abs(near.cd - (1 - 0.13)) < 1e-9, 'cooldown runs 1.3× (not 1.69×)');
  far.cd = 1; s.updateUnit(g, far, [], 0.1); assert.ok(Math.abs(far.cd - 0.9) < 1e-9, 'not in frenzy');
});
