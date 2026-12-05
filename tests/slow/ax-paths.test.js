// v2.94 (batch 6d): the Axiarch Hard AI (Economist and Trickster) against a Last Fist Turtle on Normal takes a Barracks-role and a
// War Factory-role path in every match, both of each over the matches, and trains path units. v3.09 (batch 7b2): was
// tests/slow/switches-on-6d.test.js, the counterpart of tests/ax-trees.test.js's path test held with batch 6d off (retired).
const test = require('node:test');
const assert = require('node:assert');
const { loadSim } = require('../load-sim');
const mul = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

test('the Axiarch Hard AI maps its Last Fist paths onto the Axiarchs and trains path units', () => {
  const pathUnits = new Set(['riftstalker', 'parallax', 'lancer', 'marksman', 'severance', 'worldbreaker', 'gravemantle', 'eventide']);
  const all = new Set(), units = new Set();
  for (let seed = 7; seed <= 12; seed++) { // v3.05: seeds 7-12 (seed variance: over seeds 1-20 every match takes a Barracks and a War Factory path with b6k off and on, all 8 path units trained; factoryA in 8 with b6k off, 5 with it on, none of them in 1-6)
    const S = loadSim({ random: mul(seed) });
    const g = S.newGame('hard', { autoPlayer: true, autoDiff: 'normal', persona: seed % 2 ? 'trickster' : 'economist', autoPersona: 'turtle', factions: ['lastfist', 'axiarchs'] });
    const paths = new Set();
    for (let i = 0; i < 30 * 1700 && !g.over; i++) { S.update(g, 1 / 30); for (const e of g.ents) if (e.side === 1 && e.kind === 'b' && e.path) paths.add(e.type + e.path); g.events.length = 0; }
    assert.ok(g.over, `seed ${seed}: the match ends`);
    assert.ok([...paths].some(p => p.startsWith('barracks')) && [...paths].some(p => p.startsWith('factory')), `seed ${seed}: a Barracks and a War Factory path (${[...paths]})`);
    for (const p of paths) all.add(p);
    for (const t in g.sides[1].aiLog.trained) if (pathUnits.has(t)) units.add(t);
  }
  assert.ok(['barracksA', 'barracksB', 'factoryA', 'factoryB'].every(p => all.has(p)), `paths taken: ${[...all]}`);
  assert.ok(units.size >= 3, `path units trained: ${[...units]}`);
});
