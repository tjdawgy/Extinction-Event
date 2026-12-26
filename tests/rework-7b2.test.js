// v3.09 (batch 7b2): the Lancer's bolt 14 → 12 (permanent since v3.19). The meteor half of the batch was replaced by 7d's
// percentages (tests/rework-7d.test.js).
const test = require('node:test');
const assert = require('node:assert');
const { loadSim, pin } = require('./load-sim');
const sim = loadSim();
const game = () => sim.newGame('normal', { seed: 3, factions: ['axiarchs', 'lastfist'] });

test('B2: the Lancer fires 12 a bolt; the Codex reads the same; UDEF untouched', pin(['b9c', 'b9d'], () => {
  assert.strictEqual(sim.rwD(game(), 'lancer').dmg, 12); assert.strictEqual(sim.rwShow(null, 'lancer').dmg, 12);
  assert.notStrictEqual(sim.UDEF.lancer.dmg, 12);
})); // v3.25: batch 9c's number is checked in tests/rework-9c.test.js
