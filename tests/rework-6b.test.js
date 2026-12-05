// v2.92 (batch 6b, docs/FACTION_REWORK.md "Batch 6b"): Part A, the side-bias fix behind REWORK.b6side (per game, g.rw.b6side).
// Off: v2.91 exactly (tests/determinism.test.js pins it; a b6side-off save leaves the key and its streams out).
const test = require('node:test');
const assert = require('node:assert');
const { loadSim } = require('./load-sim');

test('b6side: a save keeps its order stream and the AIs\' own streams, resumed as saved', () => {
  const s = loadSim();
  const g = s.newGame('hard', { seed: 5, autoPlayer: true, autoDiff: 'hard', factions: ['lastfist', 'axiarchs'] }); for (let i = 0; i < 600; i++) s.update(g, s.TICK);
  const o = JSON.parse(s.serialize(g, {}));
  assert.ok(Number.isInteger(o.os) && o.ar.length === 2);
  const h = s.deserialize(s.serialize(g, {})); assert.strictEqual(JSON.stringify([h.os, h.ar]), JSON.stringify([g.os, g.ar]));
});

test('b6side: both AIs start deciding at the same time', () => {
  const s = loadSim();
  const on = s.newGame('hard', { seed: 3, autoPlayer: true, autoDiff: 'hard' });
  assert.strictEqual(JSON.stringify(on.sides.map(x => x.aiT)), '[1,1]');
});

test('b6side: a faction\'s AI rolls the same dice in either slot (its personality and opening)', () => {
  const s = loadSim(); let sameOn = 0, n = 0;
  for (let seed = 1; seed <= 40; seed++) for (const [a, b] of [['lastfist', 'bloomhost'], ['axiarchs', 'lastfist']]) {
    const P = rw => { const x = s.newGame('hard', { seed, autoPlayer: true, autoDiff: 'hard', factions: [a, b], rework: rw }), y = s.newGame('hard', { seed, autoPlayer: true, autoDiff: 'hard', factions: [b, a], rework: rw }); return [x.sides[0].persona.kind === y.sides[1].persona.kind, x.sides[1].persona.kind === y.sides[0].persona.kind]; };
    const on = P({}); n += 2;
    sameOn += on[0] + on[1];
  }
  assert.strictEqual(sameOn, n, 'on: always the same personality whichever side it plays');
});

test('b6side: spacing spots for a direct side are mirror images for the two sides (v2.91 walked both the same way)', () => {
  const s = loadSim(), W = s.cur().L;
  {
    const g = s.rangeGame({ factions: ['lastfist', 'lastfist'] });
    const a = [], b = [];
    for (let i = 0; i < 6; i++) { a.push(s.spawnUnit(g, 0, 'rifle', 600, 10)); b.push(s.spawnUnit(g, 1, 'rifle', W - 600, 10)); }
    const pa = s.ctlPack(g, 0, a, 600, 10, false), pb = s.ctlPack(g, 1, b, W - 600, 10, false);
    const mirrored = a.every((e, i) => { const p = pa.get(e.id), q = pb.get(b[i].id); return Math.abs(p[0] - (W - q[0])) < 1e-6 && Math.abs(p[1] - q[1]) < 1e-6; });
    assert.strictEqual(mirrored, true, 'on: mirrored');
  }
});

// A Skitterling mirror (12 against 12, exactly mirrored, both on Attack): in v2.91 the side whose units come first in the
// entity list won every seed; with b6side the update order is a fresh seeded shuffle each tick and that advantage is gone
test('b6side: in a mirrored fight, the side listed first no longer wins every time', () => {
  const s = loadSim();
  const run = (rw, seed) => {
    const g = s.rangeGame({ seed, factions: ['bloomhost', 'bloomhost'], rework: rw });
    for (let i = 0; i < 12; i++) s.rangeUnit(g, 0, 'skitterling', 680 - (i % 4) * 16, ((i >> 2) - 1) * 18);
    for (let i = 0; i < 12; i++) s.rangeUnit(g, 1, 'skitterling', 1020 + (i % 4) * 16, ((i >> 2) - 1) * 18);
    s.rangeMode(g, 0, 'attack'); s.rangeMode(g, 1, 'attack');
    const alive = k => g.ents.some(e => e.side === k && e.hp > 0);
    for (let k = 0; k < 60 * 60 && alive(0) && alive(1); k++) s.rangeStep(g);
    return alive(0) && !alive(1) ? 0 : alive(1) && !alive(0) ? 1 : -1;
  };
  const on = [];
  for (let seed = 1; seed <= 8; seed++) on.push(run({}, seed));
  const w0 = on.filter(w => w === 0).length, w1 = on.filter(w => w === 1).length;
  assert.ok(w0 >= 2 && w1 >= 2, `on: both sides win some (${w0}-${w1})`);
});

// Part B, the Artillery counterplay behind REWORK.b6art (per game, g.rw.b6art)
test('b6art: the Artillery plays by its per-game definition (UDEF untouched)', () => {
  const s = loadSim();
  const on = s.rangeGame({ factions: ['lastfist', 'lastfist'] });
  assert.strictEqual(s.rwD(on, 'artillery').cd, s.ART6.cd);
  assert.strictEqual(s.UDEF.artillery.dmg, 60, 'UDEF untouched'); assert.strictEqual(s.UDEF.artillery.minRange, 110, 'its minimum range kept');
});

test('b6art: an AI\'s Dreadthorn charges at a deployed Artillery in reach', () => {
  const s = loadSim();
  const g = s.rangeGame({ seed: 4, factions: ['lastfist', 'bloomhost'] });
  for (let i = 0; i < 4; i++) s.rangeUnit(g, 0, 'rifle', 760, -60 + i * 10);
  const a = s.rangeUnit(g, 0, 'artillery', 760, 60); a.dep = 2;
  const u = s.rangeUnit(g, 1, 'dreadthorn', 900, 0); g.sides[1].direct = false; u.po = undefined;
  s.setStance(g, 1, 'attack');
  const foes = g.ents.filter(e => e.side === 0);
  assert.ok(s.trampleGo(g, u, s.rwD(g, 'dreadthorn'), 'attack', null, foes, null, g.sides[1]), 'it charges');
  assert.ok(u.crV > 0, `toward the Artillery (south), not the Marines: heading ${u.crU.toFixed(2)}, ${u.crV.toFixed(2)}`);
});
