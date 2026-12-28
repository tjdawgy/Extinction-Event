// v3.28 (batch 9e): its numbers (B9E), Frontier's Stage 3 and the Gnatcloud in the AI's hands. Every expected number is read from the
// game's data. Off = v3.27: tests/determinism.test.js, tests/slow/determinism-v327.test.js.
const test = require('node:test'), assert = require('node:assert');
const { loadFast } = require('../audit/sim/fast');
const S = loadFast(1, { keys: false, exports: ['B9E', 'B9D', 'EV7B', 'rwD0', 'rwShow', 'unitCost6', 'damage', 'gun9c', 'mkBuilding', 'BD', 'BDEF', 'spawnUnit', 'FAST', 'trainTime', 'hq7b', 'ev7bText', 'clouds9e', 'gnatPath9e', 'gnat9e', 'aiPickPath', 'rwB9e', 'AI9E', 'roster9c', 'dial9'] });
S.FAST.on = false; // both kinds of game side by side
const game = (on, o = {}) => { S.reseed(1); const g = S.newGame('hard', { seed: o.seed || 5, map: o.map || 'classic', autoPlayer: true, autoDiff: 'hard', factions: o.f || ['lastfist', 'axiarchs'], rework: { b9e: on, ...(o.rw || {}) } }); g.countdown = 0; return g; };
const B = S.B9E;

test('units: with the switch on they fight, cost and spawn with B9E\'s numbers over 9d\'s, and the cards show the same; off, v3.27\'s', () => {
  const on = game(true), off = game(false);
  for (const t in B.unit) {
    const n = { ...S.B9D.unit[t], ...B.unit[t] }, d1 = S.rwD0(on, t), d0 = S.rwD0(off, t), card = S.rwShow(on, t), u = S.spawnUnit(on, 0, t, 300, 0);
    for (const k in n) { if (k === 'time') assert.strictEqual(S.trainTime(on, t), n[k]); assert.deepStrictEqual(d1[k], n[k], `${t}.${k}`); assert.deepStrictEqual(card[k], n[k], `${t}.${k} on its card`); }
    for (const k in B.unit[t]) assert.notDeepStrictEqual(d0[k], B.unit[t][k], `${t}.${k} is a change`);
    if (n.hp) assert.strictEqual(u.maxHp, n.hp, t); if (n.shp) assert.strictEqual(u.maxShp, n.shp, t);
    if (n.cost) assert.deepStrictEqual(S.unitCost6(on, t), n.cost);
  }
});
test('it adjusts batch 9d: with 9d off it does nothing', () => { const g = game(true, { rw: { b9d: false } }); assert.strictEqual(S.rwB9e(g), false); assert.strictEqual(S.rwD0(g, 'skitterling').hp, S.rwD0(game(false, { rw: { b9d: false } }), 'skitterling').hp); });
test('against buildings and the HQ\'s gun: the new numbers with the switch only', () => {
  const on = game(true), off = game(false), hit = (g, w, e) => { const h = e.hp + (e.shp || 0); S.damage(g, e, 20, w, 1); return h - e.hp - (e.shp || 0); };
  const b = g => { const e = S.mkBuilding(g, 0, 'barracks', 0); e.built = true; e.hp = e.maxHp; g.ents.push(e); return e; }, x = b(on), y = b(off);
  for (const w in B.vsB) { assert.ok(Math.abs(hit(on, w, x) - 20 * B.vsB[w]) < 1e-6, w); assert.ok(Math.abs(hit(off, w, y) - 20 * S.B9D.vsB[w]) < 1e-6, w); }
  const G = S.BDEF.hq.gun[1]; assert.strictEqual(S.gun9c(on, { type: 'hq', tier: 1 }, G).dmg, B.hqGun[1]); assert.strictEqual(S.gun9c(off, { type: 'hq', tier: 1 }, G).dmg, S.B9D.hqGun[1]);
  for (const f in B.turretGun) { const T = S.BD(f, 'turret').gun; for (const t of [1, 2, 3]) assert.strictEqual(S.gun9c(on, { type: 'turret', fac: f, side: 0, tier: t }, T[t]).dmg, B.turretGun[f][t], `${f} Turret tier ${t}`); assert.notStrictEqual(S.gun9c(off, { type: 'turret', fac: f, side: 0, tier: 1 }, T[1]).dmg, B.turretGun[f][1]); }
  assert.ok(S.BD('lastfist', 'hq').tiers[1].includes(`${B.hqGun[1]} damage`), S.BD('lastfist', 'hq').tiers[1]);
});
test('Frontier\'s Stage 3: both HQs take its own bonus, and the banner says it; every other map and the switch off keep the old one', () => {
  for (const [map, on, m] of [['frontier', true, S.EV7B.T.frontier.hq3], ['frontier', false, S.EV7B.hqMul], ['classic', true, S.EV7B.hqMul]]) {
    const g = game(on, { map }); for (let i = 0; i < 5; i++) S.update(g, S.TICK); assert.strictEqual(S.hq7b(g), 1); g.x7b.st = 4; assert.strictEqual(S.hq7b(g), m, map);
    assert.ok(S.ev7bText(g, 4).includes(`Both HQs now take ${Math.round((m - 1) * 100)}% more damage`), S.ev7bText(g, 4));
  }
});
test('the Bloomhost AI wants one or two Gnatclouds against long guns or several defences, and none otherwise', () => {
  const see = (type, n) => Array.from({ length: n }, () => ({ type, u: 900, v: 0, w: 1, fresh: true })), K = B.ai.gnat, mk = on => game(on, { f: ['bloomhost', 'lastfist'] });
  assert.strictEqual(S.clouds9e(mk(true), 0, see('rifle', 12)), 0); assert.strictEqual(S.clouds9e(mk(true), 0, see('artillery', 1)), 1); assert.strictEqual(S.clouds9e(mk(true), 0, see('sniper', K.two)), 2);
  const g = mk(true), T = { type: 'turret', side: 1, tier: 1, u: 900, v: 0, half: 20 }; for (let i = 0; i < K.guns; i++) g.fog[0].ghosts['x' + i] = { ...T, id: 'x' + i }; assert.strictEqual(S.clouds9e(g, 0, []), 1);
  g.fog[0].ghosts = {}; assert.strictEqual(S.clouds9e(g, 0, []), 1, 'it remembers'); g.t += K.keep + 1; assert.strictEqual(S.clouds9e(g, 0, []), 0);
  assert.strictEqual(S.gnatPath9e(mk(true), 0, see('artillery', 1)), true); assert.strictEqual(S.gnatPath9e(mk(false), 0, see('artillery', 1)), false);
  const h = mk(true), sc = { gnatcloud: 1, razor6: 3 }, ty = ['razor6', 'gnatcloud']; S.gnat9e(h, 0, sc, ty, see('artillery', 1)); assert.ok(sc.gnatcloud > sc.razor6);
  S.spawnUnit(h, 0, 'gnatcloud', 300, 0); S.gnat9e(h, 0, sc, ty, see('artillery', 1)); assert.ok(sc.gnatcloud < sc.razor6, 'it has the one it wanted');
  h.ents = h.ents.filter(e => e.type !== 'gnatcloud'); S.gnat9e(h, 0, sc, ty, see('artillery', 1)); assert.ok(sc.gnatcloud < sc.razor6, 'a lost one is not replaced at once');
  h.t += K.again + 1; S.gnat9e(h, 0, sc, ty, see('artillery', 1)); assert.ok(sc.gnatcloud > sc.razor6, 'but later');
});
test('a refreshed personality plays its new settings on Hard only; Normal and Easy, and the switch off, keep the old ones', () => {
  for (const f in S.AI9E) for (const w in S.AI9E[f]) {
    const g = game(true), old = S.roster9c(game(false), f, w); assert.strictEqual(S.roster9c(g, f, w), S.AI9E[f][w]); assert.notStrictEqual(old, S.AI9E[f][w]);
    for (const d of ['Normal', 'Easy']) assert.strictEqual(S.roster9c(g, f, w, d), old, `${w} ${d}`);
  }
  const at = (d, on) => { S.reseed(1); const g = S.newGame(d, { seed: 5, map: 'classic', autoPlayer: true, autoDiff: d, factions: ['lastfist', 'lastfist'], who9: ['turtle', 'turtle'], rework: { b9e: on } }); return JSON.stringify(S.dial9(g, 0)); };
  assert.notStrictEqual(at('hard', true), at('hard', false)); for (const d of ['normal', 'easy']) assert.strictEqual(at(d, true), at(d, false), d);
});
