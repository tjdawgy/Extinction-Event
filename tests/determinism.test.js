// The SIM must not change by accident: the same seeded AI-vs-AI matches must end in exactly the same state. When a rules change is
// intended, re-record the fingerprint (node tests/determinism.test.js --print) and say so in the commit.
// v3.09 (batch 7b2) and v3.19 (batch 8a) made every switch before them permanent and retired the sets that held them off.
const test = require('node:test');
const assert = require('node:assert');
const crypto = require('crypto');
const { loadSim } = require('./load-sim');
function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }


// v2.50 (Phase 0 item 3): the seeded streams. Same seed, same match, tick for tick, whatever Math.random does; a different
// seed plays a different match; a save keeps the seed and where both streams stand.
function seededRun(seed, ticks, noise) {
  const sim = loadSim({ random: noise ? Math.random : mulberry(7) }); // noise: a real, unseeded Math.random
  const g = sim.newGame('hard', { autoPlayer: true, autoDiff: 'hard', seed, factions: ['bloomhost', 'axiarchs'] });
  const hashes = [];
  for (let i = 1; i <= ticks && !g.over; i++) {
    sim.update(g, sim.TICK);
    if (i % 100 === 0) { const o = JSON.parse(sim.serialize(g, {})); delete o.log; delete o.stats; hashes.push(crypto.createHash('sha1').update(JSON.stringify(o)).digest('hex')); }
  }
  return hashes;
}
test('v2.50: the same seed plays the same match (state hash every 100 ticks), even with an unseeded Math.random; a save keeps the streams', () => {
  const a = seededRun(4242, 6000, false), b = seededRun(4242, 6000, true);
  assert.strictEqual(a.length, 60);
  assert.deepStrictEqual(b, a);
  const c = seededRun(4243, 6000, false);
  assert.notDeepStrictEqual(c, a, 'another seed plays another match');
  // a save keeps the seed and both streams (a resumed match is not bit-exact: deserialize resets some AI timers, as before)
  const sim = loadSim(), g = sim.newGame('normal', { seed: 99 }); for (let i = 0; i < 600; i++) sim.update(g, sim.TICK);
  const g2 = sim.deserialize(sim.serialize(g, {}));
  assert.deepStrictEqual([g2.seed, g2.rs, g2.fs], [g.seed, g.rs, g.fs]);
});


const MATCHES2 = [['classic', ['lastfist', 'bloomhost']], ['twolane', ['axiarchs', 'lastfist']]], RIFT = ['riftcanyon', ['bloomhost', 'axiarchs']], ISLES = ['isles', ['lastfist', 'axiarchs']], CIT = ['citadel', ['axiarchs', 'bloomhost']]; // v3.10: Rift Canyon in FP_V310; v3.11: Shattered Isles in FP_V311
function modern(rw, rwLabel, matches = MATCHES2) {
  const out = [];
  for (const [map, fac] of matches) {
    const sim = loadSim({ random: mulberry(2024) }); Object.assign(sim.REWORK, rw); // the live switches of the set
    const g = sim.newGame('hard', { seed: 7, map, autoPlayer: true, autoDiff: 'hard', factions: fac }); g.countdown = 0;
    for (let i = 0; i < 60 * 1700 && !g.over; i++) { sim.update(g, sim.TICK); g.events.length = 0; }
    const o = JSON.parse(sim.serialize(g, {})); delete o.log; delete o.stats; delete o.v; delete o.tc; if (rwLabel) o.rw = rwLabel; // rwLabel (v3.09): the save's switch record as the set's version wrote it (a label, not play); tc: team colours (never in a SIM-only game; never part of the state)
    out.push(crypto.createHash('sha256').update(JSON.stringify(o) + JSON.stringify({ over: g.over, winner: g.winner })).digest('hex'));
    sim.useMap('classic');
  }
  return out;
}

// v3.19 (batch 8a, Part A): every switch from 7b2 to 7h is permanent; the sets that held one of them off (FP_V308 to FP_V317) are
// retired with those paths. FP_V318 is the baseline. The save's switch record is a label, not play: v3.18 wrote its eight switches
// there, so the check puts v3.18's record back before hashing; everything else is hashed as recorded.
const DUST = ['dustbasin', ['bloomhost', 'axiarchs']];
const FRONT = ['frontier', ['lastfist', 'bloomhost']];
const ALL7 = [...MATCHES2, RIFT, ISLES, CIT, DUST, FRONT];
const RW318_LABEL = Object.fromEntries(['b7b2', 'b7c', 'b7d', 'b7e', 'b7f', 'b7f2', 'b7g', 'b7h'].map(k => [k, true]));
const FP_V318 = ["22e6b13c5afcac9a32e81d7252a1b0d05bc1818bd8449491cc8514980b6791b1","0dbbd5babe2bc4f43a14b2dc7531d306ca375098ccf51d9083a73874e89395be","165994b1c68c58ad875ff6725bcc3576fe90daaaf38981e37b493eab4051dade","b3949697f0a34c1ec208abc14eb4dcc0ede2745803790ea457b8a5991e9cfcef","3aeecaaf751201277cab647b55153985c1ce29a1d6bb04167d5025f5122c5dd3","45f589d7f070bea091d16f19079eb360fb472aae1eeb83ce56ff21ee7beee166","5584a1bc3784fe8806062e0b97ba978ed563b26a04b1a893a602410b50ed3577"]; // recorded on v3.18 (every switch on)
test('v3.18 baseline: the seven matches (one per map family) reproduce FP_V318 exactly', () => {
  assert.deepStrictEqual(modern({}, RW318_LABEL, ALL7), FP_V318);
});
if (require.main === module && process.argv[2] === '--print') console.log(JSON.stringify(modern({}, null, ALL7)));
