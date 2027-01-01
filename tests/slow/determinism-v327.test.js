// v3.27 (batch 9d): the seven whole fingerprint matches with batch 9e off: the blinding Gnatcloud, the varied openings and the new numbers
// (REWORK.b9d). They must never change (they were recorded on v3.27).
const test = require('node:test'), assert = require('node:assert'), { modern, ALL7, SETS } = require('../fingerprints');
const FP_V327 = ["4359d04314d54a02ff0a40baf9d9447ca93cdac71370840078cd35d699d26a80","086ae73924463b5c5535bd19b4b4736a66cec43f7edd8769d5bfcc948c4f022c","f8d61bdd26ed12b1d59e6709b233d9686a44d783a8a687834b0d8e61fd860b64","ed32b57011923be90a02a6c520223b78280b7e319f7762499c55059991fe7f28","fe5e84b0e49dea1c4c35465f090cfa6d2b7f848f05bbab6024102492e1b975bb","cc44bf7f5beec7fa4fdd844e98fd4448fd18a101a0eee940a3b51c852d8988dc","0a2e85d49dfef9f2cbd05c934fda9988bff3b1bea6c1921a02edc117c8d99d3c"];
ALL7.forEach((m, i) => test(`v3.27 (batch 9e off): ${m[0]} reproduces FP_V327`, () => { assert.deepStrictEqual(modern(...SETS.v327, [m]), [FP_V327[i]]); }));
