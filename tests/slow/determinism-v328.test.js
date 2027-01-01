// v3.28 (batch 9e): the seven whole fingerprint matches with every switch on: batch 9e's numbers and AI changes (REWORK.b9e). A later change
// to how the game plays goes behind a switch and records its own set.
const test = require('node:test'), assert = require('node:assert'), { modern, ALL7, SETS } = require('../fingerprints');
const FP_V328 = ["a0071396f2b0a17e517f060942e1a1553cf02fca6ba98d84486c461f78519e71","cc1b41877f369798f26906d032a9201d9b8de07dc614ad19c69f6e6a84034c3d","dad74c5c5e88ed6df94ea6c733e017559e781fe20337e8eb61e28be2cd336220","1ea0dcc39a4d99db441e98bfe64996a80540f819a11e97ea8ee79e1973dac337","0478859a3476ecf9ce01c5b4f68ae68fda9d6274f34db50971ed8fe26435703a","e96896d71d541ecbfe5bcdc17a680495fae72c2a88a14cdcf1334f37a997b788","bfbb7f406793a439cf42191d1fb9a7ed3d9d4ea0ab00c2e1a0ea48601f699c43"];
ALL7.forEach((m, i) => test(`v3.28: ${m[0]} reproduces FP_V328`, () => { assert.deepStrictEqual(modern(...SETS.v328, [m]), [FP_V328[i]]); }));
