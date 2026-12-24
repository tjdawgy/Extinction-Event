// v3.22 (batch 9b): the seven whole fingerprint matches with every switch on. Intended rules change: re-record with
// node tests/fingerprints.js --print and say so in the commit.
const test = require('node:test'), assert = require('node:assert'), { modern, ALL7, SETS } = require('../fingerprints');
const FP_V322 = ["c37f200eb589affce24bc49dffe46ec65d6482b3662cc2b4d16987b6612b1b22","48178ea7e162663fdb145be3fc218db582dfb058440183f4efda1c4be0fd3a2d","1c1a2aa88729c38741673201d9862307518b92d6c04bc010af90c66d1998e7b4","04e56256a5c0c84c7a4ebde978cd8ac421a63bf9609ba2d5919b1654cd4dfd7b","086d014127204db215876c1bbf82bf1cc03417d6c0bb215ee7674c132af2a2c8","c0b649fa13b2e5481712d72ba267b8e814ac4562bd62afdbfa4116e81737cf5b","855b1ac5e23e8735340260f4f1de9d93c7cf23fd2e31cfc0d72ed36b0173a95a"];
ALL7.forEach((m, i) => test(`v3.22 (every switch on): ${m[0]} reproduces FP_V322 exactly`, () => { assert.deepStrictEqual(modern(...SETS.v322, [m]), [FP_V322[i]]); }));
