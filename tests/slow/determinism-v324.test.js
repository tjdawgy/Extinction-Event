// v3.24 (batch 9c, step 1): the seven whole fingerprint matches with batch 9c's balance off (v3.25's REWORK.b9c). The tap-target fix acts only on a side under direct
// control, so each match is also v3.23's letter for letter once the save's switch record reads as v3.23 wrote it (FP_V322). Intended rules
// change: re-record with node tests/fingerprints.js --print and say so in the commit.
const test = require('node:test'), assert = require('node:assert'), { modern, ALL7, SETS } = require('../fingerprints');
const FP_V324 = ["a1d2df2e54a4f60f8e0658b21eb2b916113177caa653d3a97620ce242d9568d9","d430c609e29f59ecdf788dff48feae46d9f15966f00f6ba755b13563d326a9e4","1e6ee21c97870e114d3759cc0528c85f469c238f6cd3d7753cdeba8243853d51","52a50bfdde7b4de2213990df3a5bfeeb25fd2c4df1e41d207d50919c037977e4","bfa51ad90180d76f094b53aa408b7ae6191f3f9f31802953ca515d255deb777c","79e75536c9af4f1296d1fc6d79e9ed363a3c08875108d7d8f27d9a15a4ca2c92","466b374d57bf6fd280aa162cd0c7258338ebbcd107c79858d27cd17ca73cd00e"];
const V322 = require('fs').readFileSync(require('path').join(__dirname, 'determinism-v322.test.js'), 'utf8').match(/FP_V322 = (\[[^\]]*\])/)[1];
ALL7.forEach((m, i) => test(`v3.24 (b9c off): ${m[0]} reproduces FP_V324, and FP_V322 under v3.23's switch record`, () => { assert.deepStrictEqual(modern(SETS.v324[0], [SETS.v324[1], SETS.v322[1]], [m]), [FP_V324[i], JSON.parse(V322)[i]]); }));
