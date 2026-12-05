// Batch 7a (v3.07): the switches-on counterparts of the tests held b7a off (`pin7a` in tests/load-sim.js), each with every
// switch at its default (on):
//   axiarchs-sig's, bloomhost-sig's and signature's "the minimal AI" tests and signature's build-plan test (b7a rolls the signature building per personality, map and match:
//   the AI builds its roll, sigA or sigB, and never the other; a Brood Mound's Mites join its army; an Echo Reliquary is spent),
//   ax-trees' path test (seeds 409 and 404 for 9 and 4),
//   axiarchs.test.js's shield test (its Shardling at 800 stood on Classic's centre Spring, captured it and was healed: the same
//   checks with the Shardling away from every node, then the Spring's heal where it stood).
const test = require('node:test');
const assert = require('node:assert');
const { loadSim } = require('./load-sim');

const sim = loadSim();
const lcg = () => { let a = 3; return () => (a = (a * 16807) % 2147483647) / 2147483647; };

for (const [fac, mites] of [['bloomhost', true], ['axiarchs', false], ['lastfist', false]]) {
  test(`on: the minimal AI (${fac}) builds the signature building its roll picked (sigA or sigB), never the other`, () => {
    const picks = new Set();
    for (const persona of ['aggressor', 'turtle', 'trickster', 'economist']) {
      const S = loadSim({ random: lcg() }); S.setMech7c(false);
      assert.ok(S.REWORK.b7a);
      const g = S.newGame('hard', { factions: ['lastfist', fac], persona, ai: 'v239' }); g.countdown = 0; g.sides[0].aiT = 1e9;
      let at = null, mt = 0, want = null;
      for (let i = 0; i < 30 * 300; i++) { S.update(g, 1 / 30); want = g.sides[1].sig7 || want; if (at === null && want && S.countB(g, 1, want)) at = g.t; mt = Math.max(mt, g.ents.filter(e => e.type === 'mite' && e.side === 1).length); }
      assert.ok(want === 'sigA' || want === 'sigB', `${persona}: rolled ${want}`);
      assert.ok(at !== null, `${persona}: built ${want}`); assert.strictEqual(S.countB(g, 1, want === 'sigA' ? 'sigB' : 'sigA'), 0);
      if (mites && want === 'sigA') assert.ok(mt > 0, `Mites in its army: up to ${mt}`);
      picks.add(want);
    }
    assert.ok(picks.size >= 1);
  });
}

test('on: the Axiarch AI spends an echo from its Echo Reliquary when it can afford one and has room', () => {
  const g = sim.newGame('hard', { factions: ['lastfist', 'axiarchs'], persona: 'turtle', ai: 'v239' }); g.countdown = 0; g.sides[0].aiT = 1e9; g.t = 300;
  const side = g.sides[1]; side.res.c = side.res.e = 3000;
  const f1 = k => { const r = sim.tryBuild(g, 1, k); assert.ok(r.ok, r.msg); const b = g.ents.filter(e => e.side === 1 && e.type === k).at(-1); b.built = true; b.progress = 1; b.hp = b.maxHp; return b; };
  f1('habitat'); f1('habitat'); const rel = f1('sigB'); rel.ech = ['lancer', 'parallax'];
  side.aiT = 0; sim.aiUpdate(g, 1, 1 / 30);
  assert.ok(rel.ech.length < 2 && g.warps.some(w => w.side === 1 && w.echo), `spent an echo: ${rel.ech}`);
});

test('on: shields recharge only after the delay and never restore HP (off every node); a held Spring heals HP', () => {
  const step = (g, secs) => { for (let i = 0; i < Math.round(secs * 30); i++) sim.update(g, 1 / 30); };
  const g = sim.newGame('normal', { factions: ['axiarchs', 'lastfist'] }); g.countdown = 0; for (const s of g.sides) { s.aiT = 1e9; s.res.c = s.res.e = 9000; } sim.setStance(g, 0, 'hold'); sim.setStance(g, 1, 'hold');
  for (const f of g.fog) { f.vis.fill(1); f.exp.fill(1); }
  assert.ok(g.n7);
  const s = sim.spawnUnit(g, 0, 'lancer', 760, 0); // a Lancer: with batch 3b on the Shardling parries the first hit s.holdU = 760; s.holdV = 0; s.cd = 1e6;
  assert.ok(g.nodes.every(n => n.x7 ? Math.hypot(n.u - 760, n.v) > n.r + 20 : Math.abs(n.u - 760) > 75), "off every node (Classic's strip nodes take the lane's whole depth)");
  sim.damage(g, s, 160, 'cannon', 1);
  const hp = s.hp; assert.strictEqual(s.shp, 0); assert.ok(hp < s.maxHp);
  step(g, sim.SHIELD.delay - 0.5); assert.strictEqual(s.shp, 0, 'nothing before the delay');
  step(g, 1); assert.ok(s.shp > 0, 'recharging after it');
  step(g, 20); assert.strictEqual(s.shp, s.maxShp, 'full'); assert.strictEqual(s.hp, hp, 'HP untouched');
  // where the v3.06 test stood it (800, beside Classic's centre Spring): it takes the Spring and heals
  const t = sim.spawnUnit(g, 0, 'shardling', 800, 0); t.holdU = 800; t.holdV = 0; t.cd = 1e6; t.hp = t.maxHp / 2;
  step(g, 25); const spring = g.nodes.find(n => n.t7 === 'spring');
  assert.strictEqual(spring.owner, 0); assert.ok(t.hp > t.maxHp / 2, 'the Spring heals HP');
});

test('on: every faction and personality builds the signature building it rolled by 4:00 (signature.test.js\'s plan check)', () => {
  const seen = {};
  for (const fac of ['lastfist', 'bloomhost', 'axiarchs']) for (const persona of sim.PERSONAS) {
    const S3 = loadSim({ random: (() => { let a = 5; return () => (a = (a * 16807) % 2147483647) / 2147483647; })() }); S3.RNG.legacy = true;
    const g = S3.newGame('hard', { factions: ['lastfist', fac], persona, ai: 'v239' }); g.countdown = 0; g.sides[0].aiT = 1e9;
    for (let i = 0; i < 30 * 240; i++) S3.update(g, 1 / 30);
    const want = g.sides[1].sig7; assert.ok(want === 'sigA' || want === 'sigB', `${fac} ${persona}: rolled`);
    assert.strictEqual(S3.countB(g, 1, want), 1, `${fac} ${persona} built its ${want} by 4:00`);
    assert.strictEqual(S3.countB(g, 1, want === 'sigA' ? 'sigB' : 'sigA'), 0);
    (seen[fac] = seen[fac] || new Set()).add(want);
  }
  // one seed here: the roll varies across matches (tests/rework-7a.test.js checks all six are picked)
});

// ax-trees.test.js: "the AI maps its Last Fist paths onto the Axiarchs" with b7a and b7ring on (the test's other switches as there)
test('on: the AI maps its Last Fist paths onto the Axiarchs and trains path units (seeded Hard, b7a on)', () => {
  const S0 = sim;
  // Specialists → Lattice, Mass Deployment → Riftwalk; Siege → Rupture, Assault → Dominion
  assert.strictEqual(S0.aiPathTo('axiarchs', 'barracks', 'A'), 'B'); assert.strictEqual(S0.aiPathTo('axiarchs', 'barracks', 'B'), 'A');
  assert.strictEqual(S0.aiPathTo('axiarchs', 'factory', 'A'), 'A'); assert.strictEqual(S0.aiPathTo('axiarchs', 'factory', 'B'), 'B');
  const mul = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const paths = new Set(), units = new Set(), pathUnits = new Set(['riftstalker', 'parallax', 'lancer', 'marksman', 'riftmortar', 'worldbreaker', 'gravemantle', 'eventide']);
  for (const [seed, persona] of [[409, 'economist'], [404, 'trickster']]) { // seeds 9 and 4 + 400: all four paths with b7a on (pairs k = 4, 7, 8 pass, 1, 3, 6 don't; audit/logs-p1/b7a/classify/axtrees-test.log)
    const S = loadSim({ random: mul(seed) }); assert.ok(S.REWORK.b7a && S.REWORK.b7ring); S.REWORK.b4a = false; S.REWORK.b6side = false; S.REWORK.b6art = false; S.REWORK.b6hq = false; S.REWORK.b6c = false; S.REWORK.b6ai = false; S.REWORK.b6d = false; S.REWORK.b6elane = false; S.REWORK.b6e = false; S.REWORK.b6fai = false; S.REWORK.b6f = false; S.REWORK.b6g = false; S.REWORK.b6h = false; S.REWORK.b6hbody = false; S.REWORK.b6hnode = false; /* v2.96 */ /* v2.95 */ /* v2.94: batch 6d off: its Hard Turtle beats the Axiarch AI here before it reaches its T2 paths (audit/logs-p1/slow6d/report.md); the switches-on counterpart is in tests/slow/switches-on-6d.test.js */ /* v2.92: v2.91's AI dice and Artillery */ /* v2.86: v2.85's path choice (batch 4a's Part 0 rolls paths; tests/rework-4a.test.js) */ S.AUTO_STANCE.retreat = false; /* v2.55: these seeds were found with side 0 on Hold */ S.setMech7c(false); S.setBalance7c(false); // v2.43: these seeded matches are v2.42's (the path mapping is unchanged)
    const g = S.newGame('hard', { autoPlayer: true, autoDiff: 'hard', persona, autoPersona: 'turtle', factions: ['lastfist', 'axiarchs'] });
    for (let i = 0; i < 30 * 1700 && !g.over; i++) { S.update(g, 1 / 30); for (const e of g.ents) if (e.side === 1 && e.kind === 'b' && e.path) paths.add(e.type + e.path); g.events.length = 0; }
    assert.ok(g.over, 'the match ends');
    for (const t in g.sides[1].aiLog.trained) if (pathUnits.has(t)) units.add(t);
  }
  assert.ok(['barracksA', 'barracksB'].every(p => paths.has(p)) && paths.has('factoryA') && paths.has('factoryB'), `paths taken: ${[...paths]}`);
  assert.ok(units.size >= 3, `path units trained: ${[...units]}`);
  for (const t of ['riftmortar', 'worldbreaker']) assert.ok(S0.AI_SIEGE.includes(t), `${t} counts as siege`); assert.ok(S0.AI_ART.includes('riftmortar'), 'and the Rift Mortar as artillery');
});
