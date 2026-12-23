/* ---------- Batch 9b (v3.21): the new AI personalities (docs/AI_SEARCH.md, "9b") ----------
   One switch, REWORK.b9b (rwB9b), stored per game in g.rw, on by default, with a Test Range switch ("Batch 9b AI"). Off: v3.20's AI exactly.
   On: an AI side that wasn't given a personality by name (the harness, the tests) picks one from its faction's roster, ROSTER9, on its own
   seeded stream, and plays by that personality's dials (useDials9, src/sim/ai-dials.js). A personality is a set of decisions: no unit,
   price, income or sight changes at any difficulty, and the AI still knows only what its own units have seen.
   ROSTER9[faction][key] = { base: today's personality whose habits fill the gaps, set: its dials }. persona.who9 is the key: what the end
   screen names (personaName); nothing shows it during a match. newGame(…, { who9: [west, east] }) names one (the harness). */
REWORK.b9b = true; RW_KEYS.push('b9b');
const rwB9b = g => !!(g && g.rw && g.rw.b9b);
const WHO9 = { aggressor: 'The Aggressor', turtle: 'The Turtle', economist: 'The Economist', trickster: 'The Trickster', armor: 'The Armored Fist', swarm: 'The Swarm', siege: 'The Siege Master', air: 'The Air Superiority Commander', combined: 'The Combined Arms Commander' };
const ROSTER9 = {
  bloomhost: {
    // the pilot search's #57: heavy ground army with many Bilecasters, no aircraft, no home Turrets
    siege: { base: 'boomer', set: { earlyArmy: 0.35, pathBarracks: 'A', pathAir: 'A', turrets: 0, mix: { heavy: 2, siege: 2.4, antiair: 0.5 }, fieldEdge: 1.15, minArmy: 1400, leadAt: 99999, leadArmy: 1100, massEdge: 1.3, massByEdge: 0.8, opportunist: false, armyFirst: true, nodes: { tower: 1.6, gun: 1.1, cache: 1 }, exFrom: 180, exMax: 3, ferNeed: 1.2, ferHome: 180, ferJoin: true, raid: 0.5, sgMin: 1600, sgAhead: 1.7, sgTurn: 1.8 } },
  },
};
const personaName = P => P ? (P.who9 && WHO9[P.who9]) || PERSONA_NAME[P.kind] : undefined;
/* The dials of roster entry X at a difficulty. Hard: its own settings. Normal and Easy: the same plans, with that difficulty's reactions
   (OWN9: how often it decides, what it overlooks, how it gathers, the skill group) and its worse judgement of when to fight (engage and
   pullBack move by as much as today's do). Nothing else differs: no income, price, stat or sight changes. */
const OWN9 = ['think', 'mistakes', 'gather', 'raidEvery', 'strikeEvery', 'skill'];
function set9b(X, label) {
  if (label === 'Hard') return Object.assign({ style: X.base }, X.set);
  const H = dialsOf(X.base, 'Hard'), L = dialsOf(X.base, label), D = Object.assign({}, H, X.set, { style: X.base });
  for (const k of ['mix', 'nodes', 'sig']) D[k] = Object.assign({}, H[k], X.set[k]);
  for (const k of OWN9) D[k] = L[k];
  for (const k of ['engage', 'pullBack']) D[k] += L[k] - H[k];
  return D;
}
// Side s's personality for this match (newGame, after today's roll). named: a personality, preset or dial set was asked for by name
function pick9b(g, s, named, who) {
  if (!rwB9b(g) || !g.sides[s].persona) return;
  const fac = facOf(g.sides[s].faction), R = ROSTER9[fac], label = aiDiff(g, s).label; if (!R || (named && !who)) return;
  const k = who || side6Persona(g, s, () => pickOne(Object.keys(R))), X = R[k]; if (!X) throw new Error(`no ${fac} personality ${k}`);
  useDials9(g, s, set9b(X, label));
  g.sides[s].persona.who9 = k;
}
