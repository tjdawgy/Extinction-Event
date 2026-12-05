// Signature buildings, batch 2 (v2.33, docs/SIGNATURE_BUILDINGS.md section 3): the Bloomhost Brood Mound (Mites through the
// temporary-unit system: 2 at T1 and 3 at T2 every 20 s, 30 s life, at most 10, no node capture, no Salvage, the T3 acid
// burst on a kill only and never on buildings) and the Rootheart (creep 1.5× faster and farther; lost, creep returns to normal).
// The Mite clutches, the Rootheart's slow, regen and snare, and saves: tests/switches-on-6c.test.js, tests/switches-on-6h.test.js;
// the minimal AI: tests/switches-on-7a.test.js. SIM only (Node).
const test = require('node:test');
const assert = require('node:assert');
const { loadSim } = require('./load-sim');

const sim = loadSim(); sim.setMech7c(false); // v2.43: these tests pin the v2.32-v2.34 signature rules (regular pads, both at once) and v2.42 nodes; tests/polish.test.js covers the signature pad (MECH7C)
 sim.setBalance7b(false); // v2.42: these tests pin the mechanics at v2.41's numbers (the phase 7b layer off; tests/strategy.test.js covers it)
const U = sim.UDEF, M = sim.MOUND, R = sim.ROOT, C = sim.CREEP, MID = sim.L / 2;
const step = (g, secs) => { for (let i = 0; i < Math.round(secs * 30); i++) sim.update(g, 1 / 30); };
const quiet = (f0 = 'bloomhost', f1 = 'lastfist') => { const g = sim.newGame('normal', { factions: [f0, f1] }); g.countdown = 0; g.t = 30; for (const s of g.sides) { s.aiT = 1e9; s.res.c = s.res.e = 9000; } sim.setStance(g, 0, 'hold'); sim.setStance(g, 1, 'hold'); return g; };
const put = (g, s, t, u, v = 0) => { const e = sim.spawnUnit(g, s, t, u, v); e.holdU = u; e.holdV = v; return e; };
const seeAll = g => { for (const f of g.fog) { f.vis.fill(1); f.exp.fill(1); } };
const fin = (g, s, type) => { const r = sim.tryBuild(g, s, type); assert.ok(r.ok, r.msg); const b = g.ents.filter(e => e.side === s && e.type === type).at(-1); b.built = true; b.progress = 1; b.hp = b.maxHp; return b; };
const mites = (g, s = 0) => g.ents.filter(e => e.type === 'mite' && e.side === s && e.hp > 0);

test('the Brood Mound and Rootheart: Larva Pit cost, time, HP and upgrades; the Mite: 40% of a Skitterling\'s HP and damage, 120% speed, free and untrainable', () => {
  const B = sim.BDEF_BH;
  for (const k of ['sigA', 'sigB']) assert.deepStrictEqual([B[k].cost, B[k].time, B[k].hp, B[k].up], [B.barracks.cost, B.barracks.time, B.barracks.hp, B.barracks.up], k);
  assert.deepStrictEqual([B.sigA.name, B.sigB.name], ['Brood Mound', 'Rootheart']);
  const m = U.mite, sk = U.skitterling;
  assert.deepStrictEqual([m.hp, m.dmg, m.speed, m.cost.c, m.cost.e, m.hitsAir, m.melee, m.fac], [sk.hp * 0.4, sk.dmg * 0.4, sk.speed * 1.2, 0, 0, false, true, 'bloomhost']);
  assert.ok(sim.DMG.claw.building > 0, 'targets ground units and buildings');
  // completeness: in the unit tables like every other unit, but never on the Train tab
  assert.ok(sim.UNIT_ORDER.includes('mite') && sim.PLURAL.mite === 'Mites' && sim.GROUP_OF.mite === 'inf' && sim.SIGHT.mite > 0);
  const g = quiet(); const mo = fin(g, 0, 'sigA'); mo.tier = 3;
  assert.ok(!sim.canTrain(g, 0, 'mite'), 'never trained'); assert.strictEqual(sim.tryTrain(g, 0, 'mite').ok, false);
});

test('Mites follow the army\'s orders, can\'t capture nodes and give no Salvage, Salvage Yard or not; Emergency Brood keeps its own cap', () => {
  const g = quiet('bloomhost', 'lastfist'); seeAll(g); fin(g, 0, 'sigA'); step(g, M.every + 0.1);
  assert.ok(mites(g).every(e => e.holdU !== undefined), 'on Hold they hold where they hatched');
  // capture: Mites alone never move a node
  const n = g.nodes[1]; for (let i = 0; i < 4; i++) { const e = put(g, 0, 'mite', n.u + i * 5, i * 8); e.temp = g.t + 99; e.tSrc = 'mite'; }
  step(g, 5); assert.strictEqual(n.prog, 0); assert.strictEqual(n.owner, null);
  // Salvage: Last Fist with a T3 Salvage Yard kills Mites next to its own units
  const y = fin(g, 1, 'sigA'); y.tier = 3; put(g, 1, 'rifle', n.u + 40);
  const c0 = g.sides[1].salv.tot; for (const e of mites(g)) sim.kill(g, e, 1);
  assert.strictEqual(g.sides[1].salv.tot, c0, 'no Salvage from Mites'); assert.strictEqual(g.sides[1].od, 0, 'and no Overdrive');
  // Emergency Brood's cap (TEMP.max) doesn't count Mites
  for (let i = 0; i < 9; i++) { const e = put(g, 0, 'mite', 300 + i * 4); e.temp = g.t + 99; e.tSrc = 'mite'; }
  g.sides[0].hq.tier = 2; for (const k in g.sides[0].ab) g.sides[0].ab[k] = 0;
  const sk0 = g.ents.filter(e => e.type === 'skitterling' && e.temp).length;
  assert.ok(sim.useAbility(g, 0, 'brood', 400, 0).ok); step(g, sim.ABIL.brood.delay + 0.2);
  assert.strictEqual(g.ents.filter(e => e.type === 'skitterling' && e.temp).length - sk0, sim.ABIL.brood.n, 'a full brood despite 9 Mites');
});

test('the T3 acid burst: a killed Mite bursts (enemy ground units only, never buildings); an expiring one never does; below T3 none', () => {
  const g = quiet(); seeAll(g); const mo = fin(g, 0, 'sigA'); mo.tier = 3;
  const mk = u => { const e = put(g, 0, 'mite', u); e.temp = g.t + 30; e.tSrc = 'mite'; e.cd = 1e6; return e; }; // passive: only the burst counts
  const foe = put(g, 1, 'tank', MID + 20); foe.hp = foe.maxHp = 1e4; const air = put(g, 1, 'aircraft', MID + 10); air.hp = air.maxHp = 1e4; foe.cd = air.cd = 1e6; // passive too (v2.38: the Tank sometimes shot the Mite before it could expire, a flaky test)
  const pad = g.sides[1].slots.findIndex(x => !x); sim.tryBuild(g, 1, 'refinery', pad); const ref = g.ents.find(e => e.side === 1 && e.type === 'refinery'); ref.built = true; ref.hp = ref.maxHp;
  const m1 = mk(MID); sim.kill(g, m1, 1);
  const hit = 1e4 - foe.hp; assert.ok(Math.abs(hit - U.mite.dmg * M.burst * sim.DMG.miteacid.vehicle) < 1e-9, `burst ${hit}`);
  assert.strictEqual(air.hp, 1e4, 'never aircraft'); assert.ok(g.fx.some(f => f.k === 'acidburst'), 'the green burst');
  // a building next to a bursting Mite: untouched
  const m2 = mk(ref.u); const rh = ref.hp; sim.kill(g, m2, 1); assert.strictEqual(ref.hp, rh, 'never buildings');
  // expiry: no burst
  const m3 = mk(MID); m3.temp = g.t + 0.05; const h0 = foe.hp, fx0 = g.fx.filter(f => f.k === 'acidburst');
  step(g, 0.2); assert.ok(m3.hp <= 0 && m3.expired); assert.strictEqual(foe.hp, h0, 'no burst on expiry');
  assert.ok(g.fx.filter(f => f.k === 'acidburst').every(f => fx0.includes(f)), 'and no new burst effect');
  mo.tier = 2; const m4 = mk(MID); const h1 = foe.hp; sim.kill(g, m4, 1); assert.strictEqual(foe.hp, h1, 'T2: no burst');
});

test('Rootheart T1: creep spreads 1.5× faster and reaches 1.5× farther; lost, it returns to its normal reach by the usual recede', () => {
  const run = rh => { const g = quiet(); fin(g, 0, 'barracks'); if (rh) fin(g, 0, 'sigB'); step(g, 5); return g; };
  const a = run(false), b = run(true), hq = g => g.creep[0].find(p => p.k === 'b' + g.sides[0].hq.id);
  assert.ok(Math.abs(hq(b).r / hq(a).r - R.grow) < 0.05, `growth ${hq(b).r} vs ${hq(a).r}`);
  assert.strictEqual(hq(a).R, C.hiveR); assert.strictEqual(hq(b).R, C.hiveR * R.reach);
  const g = run(true); step(g, 90); assert.ok(Math.abs(hq(g).r - C.hiveR * R.reach) < 1e-6, 'reaches 1.5× farther');
  sim.kill(g, g.ents.find(e => e.type === 'sigB'), 1); step(g, 1);
  assert.strictEqual(hq(g).R, C.hiveR, 'normal reach again'); assert.ok(Math.abs(hq(g).r - (C.hiveR * R.reach - C.recede)) < 0.5, 'receding at the usual rate');
  step(g, 30); assert.strictEqual(hq(g).r, C.hiveR, 'back to normal');
});
