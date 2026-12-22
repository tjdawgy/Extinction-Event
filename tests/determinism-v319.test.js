// v3.19 (batch 8a): the seven fingerprint matches with every switch on (tests/determinism.test.js holds v3.18's, b8a off). Intended
// rules change: re-record with node tests/fingerprints.js --print and say so in the commit.
const test = require('node:test');
const assert = require('node:assert');
const { modern, ALL7 } = require('./fingerprints');
const FP_V319 = [];
test('v3.19: the seven matches (one per map family), every switch on, reproduce FP_V319 exactly', () => {
  assert.deepStrictEqual(modern({}, null, ALL7), FP_V319);
});
