// The Extinction Event (v2.6): how the match ends before any extinction event. SIM only.
// v3.09 (batch 7b2): the v3.07 building storm, its 5 s end window, the 27:00 limit and their saves are gone (since 7b); the
// extinction events, the 30:00 Draw and a fallen HQ ending the match at once: tests/rework-7b.test.js, tests/switches-on-7b.test.js.
const test = require('node:test');
const assert = require('node:assert');
const { loadSim } = require('./load-sim');

const sim = loadSim();
sim.BREAK.prod.on = false; // v2.69: these tests shield an HQ with any finished building (the rule before v2.69); tests/base-break.test.js covers the production rule
function quiet(t) { // AI off, the given game time already played
  const g = sim.newGame('normal');
  for (const s of [0, 1]) { g.sides[s].aiT = 1e9; g.sides[s].stance = 'hold'; g.sides[s].res.c = g.sides[s].res.e = 1e6; }
  g.t = t;
  return g;
}
const build = (g, s, type) => { sim.tryBuild(g, s, type); const b = g.ents.filter(e => e.type === type && e.side === s).pop(); b.built = true; b.progress = 1; b.hp = b.maxHp; return b; };

test('ending: a fallen HQ at once; both HQs in the same tick go to the score', () => {
  // immediate (settled at the end of the tick)
  let g = quiet(600); sim.kill(g, g.sides[1].hq, 0); sim.update(g, 1 / 30);
  assert.ok(g.over && g.winner === 0 && g.result.how === 'hq');
  // both HQs in the same tick: never code order
  g = quiet(600); build(g, 0, 'refinery'); sim.kill(g, g.sides[0].hq, 1); sim.kill(g, g.sides[1].hq, 0); sim.update(g, 1 / 30);
  assert.ok(g.over && g.result.how === 'score' && g.result.reason === 'both' && g.winner === 0, JSON.stringify(g.result));
});
