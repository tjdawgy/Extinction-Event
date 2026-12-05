// v3.08 (batch 7b): the counterpart of tests/slow/storm-limit.test.js (held with b7b off): with every switch on, AI vs AI always
// finishes by the 30:00 limit on every difficulty, and a match that reaches it is a draw.
const test = require('node:test');
const assert = require('node:assert');
const { loadSim } = require('../load-sim');

const sim = loadSim();
test('7b on: AI vs AI always finishes by 30:00, on every difficulty', () => {
  for (const d of ['easy', 'normal', 'hard']) for (let m = 0; m < 3; m++) {
    const g = sim.newGame(d, { autoPlayer: true, autoDiff: d });
    assert.ok(g.x7b);
    for (let i = 0; i < 30 * 1810 && !g.over; i++) sim.update(g, 1 / 30);
    assert.ok(g.over && g.t <= sim.EV7B.limit + 0.1, `${d}: over ${g.over} at ${g.t.toFixed(0)} s`);
    if (g.t >= sim.EV7B.limit - 0.1) assert.strictEqual(g.result.how, 'draw');
  }
});
