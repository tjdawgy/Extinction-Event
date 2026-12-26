// v3.21 (batch 9b): the new AI personalities (src/sim/ai-roster.js, docs/AI_SEARCH.md "9b"; the first test holds 9d's rolled openings off, tests/rework-9d-balance.test.js checks them on). Off = v3.20's AI: tests/determinism.test.js and
// tests/slow/determinism-v320.test.js.
const test = require('node:test'), assert = require('node:assert');
const { loadFast } = require('../audit/sim/fast');
const S = loadFast(1, { keys: false, exports: ['aiUpdate', 'visibleTo', 'side6Ai1', 'close9', 'aiDiff', 'WHO9', 'rwInit', 'aiPathRoll', 'ai7f2', 'B8A', 'rangeUnits', 'ctlBase', 'armyValue', 'roster9c'] });
const FAC = Object.keys(S.ROSTER9), ALL = FAC.flatMap(f => Object.keys(S.ROSTER9[f]).map(k => [f, k]));
const make = (f, who, o = {}) => { S.reseed(1); const g = S.newGame(o.diff || 'hard', { seed: o.seed || 11, map: o.map || 'classic', autoPlayer: true, autoDiff: o.diff || 'hard', factions: [f, o.foe || 'lastfist'], who9: [who, null], persona: 'boomer', ...(o.rw ? { rework: o.rw } : {}) }); g.countdown = 0; return g; };
const run = (g, T) => { while (!g.over && g.t < T) { S.update(g, S.TICK); g.events.length = 0; } return g; };
test('every personality: its settings load, its name is known, and it plays', () => {
  for (const [f, k] of ALL) {
    const g = make(f, k, { rw: { b9d: false } }), X = S.roster9c(g, f, k), Z = S.dial9(g, 0); assert.strictEqual(g.sides[0].persona.who9, k); assert.strictEqual(S.personaName(g.sides[0].persona), S.WHO9[k]);
    for (const [d, v] of Object.entries(X.set)) { if (typeof v === 'object' && !Array.isArray(v)) for (const q in v) assert.strictEqual(Z[d][q], v[q], `${f} ${k} ${d}.${q}`); else assert.deepStrictEqual(JSON.parse(JSON.stringify(Z[d])), v, `${f} ${k} ${d}`); }
    run(g, 90); assert.ok(Object.keys(g.stats.sides[0].bBuilt).length > 0, `${f} ${k} builds`);
  }
});
test('a normal match picks from the faction\'s roster; a side named by the old way, or with the switch off, plays v3.20\'s AI', () => {
  for (const f of FAC) {
    const seen = new Set(); for (let i = 0; i < 60; i++) { const g = S.newGame('hard', { seed: 500 + i, map: 'classic', factions: ['lastfist', f] }); seen.add(g.sides[1].persona.who9); assert.strictEqual(g.sides[0].persona, undefined); }
    assert.deepStrictEqual([...seen].sort(), Object.keys(S.ROSTER9[f]).sort(), f);
    const off = S.newGame('hard', { seed: 1, map: 'classic', factions: ['lastfist', f], rework: { b9b: false } }); assert.ok(!off.sides[1].dials && !off.sides[1].persona.who9);
    const old = S.newGame('hard', { seed: 1, map: 'classic', factions: ['lastfist', f], persona: 'turtle' }); assert.ok(!old.sides[1].dials && old.sides[1].persona.kind === 'turtle');
  }
});
test('Normal and Easy play the same plans with that difficulty\'s reactions, and nothing is given to them or to Hard', () => {
  for (const [f, k] of ALL) {
    const G = ['easy', 'normal', 'hard'].map(d => make(f, k, { diff: d })), Z = G.map(g => S.dial9(g, 0)), T = ['Easy', 'Normal', 'Hard'].map(l => S.dialsOf(S.ROSTER9[f][k].base, l));
    for (const [i, g] of G.entries()) { assert.strictEqual(g.sides[0].persona.who9, k); if (i !== 1) for (const q of ['think', 'mistakes', 'gather']) assert.strictEqual(Z[i][q], T[i][q], `${k} ${q}`); assert.deepStrictEqual(JSON.stringify(g.sides[0].res), JSON.stringify(g.sides[1].res)); }
    for (const q of ['mix', 'units', 'nodes', 'exFrom', 'exMax', 'sgMin', 'pathBarracks', 'pathFactory', 'pathAir', 'closeAt']) for (const i of [0, 1]) assert.deepStrictEqual(JSON.stringify(Z[i][q]), JSON.stringify(Z[2][q]), `${f} ${k} ${q}`);
    assert.ok(Z[0].think > Z[1].think && Z[1].think > Z[2].think && Z[0].mistakes > Z[1].mistakes && Z[1].mistakes > Z[2].mistakes);
    // v3.23: Normal stands between the two on army size, waves, caution, economy and tech, by decisions alone
    const D = G.map(g => S.aiDiff(g, 0)); for (const q of ['armyCap', 'wave']) assert.ok(D[0][q] < D[1][q] && D[1][q] < D[2][q], q); assert.ok(D[0].fieldEdge > D[1].fieldEdge && D[1].fieldEdge > D[2].fieldEdge);
    assert.deepStrictEqual([D[0].maxTier, D[1].maxTier, D[1].t3At, D[2].maxTier, D[2].t3At, D[1].eco, D[1].nodes], [2, 3, 720, 3, undefined, false, true]);
    run(G[0], 60); run(G[1], 60);
  }
});
test('no hidden information: what a personality decides doesn\'t change when everything it can\'t see does', () => {
  let noUnits = 0; for (const [i, [f, k]] of ALL.entries()) for (const map of [['classic', 'dustbasin', 'twolane'][i % 3]]) {
    let hidden = 0, bld = 0;
    for (const at of [100, 180, 260]) {
    const play = lie => {
      const g = run(make(f, k, { map, foe: FAC[i % 3] }), at + i);
      if (lie) { // the enemy's money, its unseen army gone, its unseen buildings changed
        const hid = e => e.side === 1 && !S.visibleTo(g, 0, e); g.sides[1].res.c = 99999; g.sides[1].res.e = 9999; g.sides[1].stance = 'attack'; g.sides[1].persona.kind = 'turtle';
        const n = g.ents.length; g.ents = g.ents.filter(e => !(e.kind === 'u' && hid(e))); lie.n += n - g.ents.length; for (const e of g.ents) if (e.kind === 'b' && hid(e)) { e.hp *= 0.5; e.upgrading = true; lie.b++; }
      }
      for (let q = 0; q < 3; q++) { g.sides[0].aiT = 0; g.sides[0].t7 = 0; S.side6Ai1(g, 0, S.TICK); }
      const side = Object.assign({}, g.sides[0]); delete side.hq; delete side.slots;
      return JSON.stringify([side, g.ents.filter(e => e.side === 0).map(e => [e.id, e.type, e.kind === 'b' ? [e.queue, e.upgrading, e.path] : [e.p7, e.po, e.holdU, e.tgt]])]);
    };
    const lie = { n: 0, b: 0 }, a = play(null), b = play(lie); hidden += lie.n; bld += lie.b; assert.strictEqual(b, a, `${f} ${k} on ${map} at ${at}`);
    }
    assert.ok(bld > 0, 'enemy buildings were hidden'); if (!hidden) noUnits++;
  }
  assert.ok(noUnits <= 1, 'enemy units were hidden from all but one at most (an early rush can see everything)');
});
test('closeAt: before its time the dials are as they are, after it the big siege needs only an even fight', () => {
  const g = make('lastfist', null), Z = Object.assign({}, S.dial9(g, 0), { closeAt: 600, sgAhead: 2 });
  g.t = 599; assert.strictEqual(S.close9(g, Z), Z); g.t = 600; const C = S.close9(g, Z); assert.ok(C.sgAhead < 1.2 && C.sgAgain <= 30 && Z.sgAhead === 2);
  g.t = 1700; const T = S.dialsOf('boomer', 'Hard'); assert.strictEqual(S.close9(g, T), T, 'today\'s personalities never use it');
});
// Counterpart of rework-6i's air test (held off with b9b there): Bloomhost's Armored Fist is a ground army with Bilecasters behind it
test('Bloomhost\'s Armored Fist masses Bilecasters behind its ground army and builds next to no aircraft', () => {
  const n = { siege: 0, air: 0, all: 0 };
  for (const seed of [24, 28]) { const T = run(make('bloomhost', 'armor', { seed }), 900).stats.sides[0].built; for (const t in T) { const d = S.UDEF[t], v = d.cost ? T[t] * (d.cost.c + d.cost.e) : 0; n.all += v; if (d.air) n.air += v; if (S.mixOf9(t) === 'siege') n.siege += v; } }
  assert.ok(n.air < n.all * 0.1 && n.siege > n.all * 0.1, JSON.stringify(n));
});
// Counterparts of the tests that hold b9b off because a personality's own dials now decide (rework-4a, switches-on-6i: the upgrade path;
// rework-8a: the Turtle's committed attack and its half's Feral pack)
test('the upgrade path follows the personality\'s own pathKeep, once a match', () => {
  for (const [f, k, lo, hi] of [['lastfist', 'armor', 1, 1], ['bloomhost', 'trickster', 1, 1], ['lastfist', 'boomer', 0.5, 0.7]]) {
    let keep = 0; for (let seed = 1; seed <= 200; seed++) { const g = make(f, k, { seed }), p = S.aiPathRoll(g, 0, 'factory', 'A'); if (p === 'A') keep++; assert.strictEqual(S.aiPathRoll(g, 0, 'factory', 'A'), p); }
    assert.ok(keep / 200 >= lo && keep / 200 <= hi, `${f} ${k}: ${keep} of 200`);
  }
});
test('Last Fist\'s new Turtle commits its whole army from its own 17:00, not before, and once; it clears its half\'s pack from 8:00', () => {
  const field = () => { const g = make('lastfist', 'turtle', { map: 'frontier', foe: 'bloomhost', seed: 9 }); for (const s of g.sides) { s.aiT = 1e9; s.stance = 'hold'; } g.ents = g.ents.filter(e => e.type === 'hq'); return g; };
  const army = (g, n) => { const B = S.ctlBase(0); for (let i = 0; i < n; i++) S.spawnUnit(g, 0, 'tank', B.u + (i % 4) * 20, B.v + Math.floor(i / 4) * 20); };
  const think = (g, t) => { g.t = t; const m = g.ents.filter(e => e.kind === 'u' && e.side === 0 && e.hp > 0); g.sides[0].t7 = 0; S.ai7f2(g, 0, { label: 'Hard' }, { kind: 'turtle' }, m, [], S.armyValue(m), 99999); return g.sides[0].p7; };
  const g = field(); army(g, 8); const by = S.dial9(g, 0).lastCall; assert.strictEqual(by, 1020);
  assert.ok(!think(g, 1000).k7, 'not before'); const p = think(g, by + 1); assert.ok(p.k7 && p.k7.force, 'its attack'); assert.ok(!think(g, by + 1 + S.B8A.turtle.dur + 5).k7, 'over'); assert.ok(!think(g, by + 500).k7, 'once');
  const pack = t => { const h = field(); army(h, 14); return think(h, t).f7; }; assert.ok(!pack(470)); assert.ok(pack(485));
});
test('Normal takes no tier 3 before 12:00, Hard does', () => {
  const t3 = d => { let n = 0; for (const [f, k] of [['lastfist', 'boomer'], ['bloomhost', 'combined'], ['axiarchs', 'economist']]) { const g = make(f, k, { diff: d, map: 'threelane', foe: f }); while (!g.over && g.t < 715) { S.update(g, S.TICK); g.events.length = 0; } n += g.ents.filter(e => e.side === 0 && e.kind === 'b' && (e.tier > 2 || (e.upgrading && e.tier === 2))).length; } return n; };
  assert.strictEqual(t3('normal'), 0); assert.ok(t3('hard') > 0);
});
test('every pad full and no Habitat: Hard sells a spare building to rebuild one; Normal, like Easy, does not (skill.eco)', () => {
  for (const f of FAC) for (const [d, want] of [['hard', true], ['normal', false], ['easy', false]]) {
    const g = S.newGame(d, { seed: 5, map: 'classic', factions: ['lastfist', f] }), side = g.sides[1], keep = side.aiT; g.sides[0].aiT = 1e9; side.aiT = 1e9;
    for (const t of ['barracks', 'refinery', 'refinery', 'refinery', 'reactor', 'reactor', 'factory', 'turret']) { side.res.c += 1000; side.res.e += 500; assert.ok(S.tryBuild(g, 1, t).ok, t); run(g, g.t + S.BDEF[t].time * 1.5 + 1); }
    side.res.e = 1000; side.res.c = 500; side.aiT = 0; run(g, g.t + 8);
    assert.strictEqual(g.ents.some(e => e.side === 1 && e.type === 'habitat'), want, `${f} ${d}`);
  }
});
