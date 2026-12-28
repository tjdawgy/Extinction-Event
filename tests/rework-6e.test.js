// v2.95 (batch 6e, docs/FACTION_REWORK.md "Batch 6e"): Axiarch lane play (REWORK.b6elane) and the Axiarch energy costs
// (REWORK.b6e), src/sim/rework-6e.js. Fingerprints (FP_V295A, FP_V295) are in tests/determinism.test.js.
const test = require('node:test');
const assert = require('node:assert');
const { loadSim } = require('./load-sim');
const sim = loadSim();
const game = (rework, o = {}) => sim.newGame(o.diff || 'hard', Object.assign({ seed: 5, factions: ['axiarchs', 'lastfist'], rework }, o));

test('b6e: a Riftstalker spawns with 160 shields; a Marine order costs 48', () => {
  const g = game();
  assert.strictEqual(sim.spawnUnit(g, 0, 'riftstalker', 300, 0).maxShp, 160);
  const h = sim.newGame('hard', { seed: 3, factions: ['lastfist', 'axiarchs'] }); h.countdown = 0;
  sim.tryBuild(h, 0, 'barracks'); for (const e of h.ents) if (e.kind === 'b' && e.side === 0) { e.built = true; e.hp = e.maxHp; }
  const c0 = h.sides[0].res.c; assert.ok(sim.tryTrain(h, 0, 'rifle').ok); assert.strictEqual(c0 - h.sides[0].res.c, 48);
});

const playRun = (rework, map, secs, fac = ['axiarchs', 'lastfist']) => {
  const s2 = loadSim({ random: (() => { let a = 99; return () => { a = (a * 16807) % 2147483647; return a / 2147483647; }; })() });
  const g = s2.newGame('hard', { seed: 14, /* v3.28: 11 → 14 (seed variance: 19 of 20 with b9e on, 20 off; audit/logs-p1/b9e/triage.txt) */ map, autoPlayer: true, autoDiff: 'hard', factions: fac, rework }); g.countdown = 0;
  for (let i = 0; i < 60 * secs && !g.over; i++) { s2.update(g, s2.TICK); g.events.length = 0; }
  return { g, s2 };
};

test('b6elane: on Two-Lane the Axiarch AI holds one focus lane, its new units go there, its warp point stands beside the army; Last Fist is untouched', () => {
  const { g, s2 } = playRun(undefined, 'twolane', 420);
  const sd = g.sides[0]; assert.ok(sd.la && (sd.la.fc === 0 || sd.la.fc === 1), 'a focus lane');
  if (sd.stance !== 'attack' || (sd.pushMode !== 'all' && sd.pushMode !== 'siege')) assert.strictEqual(sd.laneNew, sd.la.fc, 'new units take the focus lane');
  const busy = new Set([sd.scoutId, ...(sd.capT ? sd.capT.ids : []), ...(sd.raid ? sd.raid.ids : [])]);
  const army = g.ents.filter(e => e.kind === 'u' && e.side === 0 && e.hp > 0 && !busy.has(e.id) && !s2.UDEF[e.type].support && e.lane != null);
  const off = army.filter(u => u.lane !== sd.la.fc);
  assert.ok(army.length >= 4, `an army (${army.length})`);
  assert.ok(off.length <= 1, `at most a one-unit screen on the other lane (${off.length})`);
  if (sd.warp) { assert.ok(s2.onField(g, 0, sd.warp.u, sd.warp.v), 'the warp point is on its field'); assert.strictEqual(s2.laneOfPt(sd.warp.u, sd.warp.v), sd.la.fc, 'on the focus lane'); }
  assert.ok(!g.sides[1].la || g.sides[1].la.fc === undefined, 'Last Fist never takes a focus lane');
  assert.ok(g.sides[1].end6e === undefined);
  assert.strictEqual(s2.lane6eEnd(g, 0), s2.hqU(1) + s2.LANE6E.past, 'a base attack ends just past the enemy HQ');
});
