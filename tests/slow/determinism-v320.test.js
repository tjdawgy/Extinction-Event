// v3.20 (batch 9a): the seven whole fingerprint matches (one per map family) that npm test's short check (tests/determinism.test.js) only
// begins. Intended rules change: re-record with node tests/fingerprints.js --print and say so in the commit.
const test = require('node:test'), assert = require('node:assert'), { modern, ALL7, SETS } = require('../fingerprints');
const FP_V320 = [];
ALL7.forEach((m, i) => test(`every switch on: ${m[0]} reproduces FP_V320 exactly`, () => { assert.deepStrictEqual(modern(...SETS.v320, [m]), [FP_V320[i]]); }));
