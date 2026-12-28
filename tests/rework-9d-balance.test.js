// v3.27 (batch 9d): its numbers (B9D), the rolled openings (MIX9D, SET9D) and every faction's Normal fix. Every expected number is read
// from B9D, so a later change of a number needs no change here. Off = v3.26: tests/determinism.test.js, tests/slow/determinism-v325.test.js.
const test = require('node:test'), assert = require('node:assert');
const { loadFast } = require('../audit/sim/fast');
const S = loadFast(1, { keys: false, exports: ['B9D', 'B9E', 'rwD0', 'rwShow', 'unitCost6', 'damage', 'DMG', 'gun9c', 'mkBuilding', 'BD', 'BDEF', 'spawnUnit', 'FAST', 'ROSTER9', 'aiDiff', 'MIX9D', 'SET9D', 'OPEN9', 'popCap'] });
S.FAST.on = false; // both kinds of game side by side
const game = (on, o = {}) => { S.reseed(1); const g = S.newGame(o.diff || 'hard', { seed: o.seed || 5, map: 'classic', autoPlayer: true, autoDiff: o.diff || 'hard', factions: o.f || ['lastfist', 'axiarchs'], ...(o.who ? { who9: o.who } : {}), rework: { b9d: on, ...(o.rw || {}) } }); g.countdown = 0; return g; };
const B = S.B9D;

test('units: with the switch on they fight, cost and spawn with B9D\'s numbers, and the cards show the same; off, v3.26\'s', () => {
  const on = game(true, { rw: { b9e: false } }), off = game(false); // v3.28: batch 9e's numbers go over these (tests/rework-9e.test.js)
  for (const t in B.unit) {
    const n = B.unit[t], d1 = S.rwD0(on, t), d0 = S.rwD0(off, t), card = S.rwShow(on, t), u = S.spawnUnit(on, 0, t, 300, 0), v = S.spawnUnit(off, 0, t, 300, 0);
    for (const k in n) { assert.deepStrictEqual(d1[k], n[k], `${t}.${k}`); assert.deepStrictEqual(card[k], n[k], `${t}.${k} on its card`); assert.notDeepStrictEqual(d0[k], n[k], `${t}.${k} is a change`); }
    if (n.hp) { assert.strictEqual(u.maxHp, n.hp, t); assert.strictEqual(v.maxHp, d0.hp, t); }
    if (n.cost) assert.deepStrictEqual(S.unitCost6(on, t), n.cost);
  }
});
test('against buildings and the HQ\'s gun: the new numbers with the switch only', () => {
  const on = game(true, { rw: { b9e: false } }), off = game(false), hit = (g, w, e) => { const h = e.hp + (e.shp || 0); S.damage(g, e, 20, w, 1); return h - e.hp - (e.shp || 0); };
  const b = g => { const e = S.mkBuilding(g, 0, 'barracks', 0); e.built = true; e.hp = e.maxHp; g.ents.push(e); return e; }, x = b(on), y = b(off);
  for (const w in B.vsB) { assert.ok(Math.abs(hit(on, w, x) - 20 * B.vsB[w]) < 1e-6, w); assert.ok(hit(off, w, y) < 20 * B.vsB[w], w); }
  const G = S.BDEF.hq.gun[1]; assert.strictEqual(S.gun9c(on, { type: 'hq', tier: 1 }, G).dmg, B.hqGun[1]); assert.ok(S.gun9c(off, { type: 'hq', tier: 1 }, G).dmg > B.hqGun[1]);
  assert.ok(S.BD('lastfist', 'hq').tiers[1].includes(`${S.B9E.hqGun[1]} damage`) /* the card shows a new game's number */, S.BD('lastfist', 'hq').tiers[1]);
});
test('openings: every personality rolls two or three, the same for the same seed; no faction uses one in much over half its matches', () => {
  const kind = o => Object.keys(S.SET9D).find(k => S.SET9D[k].opening === o) || (o === 'armyB' ? 'army' : o), N = 60;
  for (const f in S.ROSTER9) {
    const all = {}; for (const w in S.ROSTER9[f]) {
      const seen = {}; for (let i = 0; i < N; i++) { const o = S.dial9(game(true, { f: [f, 'lastfist'], who: [w, null], seed: 100 + i }), 0).opening; assert.ok(S.OPEN9[o] || o === 'greedy', `${o} is a build order`); seen[kind(o)] = (seen[kind(o)] || 0) + 1; all[kind(o)] = (all[kind(o)] || 0) + 1; }
      assert.ok(Object.keys(seen).length >= 2 && Object.keys(seen).length <= 3, `${f} ${w}: ${JSON.stringify(seen)}`);
      if (w === 'economist') assert.ok(seen.greedy > N / 2); if (w === 'aggressor') assert.ok(seen.army > N * 0.4 && !seen.greedy);
    }
    const n = N * Object.keys(S.ROSTER9[f]).length; for (const k in all) assert.ok(all[k] / n < 0.58, `${f}: ${k} in ${all[k]} of ${n}`);
  }
  const a = S.dial9(game(true, { seed: 9 }), 0).opening; assert.strictEqual(S.dial9(game(true, { seed: 9 }), 0).opening, a);
});
test('Normal: every faction trades a spare building for a Habitat before tier 3 opens; off, the Axiarchs only; never Easy or Hard', () => {
  for (const f in S.ROSTER9) { const w = Object.keys(S.ROSTER9[f])[0]; for (const diff of ['easy', 'normal', 'hard']) for (const on of [true, false]) assert.strictEqual(!!S.aiDiff(game(on, { f: [f, f], who: [w, w], diff }), 0).room2, diff === 'normal' && (on || f === 'axiarchs'), `${f} ${diff} ${on}`); }
});
