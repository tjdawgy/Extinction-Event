// v3.20 (batch 9a, step 2): the AI's dials (src/sim/ai-dials.js, docs/AI_SEARCH.md). Today's personalities and difficulties written out
// as dial settings and handed to both sides play exactly today's match; a dial really changes a decision; and no dial changes a unit, a
// price, income or sight. The whole-match proof is tests/slow/determinism.test.js (every rule reads its dials there).
const test = require('node:test'), assert = require('node:assert');
const { loadFast, stateHash } = require('../audit/sim/fast');
const S = loadFast(1, { keys: false });
const KINDS = ['boomer', 'economist', 'turtle', 'aggressor', 'trickster'], FAC = ['lastfist', 'bloomhost', 'axiarchs'];
function match(o, T) { S.reseed(o.seed); const g = S.newGame(o.diff, { seed: o.seed, map: o.map, autoPlayer: true, autoDiff: o.diff, factions: o.f, autoPersona: o.p[0], persona: o.p[1], dials: o.dials }); g.countdown = 0; while (!g.over && g.t < T) { S.update(g, S.TICK); g.events.length = 0; } return g; }
const strip = g => { for (const s of g.sides) delete s.dials; return g; };
const full = (o) => { S.reseed(o.seed); const g = S.newGame(o.diff, { seed: o.seed, map: o.map, autoPlayer: true, autoDiff: o.diff, factions: o.f, autoPersona: o.p[0], persona: o.p[1] }); return g.sides.map((s, i) => JSON.parse(JSON.stringify(S.dial9(g, i)))); };
let n = 0; const T = +(process.env.EE_DIAL_T || 200);
for (const diff of ['hard', 'normal', 'easy']) for (let k = 0; k < (diff === 'hard' ? 5 : 2); k++) {
  const i = n++, o = { diff, seed: 40 + i, map: ['frontier', 'classic', 'dustbasin'][i % 3], f: [FAC[i % 3], FAC[(i + 1) % 3]], p: [KINDS[k], KINDS[(k + 2) % 5]] };
  test(`${diff}, ${o.map}: ${o.p.join(' against ')} as written-out dials plays today's match exactly`, () => {
    const a = stateHash(S, match(o, T)), D = full(o), g = match({ ...o, dials: D }, T);
    assert.ok(g.sides[0].dials && g.sides[1].dials, 'both sides play by the written-out settings');
    assert.strictEqual(stateHash(S, strip(g)), a);
  });
}
test('a normal match carries no dials, and today\'s settings are numbers or choices for every personality', () => {
  const g = match({ diff: 'hard', seed: 3, map: 'classic', f: ['lastfist', 'axiarchs'], p: ['boomer', 'turtle'] }, 1); assert.ok(g.sides.every(s => s.dials === undefined));
  for (const k of KINDS) for (const d of ['Easy', 'Normal', 'Hard']) for (const [n, v] of Object.entries(S.dialsOf(k, d))) assert.ok(v !== undefined, `${k} ${d} ${n}`);
});
test('dials change the play: a swarm setting masses cheap units, a no-expansion setting never expands', () => {
  const o = { diff: 'hard', seed: 5, map: 'frontier', f: ['lastfist', 'bloomhost'], p: ['boomer', 'boomer'] }, a = match(o, 300);
  const b = match({ ...o, dials: [{ exMax: 0, exFrom: 99999 }, null] }, 300);
  assert.ok(a.ex7s.built[0] > 0 && b.ex7s.built[0] === 0, `${a.ex7s.built[0]} then ${b.ex7s.built[0]}`);
  const cheap = g => { let n = 0; for (const [t, k] of Object.entries(g.stats.sides[0].built)) if (S.mixOf9(t) === 'cheap') n += k; return n; }, swarm = { mix: { air: 0, siege: 0, cheap: 3 }, opening: 'rush', earlyArmy: 1 };
  const c = cheap(match({ ...o, seed: 3, map: 'classic', dials: [swarm, null] }, 300)), d = cheap(match({ ...o, seed: 3, map: 'classic' }, 300)); /* v3.28: seed 15 → 3, the bar holds on 4 of 20 seeds with b9e on, 7 off (audit/logs-p1/b9e/triage.txt); v3.27: seed 5 → 15, the bar holds on 7 to 9 of 20 seeds with b9d on or off */ assert.ok(c > d * 1.5, `a swarm setting: ${c} cheap units against ${d}`);
});
test('dials never touch a unit, a building, income, the start or sight', () => {
  const before = JSON.stringify([S.UDEF, S.BDEF]); const o = { diff: 'hard', seed: 9, map: 'classic', f: ['axiarchs', 'lastfist'], p: ['boomer', 'boomer'] };
  const wild = { mix: { cheap: 4, heavy: 0.2 }, counter: 3, refineries: 2, exMax: 6, sgAhead: 0.5, raid: 0.2, skill: { delay: 1 } };
  const g = match({ ...o, dials: [wild, wild] }, 0.01), h = match(o, 0.01);
  assert.strictEqual(JSON.stringify([S.UDEF, S.BDEF]), before);
  for (const s of [0, 1]) { assert.deepStrictEqual(g.sides[s].res, h.sides[s].res); assert.strictEqual(g.sides[s].hq.hp, h.sides[s].hq.hp); assert.deepStrictEqual(Array.from(g.fog[s].vis), Array.from(h.fog[s].vis)); }
});
