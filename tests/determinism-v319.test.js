// v3.19 (batch 8a): the seven fingerprint matches with every switch on (tests/determinism.test.js holds v3.18's, b8a off). Intended
// rules change: re-record with node tests/fingerprints.js --print and say so in the commit.
const test = require('node:test');
const assert = require('node:assert');
const { modern, ALL7 } = require('./fingerprints');
const FP_V319 = ["671f5fc261925c1c65f70243e39af6b3cfab02b1ea50f991e1f4eb4bbbad0188","bc2db5768dd047b600e77703b1e3d09d2fe36acf13b52daa2b04529c3ae0df62","e10b04f4d6d9e95577721e7a9eb0277b4324aff4bf90c0526a5b657742d91a0b","7f2c02ad20ae5d96d37474b489ebe080e6feb98c92789dc2962fb52aa47b714b","a531d43a6d50b3bed7355684be3d20936ed0d280da38812b88f34df9f5f97f1f","236b200be6348f43b37dda5c83b753c8e79acbb518d6c51d64b3bd8c37649346","fb10fcdcd3a551ed484886beb97ca9f0b9df39d986c4e0e0f05197ada0f2bf6f"]; // recorded on v3.19 (every switch on)
test('v3.19: the seven matches (one per map family), every switch on, reproduce FP_V319 exactly', () => {
  assert.deepStrictEqual(modern({}, null, ALL7), FP_V319);
});
