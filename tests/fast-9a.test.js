// v3.20 (batch 9a, step 3): the fast headless loader and the match farm (audit/sim/fast.js, farm.js) play exactly the game's matches.
// The whole matches: tests/slow/determinism-v3*.test.js run through the fast loader against fingerprints recorded without it.
const test = require('node:test'), assert = require('node:assert');
const { short, ALL7 } = require('./fingerprints'), { loadFast } = require('../audit/sim/fast'), { playJob } = require('../audit/sim/farm');

test('fast mode: the first 150 s of a match on every kind of map end in the same state as in the game\'s own loader, one after another in one process', () => {
  const some = [0, 3, 5, 6].map(i => ALL7[i]), fast = loadFast(1, { keys: false }); fast.reseed(9); // keys off: the saved text itself
  assert.deepStrictEqual(short({}, null, some, fast), short({}, null, some));
});

test('fast mode: a farm job gives the same result whatever the process played before it', () => {
  const S = loadFast(1), job = { map: 'classic', f: ['axiarchs', 'bloomhost'], p: ['boomer', 'turtle'], seed: 77, maxT: 200, stuck: 1 };
  const { stateHash } = require('../audit/sim/fast'), run = X => { X.reseed(4); const g = X.newGame('hard', { seed: 8, map: 'frontier', autoPlayer: true, autoDiff: 'hard', factions: ['axiarchs', 'lastfist'] }); g.countdown = 0; for (let i = 0; i < 60 * 90; i++) { X.update(g, X.TICK); g.events.length = 0; } return stateHash(X, g); };
  assert.strictEqual(run(S), run(loadFast(1, { keys: false })), 'the farm\'s uniform units: the same state');
  const a = playJob(S, job); playJob(S, { map: 'frontier', f: ['bloomhost', 'lastfist'], p: ['economist', 'boomer'], seed: 5, maxT: 60, dials: [{ raid: 2, 'mix': { cheap: 2 } }, null] }); const b = playJob(S, job);
  assert.deepStrictEqual(b, a); assert.deepStrictEqual(playJob(loadFast(3), job), a);
});
