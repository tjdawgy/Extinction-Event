// v2.58: every AI-vs-AI match ends by the limit on every difficulty (moved from tests/extinction.test.js). v3.08 (batch 7b): the 30:00
// limit, and a match that reaches it is a draw. v3.09 (batch 7b2): was tests/slow/switches-on-7b.test.js; the v3.07 storm copy (27:00) is retired.
const test = require('node:test');
const assert = require('node:assert');
const { loadSim } = require('../load-sim');

const sim = loadSim();
test('AI vs AI always finishes by 30:00, on every difficulty', () => {
  for (const d of ['easy', 'normal', 'hard']) for (let m = 0; m < 3; m++) {
    const g = sim.newGame(d, { autoPlayer: true, autoDiff: d });
    assert.ok(g.x7b);
    for (let i = 0; i < 30 * 1810 && !g.over; i++) sim.update(g, 1 / 30);
    assert.ok(g.over && g.t <= sim.EV7B.limit + 0.1, `${d}: over ${g.over} at ${g.t.toFixed(0)} s`);
    if (g.t >= sim.EV7B.limit - 0.1) assert.strictEqual(g.result.how, 'draw');
  }
});
