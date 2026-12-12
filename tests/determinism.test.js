// The SIM must not change by accident: the same seeded AI-vs-AI matches must end in exactly the same state. When a rules change is
// intended, re-record the fingerprint (node tests/determinism.test.js --print) and say so in the commit.
// v3.09 (batch 7b2, Part A): every REWORK switch to batch 7b is permanent, and the fingerprint sets that held switches off (FP_V307
// and everything older: the legacy-AI replays, LF_BH_V233, FP_V237 to FP_V307) are retired: those old paths are gone. FP_V308 is the
// baseline: with b7b2 off the game must reproduce it exactly. The save's switch record (rw) is a label, not play: v3.08 wrote its 32
// switches there, so the check puts v3.08's record back before hashing (RW308_LABEL); everything else is hashed as recorded.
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

// Two modern matches (Classic, Last Fist vs Bloomhost; Two-Lane, Axiarchs vs Last Fist), Hard vs Hard, seed 7, to the end.
const RW308_LABEL = Object.fromEntries(['b2a', 'artDeploy', 'artTelegraph', 'b2b', 'b3a', 'b3b', 'b4a', 'b4b', 'b5b', 'b5c', 'b6side', 'b6art', 'b6hq', 'b6c', 'b6ai', 'b6d', 'b6elane', 'b6e', 'b6fai', 'b6f', 'b6g', 'b6h', 'b6hbody', 'b6hnode', 'b6i', 'b6iresp', 'b6jfix', 'b6j', 'b6k', 'b7a', 'b7ring', 'b7b'].map(k => [k, true]));
const FP_V308 = ['7612cc41a7000f78cb25c34b75e921567c43c6c18b24bdff9de29ff42e5a037d', 'db5f67ad5b6e9bc179d1a1cc363209e8b8b8674faa240d6e2b0743fd85acf173']; // recorded on v3.08 (every switch on)
test('v3.08 baseline: with batch 7b2 off the two modern matches reproduce FP_V308 exactly', () => {
  assert.deepStrictEqual(modern({ b7b2: false, b7f2: false }, RW308_LABEL), FP_V308);
});
// v3.09 (batch 7b2): every switch on (b7b2 too), hashed as recorded
const FP_V309 = ['97d0f876ffea40cfe834a5d52de8e91bec3bb487ae96c95b0a576f65d6d57b93', 'cdab1fef77be2f4d45e78a5ea1844b989b3a19c4aa64c39538243a95fa64d24d']; // recorded on v3.09 (every switch on)
// v3.10 (batch 7c): with b7c off the two matches reproduce FP_V309 (the save's switch record as v3.09 wrote it: b7b2 only)
test('v3.09 baseline: with batch 7c off the two modern matches reproduce FP_V309 exactly', () => {
  assert.deepStrictEqual(modern({ b7c: false, b7d: false, b7f2: false }, { b7b2: true }), FP_V309); // v3.11: b7d held off too
});
const FP_V310 = ['cdc5264fc55d5b0807bebb81b1e204eeecbae6b4eb6e49e2f114c1c860bf492f', '3dda15cc5fb0872a98e1393b86ee78118d21c6ac64d290e883fc61049fd19fbc', '67972100276c364fad6df9a04fc9bdf2995f27a96b258b66b24930e34179f2ec']; // recorded on v3.10 (every switch on): Classic, Two-Lane, Rift Canyon
test('v3.10 baseline: with batch 7d off Classic, Two-Lane and a Rift Canyon match reproduce FP_V310 exactly', () => {
  assert.deepStrictEqual(modern({ b7d: false, b7f2: false }, { b7b2: true, b7c: true }, [...MATCHES2, RIFT]), FP_V310); // v3.11 (batch 7d): with b7d off (the save's switch record as v3.10 wrote it)
});
// v3.11 (batch 7d): every switch on (b7d too): Classic, Two-Lane, Rift Canyon (v2) and Shattered Isles, hashed as recorded
const FP_V311 = ['c1770bacdf7f5f598f143cc718c6031bb0143585200f1c463ae4964985b4ed3d', '7c91d5fae1b06b10706896f767f549a528f02fa009bcfdb64262bce82b8fe4be', 'a8beb1c52974bf96ccf26fd0617f26ad1f7ffae2cd09d4067bc4081fe278effc', '9f4219a034db030f9775ec25c4c8f282b9e269029ea31e80e383c6e8b54d6924']; // recorded on v3.11 (every switch on)
test('v3.11 baseline: with batch 7e off Classic, Two-Lane, Rift Canyon and Shattered Isles reproduce FP_V311 exactly', () => {
  assert.deepStrictEqual(modern({ b7e: false, b7f2: false }, { b7b2: true, b7c: true, b7d: true }, [...MATCHES2, RIFT, ISLES]), FP_V311); // v3.13 (batch 7e): with b7e off (the save's switch record as v3.11 wrote it)
});
const FP_V313 = ["c117d4b8ed28a63ae2554b65a8509c7531cc43ad637194a7751710331d1a1cfd","c17c1ae1538545ab0a995f00597a6d7a738d29c39a54ae200173ae22a81c16d2","bc3c8d6742ce9494581f60fdb43f3cedd0e59a725195ae6233a782165a3b5648","d21168f4f6b75fa3254033906e3e5c3cd2084eaf299b062a4947d52440a8cffd","bcc272defd2df2484f3d9dcaf843aa7651fac93c1eb6383436dd70f5ecc5f433"]; // recorded on v3.13 (every switch on; The Citadel added)
test('v3.13 baseline: with batch 7f off Classic, Two-Lane, Rift Canyon, Shattered Isles and The Citadel reproduce FP_V313 exactly', () => {
  assert.deepStrictEqual(modern({ b7f: false, b7f2: false }, { b7b2: true, b7c: true, b7d: true, b7e: true }, [...MATCHES2, RIFT, ISLES, CIT]), FP_V313); // v3.14 (batch 7f1): with b7f off (the save's switch record as v3.13 wrote it)
});
// v3.14 (batch 7f1): every switch on (b7f too): the five maps and a Dust Basin match, hashed as recorded
const DUST = ['dustbasin', ['bloomhost', 'axiarchs']];
const FP_V314 = ["ad635b469a5d17f340c7bbcc4752ba707a072e1783d480aa2ad3558774486dc5","349396cab26d95b977ced317508299d27824c135d8a057ec094bcf8e8c31a200","73c5c59752729033465ea5baa4b408c7c8d1583e6345d71e5dcdb54d82050b58","8d0079fe001d0b9c8acb446724842999f82f7b19372433cf019287caab91eecd","7744647848ef36373d6a35064309184af9216d83e178078e9a17b62417d58f9c","7b5ca9a92aee81eb7fdb0e8c43733d661f94bc97e3fbc30afc32ab1067a67c5f"]; // recorded on v3.14 (every switch on; Dust Basin added)
// v3.16 (batch 7f2): with b7f2 off the six matches reproduce FP_V314 (the save's switch record as v3.14 wrote it; v3.15 changed no SIM)
test('v3.14 baseline: with batch 7f2 off Classic, Two-Lane, Rift Canyon, Shattered Isles, The Citadel and Dust Basin reproduce FP_V314 exactly', () => {
  assert.deepStrictEqual(modern({ b7f2: false }, { b7b2: true, b7c: true, b7d: true, b7e: true, b7f: true }, [...MATCHES2, RIFT, ISLES, CIT, DUST]), FP_V314);
});
// v3.16 (batch 7f2): every switch on (b7f2 too), hashed as recorded
const FP_V316 = ["f2ea828de5f51dafd61fabefef7bb5587aff38bf1dbaaffd776e1ae46ea41282","9cc9970a73d74f168c1af6be39a1ce60148569d712ab1db418f3321969a75409","bb7068949846d4de32c42936a27277c520707ad5ed5a9b887d2988628ed90bf2","ec050883e9a7ceadcf349c209b9951ceb46672f72bac1d81a075b8d6999f5c8c","518060016efe96131d15a6db8330cbc964ebe9d4006b231ff2c90336e37c36af","179275364f4fe1d2aaa2cb168474f1cb3b1d7c18bb782281105ab17d534ece44"]; // recorded on v3.16 (every switch on)
// v3.17 (batch 7g): with b7g off the six matches reproduce FP_V316 (the save's switch record as v3.16 wrote it)
test('v3.16 baseline: with batch 7g off the six matches reproduce FP_V316 exactly', () => {
  assert.deepStrictEqual(modern({ b7g: false }, { b7b2: true, b7c: true, b7d: true, b7e: true, b7f: true, b7f2: true }, [...MATCHES2, RIFT, ISLES, CIT, DUST]), FP_V316);
});
// v3.17 (batch 7g): every switch on (b7g too), the six matches and a Frontier match, hashed as recorded
const FRONT = ['frontier', ['lastfist', 'bloomhost']];
const FP_V317 = ["c1840216275f0092cc792d06d9f926b15fb1af35f9d6a20da75811a2f852bd77","61e85d38629587239af89649aedc1308efd8d9e6dc6c0e627f2fe49d18a8b895","7ffaa17f3ad4310a4c42757a7cdf31d74707f114d656542b8d707f36edf7ddca","b5265201a0323f4475117510d2ef1f58f2e8ca8e00dc73ad11819115a8c1b19c","9593cc57a2b40c24864c9ff9fe074fc0b6ae23579285c8ae085a034edb48cfd1","ff4a62e81cdce81a6ea30fd1ff8d20fae3dfbb805069e2d14a264d6b91b53856","12dfced54d81767e81541b2cb303d2e4ad0edbe25439f9e189eeb9b963b498f0"]; // recorded on v3.17 (every switch on; Frontier added)
// v3.18 (batch 7h): with b7h off the seven matches reproduce FP_V317 (the save's switch record as v3.17 wrote it)
test('v3.17 baseline: with batch 7h off the six matches and Frontier reproduce FP_V317 exactly', () => {
  assert.deepStrictEqual(modern({ b7h: false }, { b7b2: true, b7c: true, b7d: true, b7e: true, b7f: true, b7f2: true, b7g: true }, [...MATCHES2, RIFT, ISLES, CIT, DUST, FRONT]), FP_V317);
});
// v3.18 (batch 7h): every switch on (b7h too: Frontier v2, Ferals, the mirror fix, the siege), the seven matches, hashed as recorded
const FP_V318 = ["22e6b13c5afcac9a32e81d7252a1b0d05bc1818bd8449491cc8514980b6791b1","0dbbd5babe2bc4f43a14b2dc7531d306ca375098ccf51d9083a73874e89395be","165994b1c68c58ad875ff6725bcc3576fe90daaaf38981e37b493eab4051dade","b3949697f0a34c1ec208abc14eb4dcc0ede2745803790ea457b8a5991e9cfcef","3aeecaaf751201277cab647b55153985c1ce29a1d6bb04167d5025f5122c5dd3","45f589d7f070bea091d16f19079eb360fb472aae1eeb83ce56ff21ee7beee166","5584a1bc3784fe8806062e0b97ba978ed563b26a04b1a893a602410b50ed3577"]; // recorded on v3.18 (every switch on)
test('v3.18: every switch on reproduces FP_V318 exactly', () => {
  assert.deepStrictEqual(modern({}, null, [...MATCHES2, RIFT, ISLES, CIT, DUST, FRONT]), FP_V318);
});
if (require.main === module && process.argv[2] === '--print') console.log(JSON.stringify(modern({}, null, [...MATCHES2, RIFT, ISLES, CIT, DUST, FRONT])));
