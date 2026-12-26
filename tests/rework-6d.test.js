// v2.94 (batch 6d, docs/FACTION_REWORK.md "Batch 6d"): the AI personality fix (REWORK.b6ai) and the faction balance (REWORK.b6d),
// src/sim/rework-6d.js. Fingerprints (FP_V294A, FP_V294) are in tests/determinism.test.js.
const test = require('node:test');
const assert = require('node:assert');
const { loadSim } = require('./load-sim');
const sim = loadSim();
const J = x => x === undefined ? x : JSON.parse(JSON.stringify(x)); // values from the SIM's sandbox, compared as plain data
const same = (a, b, m) => assert.deepStrictEqual(J(a), J(b), m);
const game = (rework, o = {}) => sim.newGame(o.diff || 'hard', Object.assign({ seed: 5, factions: ['lastfist', 'axiarchs'], rework }, o));

// v3.21: b9b held off (intended: the new rosters replace this pool; their counterpart is in rework-9b.test.js)
test('b6ai: Hard rolls Boomer, Economist and Turtle in equal thirds for every faction; Easy and Normal take no batch 6d plan', () => {
  same(sim.B6AI.pool, ['boomer', 'economist', 'turtle']);
  for (const fac of ['lastfist', 'bloomhost', 'axiarchs']) {
    const n = { boomer: 0, economist: 0, turtle: 0 };
    for (let seed = 1; seed <= 300; seed++) n[game({ b9b: false }, { seed, factions: [fac, fac] }).sides[1].persona.kind]++;
    for (const k in n) assert.ok(n[k] > 70 && n[k] < 130, `${fac} ${k}: ${n[k]} of 300 with b6ai on`);
  }
  same(sim.AI_PRESETS.hard.byFac.axiarchs.kinds, ['boomer', 'boomer', 'turtle'], 'v2.93\'s Axiarch pool (2/3 Boomer) is untouched');
  for (const diff of ['easy', 'normal']) for (let seed = 1; seed <= 20; seed++) {
    const a = game({ b9b: false }, { seed, diff }).sides[1].persona;
    assert.ok(!a.b6, `${diff}: no batch 6d plan`);
  }
});

test('b6ai: the Turtle and the Economist take their batch 6d plans; the Boomer none', () => {
  const E = game(undefined, { persona: 'economist' }).sides[1].persona, T = game(undefined, { persona: 'turtle' }).sides[1].persona;
  const B = game(undefined, { persona: 'boomer' }).sides[1].persona;
  assert.ok(E.b6 && T.b6 && !B.b6);
  same(E.plan, sim.B6AI.eco.plan); assert.strictEqual(E.refDelta, sim.B6AI.eco.refDelta);
  assert.strictEqual(E.plan.filter(t => t === 'refinery').length, 3, 'the Economist builds three Refineries (v2.93\'s cap cut its third)');
  same(T.plan, sim.B6AI.turtle.plan); assert.ok(T.plan.includes('turret'), 'the Turtle still builds its Turret');
  assert.strictEqual(T.deadline, sim.B6AI.turtle.deadline);
});

test('b6ai: the Economist spends past its cap; the Turtle attacks on army size, on time, and after a won defence', () => {
  const g = game(), E = sim.rollPersona('economist', 'hard', 'lastfist', 'hard', g), T = sim.rollPersona('turtle', 'hard', 'lastfist', 'hard', g);
  const Z = P => sim.dialsOf(P.kind, 'Hard', !!P.b6); assert.strictEqual(Z(E).flush, sim.B6AI.eco.cap); assert.strictEqual(Z(T).flush, 900); // v3.20: dials
  const c = (o) => Object.assign({ myV: 0, thV: 0, threat: false, nSiege: 0, siegeLine: 500 }, o);
  g.t = 400;
  same(sim.aiB6ai(g, 1, Z(E), c({ myV: 1200, thV: 1000 })), [null, 'all'], 'the Economist: its army leads');
  assert.strictEqual(sim.aiB6ai(g, 1, Z(E), c({ myV: 1050, thV: 1000 })), null, 'not by enough');
  assert.strictEqual(sim.aiB6ai(g, 1, Z(E), c({ myV: 1200, thV: 1000, threat: true })), null, 'not while threatened');
  g.t = 200; assert.strictEqual(sim.aiB6ai(g, 1, Z(T), c({ myV: 1000, thV: 1100 })), null, 'the Turtle waits early with an even army');
  same(sim.aiB6ai(g, 1, Z(T), c({ myV: sim.B6AI.turtle.army, thV: 2000, nSiege: 2 })), [500, 'siege'], 'a big enough army goes');
  g.t = sim.B6AI.turtle.at + 1; assert.ok(sim.aiB6ai(g, 1, Z(T), c({ myV: 1000, thV: 1100 })), 'by its time, an even army goes');
  g.t = 200; g.sides[1].lastDanger = 190; assert.ok(sim.aiB6ai(g, 1, Z(T), c({ myV: 800, thV: 700 })), 'a defence won: counterattack');
});

test('b6d: a kill pays the Salvage Yard\'s share (batch 6d\'s, 9c\'s since v3.25)', () => {
  {
    const g = sim.newGame('hard', { seed: 3, factions: ['lastfist', 'axiarchs'] }); g.countdown = 0; const pct = sim.sig9c(g, 'yard', 'pct', sim.B6D.yard.pct);
    const s = g.sides[0]; s.res.c = s.res.e = 9e4; assert.ok(sim.tryBuild(g, 0, 'sigA').ok);
    const y = g.ents.find(e => e.type === 'sigA' && e.side === 0); y.built = true; y.hp = y.maxHp;
    const m = sim.spawnUnit(g, 0, 'rifle', 900, 0), foe = sim.spawnUnit(g, 1, 'lancer', 920, 0); void m;
    const c0 = s.res.c; sim.kill(g, foe, 0, 'rifle');
    assert.strictEqual(s.res.c - c0, Math.round(sim.UDEF.lancer.cost.c * pct), `Salvage at ${pct}`);
  }
});
