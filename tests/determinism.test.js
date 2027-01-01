// The SIM must not change by accident: the same seeded AI-vs-AI matches must end in exactly the same state. When a rules change is
// intended, re-record the fingerprint (node tests/fingerprints.js --print) and say so in the commit.
// v3.09 (batch 7b2) and v3.19 (batch 8a) made every switch before them permanent and retired the sets that held them off.
const test = require('node:test');
const assert = require('node:assert');
const crypto = require('crypto');
const { loadSim } = require('./load-sim');
const { short, mulberry, SETS } = require('./fingerprints');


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


// v3.20 (batch 9a): the first 150 s of the seven fingerprint matches (one per map family), so npm test catches an accidental change in a
// minute; the whole matches are in tests/slow/determinism-v318, -v319 and -v320.test.js (npm run test:slow).
const FPS_V319 = ["cd185ad73b81ca4ca0ba0c78","f9820b8c28001faaa1d09d77","73cefed037ebdc7721849db8","9f6d65d0ef8854214412dd06","d6b9589ce15af5ec942c1ff5","446b69847bf6635afbbb2d25","e1770ad21f523c3ebceb8a2a"], FPS_V320 = ["f6cb0e241c60798598251429","7eaa0c32401ee7fc12fa172c","e046d6678048b7035a2f8be3","d2d9cb13d48624a103bc5b6f","7bf10bb2cf30b33f2f0cc4c8","53386f320f61fd550ae17574","c0a1923551dc29e2e1b22302"], FPS_V322 = ["df4370818245dbe1118e3661","cc13af9daf8a46d58a30549e","1b7a6d8b7e4d5d5a2529847d","5cb01fcdaa35b1b031e25828","ec2a8491de9937c536226a28","ada8e36416ec75279b6f28cf","edcbf0478bc7ebff45163506"];
test('batch 9a off: the first 150 s of the seven matches are v3.19\'s exactly', () => { assert.deepStrictEqual(short(...SETS.v319), FPS_V319); });
test('batch 9b off: the first 150 s of the seven matches are v3.20\'s exactly', () => { assert.deepStrictEqual(short(...SETS.v320), FPS_V320); });
test('the tap-target fix off: the first 150 s of the seven matches are v3.23\'s exactly', () => { assert.deepStrictEqual(short(...SETS.v322), FPS_V322); });
const FPS_V324 = ["73a61481d2d8773adbfe1aec","6ee2d5015cca59046dc6bbf1","01c58b80043778df253937d8","58dceb8861465c8c48e38803","a9bad770dfbf4d13d62aca77","ad1631ac5dc7d2dd130295cc","c8bff9c9fa0dc3bd5c917735"]; // v3.24: only the save's switch record differs: the AI has no tapped targets (tests/slow/determinism-v324.test.js)
test('batch 9c\'s balance off: the first 150 s of the seven matches are v3.24\'s exactly', () => { assert.deepStrictEqual(short(...SETS.v324), FPS_V324); });
const FPS_V325 = ["8e48ec4721c48f30e85b62ad","3ffd2155b10d3786a779cd41","3d0a464cde0a812fc19c3e4a","9926b7e3593dc15188d24abe","fc6c522267d9262d83c20952","870d8780cd20101074d5e7ec","de19f1469348b8bbd304883d"]; // v3.25: batch 9c's numbers and AI settings
test('batch 9d off: the first 150 s of the seven matches are v3.25\'s exactly', () => { assert.deepStrictEqual(short(...SETS.v325), FPS_V325); });
const FPS_V327 = ["17b21a658a071a8145e0e076","58eacd1ae538cd19096c0c69","649551c6135e8ecdab6a9f2b","c817a1ec6f46f23c264e33ef","0a37404f41faec208be1afeb","b0069b5c0f53b7a89bd2744c","373fc6ea1364eb9801eeca2a"]; // v3.27: batch 9d's Gnatcloud, openings and numbers
test('batch 9e off: the first 150 s of the seven matches are v3.27\'s exactly', () => { assert.deepStrictEqual(short(...SETS.v327), FPS_V327); });
const FPS_V328 = ["19171716ce78c6df26df76c7","303af54ce413ecd707b74ca9","af64d84f03eb0e304abf9429","92b2a686caa654ee0a8dc739","832ad360879dfa46cd7a5078","891830f460c905871741de57","248c1dbb53d4fdafda0f478a"]; // v3.28: batch 9e's numbers and AI changes
test('every switch on: the first 150 s of the seven matches are as recorded', () => { assert.deepStrictEqual(short(...SETS.v328), FPS_V328); });
