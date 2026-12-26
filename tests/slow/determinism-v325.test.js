// v3.25 (batch 9c): the seven whole fingerprint matches with batch 9d off: the balance pass's numbers and the refreshed AI settings
// (REWORK.b9c). They must never change (they were recorded on v3.25).
const test = require('node:test'), assert = require('node:assert'), { modern, ALL7, SETS } = require('../fingerprints');
const FP_V325 = ["107db5a9969c3a655823683593244e7542546ae0be808e152b1a31c730435cfa","a61733c0d20e81955fb58bcb6692ecdf43f1a54178624e3af5bb709dd2f9b76d","9b97618eda15f0ac753335056135a54e01fc7d039a4623f870013b7f2c3dea36","bcf9945abb868d48f99855085eff205dcc97f78809ff259e1a875191ca7297b5","094824ec0b7331e62c62ea10c227e8660b26535fdc394ebd95e8d157f9001946","77b64ea2fc0fc2380565d77d79c1cf13d09c8656d090fcd20b8da0185fed4c0b","89a45bb81b25d97e720239b9cfe4c3234df5e970c095fa550430e67b4a4112dc"];
ALL7.forEach((m, i) => test(`v3.25 (batch 9d off): ${m[0]} reproduces FP_V325`, () => { assert.deepStrictEqual(modern(...SETS.v325, [m]), [FP_V325[i]]); }));
