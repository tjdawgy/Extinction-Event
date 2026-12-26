// v2.96 (batch 6f, docs/FACTION_REWORK.md "Batch 6f"): base attacks for every AI (REWORK.b6fai) and the Axiarch energy
// conversion undone, with the player's default warp point beside the base rally point (REWORK.b6f), src/sim/rework-6f.js.
// Fingerprints (FP_V296A, FP_V296) are in tests/determinism.test.js.
const test = require('node:test');
const assert = require('node:assert');
const { loadSim, pin } = require('./load-sim');
const sim = loadSim();
const J = x => x === undefined ? x : JSON.parse(JSON.stringify(x));
const same = (a, b, m) => assert.deepStrictEqual(J(a), J(b), m);
const game = (rework, o = {}) => sim.newGame(o.diff || 'hard', Object.assign({ seed: 5, factions: ['axiarchs', 'lastfist'], rework }, o));
const AX = Object.keys(sim.UDEF).filter(t => sim.UDEF[t].fac === 'axiarchs' && sim.UDEF[t].cost && sim.UDEF[t].cost.c + sim.UDEF[t].cost.e > 0);

test('b6f: every Axiarch unit costs v2.94\'s price again (UDEF); the Marine stays 48 and the Riftstalker\'s shields 160 (b6e)', pin(['b9d'], () => { // v3.27: 9d's Wraithwing price is checked in tests/rework-9d-balance.test.js
  const on = game();
  for (const t of AX) {
    same(sim.rwD(on, t).cost, sim.UDEF[t].cost, `${t}: v2.94's price`); same(sim.trainCost(on, t), sim.UDEF[t].cost, t);
  }
  same(sim.rwD(on, 'rifle').cost, { c: 48, e: 0 }, 'the Marine 48');
  assert.strictEqual(sim.spawnUnit(on, 0, 'riftstalker', 300, 0).maxShp, 160, 'the Riftstalker 160');
  same(sim.echoCost('lancer', on), { c: 60, e: 23 }, 'an echo: half v2.94\'s price');
  same(sim.rwShow(null, 'lancer').cost, sim.UDEF.lancer.cost, 'the Codex shows v2.94\'s price');
  same(sim.rwShow(null, 'riftstalker').shp, 160); same(sim.rwShow(null, 'rifle').cost, { c: 48, e: 0 });
}));

test('b6f: a sold queue refunds v2.94\'s price', () => {
  const g = game(undefined, { seed: 7 }); g.countdown = 0;
  const s = 0, side = g.sides[s];
  sim.tryBuild(g, s, 'barracks'); for (const e of g.ents) if (e.kind === 'b' && e.side === s) { e.built = true; e.hp = e.maxHp; }
  side.res.c = 5000; side.res.e = 5000;
  assert.ok(sim.tryTrain(g, s, 'shardling').ok && sim.tryTrain(g, s, 'shardling').ok);
  const k = sim.UDEF.shardling.cost; assert.strictEqual(5000 - side.res.c, 2 * k.c);
  const b = g.ents.find(e => e.kind === 'b' && e.side === s && e.queue && e.queue.length);
  const c0 = side.res.c, sv = sim.sellValue(b); sim.trySell(g, s, b); sim.trySell(g, s, b);
  assert.strictEqual(side.res.c - c0 - sv.c, b.queue.length ? 0 : 2 * k.c);
});

test('b6fai: an AI\'s all-in base attack walks to the enemy HQ and 60 past it, never to the map\'s edge', () => {
  // the enemy base emptied but for its HQ, made untargetable and quiet, so the walk alone decides where the unit ends
  for (const map of ['classic', 'twolane', 'threelane']) for (const fac of ['lastfist', 'bloomhost', 'axiarchs']) {
    sim.useMap(map);
    const g = game(undefined, { map, factions: [fac, 'lastfist'], autoPlayer: true, autoDiff: 'hard' }); g.countdown = 0;
    for (const s of g.sides) s.aiT = 1e9;
    g.ents = g.ents.filter(e => !(e.side === 1 && e.kind === 'b' && e.type !== 'hq'));
    g.ents.find(e => e.side === 1 && e.type === 'hq').gone = true; g.sides[1].hush = true;
    const sd = g.sides[0]; sd.stance = 'attack'; sd.pushTo = null; sd.pushMode = 'all';
    const u = sim.spawnUnit(g, 0, fac === 'lastfist' ? 'rifle' : fac === 'bloomhost' ? 'skitterling' : 'shardling', sim.hqU(1) - 200, 0);
    for (let i = 0; i < 60 * 40; i++) sim.update(g, sim.TICK);
    assert.strictEqual(sim.end6f(g, 0), sim.hqU(1) + 60); assert.ok(Math.abs(u.u - (sim.hqU(1) + 60)) < 25, `${map} ${fac}: at the enemy HQ (${Math.round(u.u)}, HQ ${sim.hqU(1)})`);
  }
  sim.useMap('classic');
});

test('b6f (Part C): a player with no warp point of its own warps in beside the base rally point; a set point is kept', () => {
  const run = (rw, direct, setAt) => {
    const g = game(rw, { factions: ['axiarchs', 'lastfist'] }); g.countdown = 0;
    if (direct) sim.directControl(g, 0);
    for (const s of g.sides) s.aiT = 1e9;
    for (const i of [0, 1]) { g.nodes[i].owner = 0; g.nodes[i].prog = 100; } // its own node and the centre: field patches out in the lane
    for (let i = 0; i < 60 * 40; i++) sim.update(g, sim.TICK); // the field grows
    if (setAt) assert.ok(sim.setWarp(g, 0, setAt.u, setAt.v).ok);
    sim.startWarp(g, 0, 'shardling');
    return { g, w: g.warps.at(-1), front: sim.defaultWarp(g, 0), base: sim.ctlBase(0) };
  };
  const p = run(undefined, true), near = sim.warp6f(p.g, 0), d = (a, b) => Math.hypot(a.u - b.u, a.v - b.v);
  assert.ok(d(p.w, near) < 60 && d(near, p.base) < d(p.front, p.base) - 150, `the field spot nearest the base rally point: ${JSON.stringify([p.w.u, p.w.v])}, rally ${JSON.stringify(p.base)}, front ${JSON.stringify(p.front)}`);
  assert.ok(sim.onField(p.g, 0, p.w.u, p.w.v));
  same([sim.warpAt(p.g, 0).u, sim.warpAt(p.g, 0).v].map(Math.round), [sim.warp6f(p.g, 0).u, sim.warp6f(p.g, 0).v].map(Math.round), 'the mark the player sees is that point');
  const at = { u: sim.hqU(0) + 150, v: 10 }, sp = run(undefined, true, at);
  assert.ok(Math.hypot(sp.w.u - at.u, sp.w.v - at.v) < 60, 'a point the player set is kept');
});
