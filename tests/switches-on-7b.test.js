// Batch 7b (v3.08): switches-on counterparts of the tests that hold REWORK.b7b off (pin7b): the building storm of v3.07
// (tests/abilities.test.js "Repair Pulse is never wasted", tests/axiarchs.test.js "the storm hits shields first"). With the map's
// extinction event there is no building storm: buildings heal and keep their shields after 20:00, and the AI still never wastes
// a Repair Pulse in matches that run up to 30:00.
const test = require('node:test');
const assert = require('node:assert');
const { loadSim } = require('./load-sim');

const sim = loadSim();

test('7b on (counterpart of abilities "Repair Pulse is never wasted"): after 20:00 a damaged building can still be healed; the AI never heals 0 HP', () => {
  const g = sim.newGame('normal'); for (const s of [0, 1]) { g.sides[s].aiT = 1e9; g.sides[s].stance = 'hold'; } g.t = 1250; g.sides[0].res.c = g.sides[0].res.e = 5000;
  assert.ok(g.x7b && g.rw.b7b);
  sim.tryBuild(g, 0, 'refinery'); const ref = g.ents.find(e => e.type === 'refinery'); ref.built = true; ref.progress = 1; ref.hp = ref.maxHp * 0.3;
  sim.updateVision(g);
  assert.strictEqual(sim.repairHealable(g, 0, ref.u, ref.v), 1, 'no building storm: the building can be healed');
  for (const d of ['normal', 'hard']) for (let m = 0; m < 2; m++) {
    const h = sim.newGame(d, { autoPlayer: true, autoDiff: d, persona: 'turtle', autoPersona: 'economist' });
    for (let i = 0; i < 30 * 1810 && !h.over; i++) sim.update(h, 1 / 30);
    assert.ok(h.over, 'the match ends by 30:00');
    for (const e of h.log.ev) if (e[2] === 'A' && e[3] === 'repair') assert.ok(e[4] > 0, `${d}: Repair Pulse at ${e[0]} healed ${e[4]}`);
  }
});

test('7b on (counterpart of axiarchs "the storm hits shields first"): no building storm after 20:00: shields and health kept', () => {
  const g = sim.newGame('normal', { factions: ['axiarchs', 'lastfist'] }); g.countdown = 0; for (const s of g.sides) { s.aiT = 1e9; s.res.c = s.res.e = 9000; }
  assert.ok(sim.tryBuild(g, 0, 'refinery').ok); const b = g.ents.filter(e => e.side === 0 && e.type === 'refinery').at(-1);
  b.built = true; b.progress = 1; b.shp = b.maxShp = 50; const h = b.hp; g.t = sim.EXT.start + 60; sim.updateStorm(g, 1 / 30, g.t - 1 / 30);
  assert.ok(b.shp === 50 && b.hp === h, 'untouched');
});
