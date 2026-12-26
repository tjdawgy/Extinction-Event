// v3.25 (batch 9c): the balance pass (src/sim/rework-9c.js, docs/BALANCE_AUDIT.md section 31). Every expected number is read from B9C, so a
// later change of a number needs no change here. Off = v3.24: tests/determinism.test.js and tests/slow/determinism-v324.test.js.
const test = require('node:test'), assert = require('node:assert');
const { loadFast } = require('../audit/sim/fast');
const S = loadFast(1, { keys: false, exports: ['B9C', 'rwB9c', 'rwD0', 'rwShow', 'trainCost', 'unitCost6', 'damage', 'DMG', 'gun9c', 'bTime9c', 'mnd9c', 'MOUND', 'BEACON', 'SALVAGE', 'b6Yard', 'mkBunker', 'BUNKER', 'mkBuilding', 'updateBuilding', 'updateMounds', 'beaconAnchor', 'bdOf', 'BD', 'BDEF', 'navShut', 'hurt6g', 'LANE_V', 'spawnUnit', 'FAST', 'BDEF_BH', 'BDEF_AX', 'hpMul', 'rifle9c', 'AI9C', 'roster9c', 'ROSTER9', 'aiDiff', 'popCap'] });
S.FAST.on = false; // both kinds of game side by side
const game = (on, o = {}) => { S.reseed(1); const g = S.newGame('hard', { seed: 5, map: o.map || 'classic', autoPlayer: true, autoDiff: 'hard', factions: o.f || ['lastfist', 'axiarchs'], rework: { b9c: on, b9d: false } }); g.countdown = 0; return g; };
S.REWORK.b9d = false; // v3.27: 9c's numbers as 9c left them; batch 9d's are checked in tests/rework-9d-balance.test.js
const B = S.B9C;

test('units: with the switch on they fight, cost and spawn with B9C\'s numbers, and the cards show the same; off, v3.24\'s', () => {
  const on = game(true), off = game(false);
  for (const t in B.unit) {
    const n = B.unit[t], d1 = S.rwD0(on, t), d0 = S.rwD0(off, t), card = S.rwShow(on, t), u = S.spawnUnit(on, 0, t, 300, 0), v = S.spawnUnit(off, 0, t, 300, 0);
    for (const k in n) { assert.deepStrictEqual(d1[k], n[k], `${t}.${k}`); assert.deepStrictEqual(card[k], n[k], `${t}.${k} on its card`); assert.notDeepStrictEqual(d0[k], n[k], `${t}.${k} is a change`); }
    if (n.hp) { assert.strictEqual(u.maxHp, n.hp); assert.strictEqual(u.hp, n.hp); assert.strictEqual(v.maxHp, d0.hp); }
    if (n.shp) { assert.strictEqual(u.maxShp, n.shp); assert.strictEqual(v.maxShp, d0.shp); }
    if (n.cost) assert.deepStrictEqual(S.unitCost6(on, t), n.cost);
  }
});
test('against buildings: only the listed weapons, only buildings, only with the switch', () => {
  const hit = (g, w, e) => { const h = e.hp + (e.shp || 0); S.damage(g, e, 20, w, 1); return h - e.hp - (e.shp || 0); };
  for (const on of [true, false]) {
    const g = game(on), b = S.mkBuilding(g, 0, 'barracks', 0); b.built = true; b.hp = b.maxHp; g.ents.push(b);
    for (const w of ['rifle', 'claw', 'blade', 'rocket', 'cannon']) { const m = on && B.vsB[w] !== undefined ? B.vsB[w] : S.DMG[w].building; assert.ok(Math.abs(hit(g, w, b) - 20 * m) < 1e-6, `${w} ${on}`); }
    const u = S.spawnUnit(g, 0, 'tank', 300, 0); assert.ok(Math.abs(hit(g, 'rifle', u) - 20 * S.DMG.rifle.vehicle) < 1e-6);
  }
});
test('the HQ gun\'s damage by tier and the Turret\'s build time', () => {
  const on = game(true), off = game(false);
  for (const t of [1, 2, 3]) { const gun = S.BDEF.hq.gun[t]; if (B.hqGun) assert.strictEqual(S.gun9c(on, { type: 'hq', tier: t }, gun).dmg, B.hqGun[t]); assert.strictEqual(S.gun9c(off, { type: 'hq', tier: t }, gun), gun); for (const [f, D] of [['lastfist', S.BDEF], ['bloomhost', S.BDEF_BH], ['axiarchs', S.BDEF_AX]]) { const G = D.turret.gun[t], n = B.turretGun[f]; assert.strictEqual(S.gun9c(on, { type: 'turret', tier: t }, G, f).dmg, n ? n[t] : G.dmg, f); assert.strictEqual(S.gun9c(off, { type: 'turret', tier: t }, G, f), G); } }
  for (const g of [on, off]) { const b = S.mkBuilding(g, 0, 'turret', 1); g.ents.push(b); let n = 0; while (!b.built && n < 6000) { S.updateBuilding(g, b, [], S.TICK); n++; } assert.ok(Math.abs(n * S.TICK - (g === on && B.bTime.turret || S.BDEF.turret.time)) < 0.05, `${n * S.TICK}`); }
});
test('the Salvage Yard: its first tier returns more than Last Fist gets without one', () => {
  assert.ok(S.b6Yard(game(true), 'pct') > S.SALVAGE.pct); assert.strictEqual(S.b6Yard(game(false), 'pct'), S.SALVAGE.pct);
});
test('the Brood Mound: its number, pace, cap and life of Mites', () => {
  const g = game(true, { f: ['bloomhost', 'lastfist'] }), b = S.mkBuilding(g, 0, 'sigA', 2); Object.assign(b, { built: true, hp: b.maxHp, tier: 1 }); g.ents.push(b);
  const mites = () => g.ents.filter(e => e.type === 'mite'), run = T => { const end = g.t + T; while (g.t < end) { g.t += S.TICK; S.updateMounds(g); } };
  run(0.1); run(S.mnd9c(g, 'every')); assert.strictEqual(mites().length, S.mnd9c(g, 'n')[1]); for (const m of mites()) assert.ok(m.tLife === S.mnd9c(g, 'life') && m.temp - g.t <= m.tLife && m.temp - g.t > m.tLife - 0.5);
  run(S.mnd9c(g, 'every') * 10); assert.strictEqual(mites().length, S.mnd9c(g, 'max'), 'never past its cap');
});
for (const map of ['classic', 'twolane', 'threelane', 'riftcanyon', 'isles', 'citadel', 'dustbasin', 'frontier']) test(`${map}: every bunker stands beside its own node, for either side`, () => {
  const g = game(true, { map, f: ['lastfist', 'lastfist'] }), M = S.cur().MAP, far = Math.hypot(S.BUNKER.side, S.BUNKER.back) + 1; let worst = 0;
  for (const s of [0, 1]) for (const n of g.nodes.filter(n => !n.type)) { const b = S.mkBunker(g, s, n, 1); assert.ok(Math.hypot(b.u - n.u, b.v - n.v) <= far, `node ${n.id}: ${Math.round(b.u)},${Math.round(b.v)}`); assert.ok(Math.abs(b.v) <= M.size.h / 2);
    const o = S.mkBunker(Object.assign({}, g, { rw: { ...g.rw, b9c: false } }), s, n, 1); worst = Math.max(worst, Math.hypot(o.u - n.u, o.v - n.v)); if (map === 'classic') assert.deepStrictEqual([b.u, b.v], [o.u, o.v], 'Classic\'s are where they were'); }
  if (map !== 'classic') assert.ok(worst > far, 'the old rule was off here');
});
test('the Phase Beacon\'s bubble goes to its frontmost unit on an outer lane; off, it stayed in the middle', () => {
  for (const on of [true, false]) { const g = game(on, { map: 'threelane', f: ['axiarchs', 'lastfist'] }), u = S.spawnUnit(g, 0, 'lancer', 900, 400), bk = { u: 100, v: 0 }; S.beaconAnchor(g, 0, bk); assert.strictEqual(bk.au, u.u); if (on) assert.strictEqual(bk.av, u.v); else assert.ok(Math.abs(bk.av - u.v) > 200); }
});
test('the texts quote the live numbers', () => {
  const t = (f, r, k) => S.BD(f, r).tiers[k];
  if (B.hqGun) assert.ok(t('lastfist', 'hq', 1).includes(`${B.hqGun[1]} damage`), t('lastfist', 'hq', 1));
  assert.ok(t('bloomhost', 'sigA', 1).includes(`Spawns ${S.mnd9c({ rw: S.REWORK }, 'n')[1]} Mites`)); assert.ok(t('lastfist', 'sigA', 1).startsWith('Salvage returns'));
  if (B.sig.beacon.down) assert.ok(t('axiarchs', 'sigA', 1).includes(`${B.sig.beacon.down} s`));
});
test('a building\'s health: the Refinery at every tier and faction, nothing else', () => {
  for (const on of [true, false]) for (const f of ['lastfist', 'bloomhost', 'axiarchs']) for (const t of ['refinery', 'reactor', 'turret']) {
    const g = S.newGame('hard', { seed: 1, map: 'classic', factions: [f, f], rework: { b9c: on } }), d = S.BD(f, t), k = on && B.bHp[t] || 1; g.countdown = 0;
    const b = S.mkBuilding(g, 0, t, 1); assert.strictEqual(b.maxHp, Math.round(d.hp * k)); assert.strictEqual(b.maxShp, Math.round((d.shp || 0) * k));
    b.built = true; b.hp = b.maxHp; b.upgrading = true; for (let n = 0; b.tier < 2 && n < 6000; n++) S.updateBuilding(g, b, [], S.TICK);
    assert.ok(Math.abs(b.maxHp - Math.round(d.hp * k) * S.hpMul(d, 2)) < 0.01, `${f} ${t} ${on}`);
  }
});
test('Drilled Marines grow from the Marine\'s health of this game', () => { for (const on of [true, false]) assert.strictEqual(S.rifle9c(game(on)), on && B.unit.rifle ? B.unit.rifle.hp : S.UDEF.rifle.hp); });
test('the AI\'s settings for the new numbers come with the switch, for real personalities only', () => {
  for (const f in S.AI9C) for (const k in S.AI9C[f]) { assert.ok(S.ROSTER9[f][k], `${f} ${k}`); assert.strictEqual(S.roster9c(game(true), f, k), S.AI9C[f][k]); assert.strictEqual(S.roster9c(game(false), f, k), S.ROSTER9[f][k]); }
});
test('Axiarch Normal (its one adjustment, room2): with every pad full and tier 2 Habitats it trades a spare building for a Habitat before tier 3 opens; not with b9c off, not the other factions, not Easy or Hard', () => {
  const D = (f, diff, on) => { const w = Object.keys(S.ROSTER9[f])[0], g = S.newGame(diff, { seed: 3, map: 'classic', autoPlayer: true, autoDiff: diff, factions: [f, f], who9: [w, w], rework: { b9c: on, b9d: false } }); return S.aiDiff(g, 0).room2; };
  for (const f in S.ROSTER9) for (const d of ['easy', 'normal', 'hard']) for (const on of [true, false]) assert.strictEqual(!!D(f, d, on), on && d === 'normal' && f === 'axiarchs', `${f} ${d} ${on}`);
  const pop = on => { S.reseed(4); const g = S.newGame('normal', { seed: 4, map: 'classic', autoPlayer: true, autoDiff: 'normal', factions: ['axiarchs', 'axiarchs'], who9: ['economist', 'economist'], rework: { b9c: true, b9d: false } }); g.countdown = 0; g.ents = g.ents.filter(e => e.side !== 1 || e.type === 'hq'); g.sides[1].hush = true; if (!on) delete g.sides[0].dials.skill.room2; while (!g.over && g.t < 600) { S.update(g, S.TICK); g.events.length = 0; } return S.popCap(g, 0); };
  const a = pop(true), b = pop(false); assert.ok(a > b, `army limit at 10:00: ${a} with it, ${b} without`);
});
