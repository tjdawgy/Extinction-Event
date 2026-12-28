/* ---------- Batch 9b (v3.21, v3.22): the new AI personalities (docs/AI_SEARCH.md, "9b") ----------
   One switch, REWORK.b9b (rwB9b), stored per game in g.rw, on by default, with a Test Range switch ("Batch 9b AI"). Off: v3.20's AI exactly.
   On: an AI side that wasn't given a personality by name (the harness, the tests) picks one from its faction's roster, ROSTER9, on its own
   seeded stream, and plays by that personality's dials (useDials9, src/sim/ai-dials.js). A personality is a set of decisions: no unit,
   price, income or sight changes at any difficulty, and the AI still knows only what its own units have seen.
   The settings are the search's winners (audit/logs-p1/search9b; the # is the setting's number there). Left out after the check against
   v3.20's Hard on all eight maps (final/hard.jsonl): too like a stronger one of the faction, Last Fist's Economist #191 and Air Superiority
   #203 (the Boomer), Bloomhost's Economist #69 (Combined Arms) and Siege Master #239 (the Trickster); more than 10 points behind the
   faction's best, Last Fist's Trickster #216 and the Axiarchs' Armored Fist #275.
   ROSTER9[faction][key] = { base: today's personality whose habits fill the gaps, set: its dials }. persona.who9 is the key: what the end
   screen names (personaName); nothing shows it during a match. newGame(…, { who9: [west, east] }) names one (the harness). */
REWORK.b9b = true; RW_KEYS.push('b9b');
const rwB9b = g => !!(g && g.rw && g.rw.b9b);
const WHO9 = { aggressor: 'The Aggressor', turtle: 'The Turtle', economist: 'The Economist', trickster: 'The Trickster', armor: 'The Armored Fist', swarm: 'The Swarm', siege: 'The Siege Master', air: 'The Air Superiority Commander', combined: 'The Combined Arms Commander', boomer: 'The Boomer' };
const ROSTER9 = {
  lastfist: {
    aggressor: { base: 'aggressor', set: { opening: 'rush', upgrades: 'infantry', earlyArmy: 1, waveSize: 0.7, attackEdge: 0.8, leadAt: 240, leadArmy: 600, leadEdge: 1.1, minArmy: 300, sgFrom: 240, sgMin: 1000, sgAhead: 1.3, contestAt: 90, contest: 0.9, exFrom: 240, exMax: 2, raid: 1, deadline: 420, turrets: 0, mix: { cheap: 1.9, air: 1.7 }, units: { rifle: 1, artillery: 3 }, engage: 1.15, nodes: { gun: 0.7 }, upgradeAt: -75, pathAir: 'B', feint: 0, fieldEdge: 0.85, counterAttack: false, attackAt: 0, openAt: 0 } }, // #180
    turtle: { base: 'turtle', set: { turrets: 2, exFrom: 540, exMax: 2, sgAhead: 1.8, lastCall: 1020, nodes: { gun: 1.7, spring: 1.6, forge: 1.8 }, opening: 'fort', upgrades: 'fort', exPads: ['refinery', 'reactor', 'refinery', 'turret'], openAt: 420, waveSize: 1.25, fieldEdge: 1.5, contestAt: 450, sgFrom: 780, mix: { siege: 1, air: 0.2 }, refineries: 1, units: { leviathan: 1.8, titan: 1.8 }, massBy: 900, taste: 'turtle', sig: { lastfist: 1 }, hold: 'ramp', exOrder: 'safe', raid: 0, flank: 0 } }, // #183
    armor: { base: 'boomer', set: { opening: 'greedy', upgrades: 'greedy', refineries: 1, earlyArmy: 0.35, upgradeAt: -75, units: { tank: 1.8, sniper: 1.6 }, pathFactory: 'B', waveSize: 1.2, mix: { heavy: 2, cheap: 0.7, siege: 1, air: 0.6 }, turrets: 0, raid: 0.5, massBy: 900, pathAir: 'A', opportunist: true, exStrike: true, hold: 'gate', attackAt: 0, pathBarracks: 'A', openAt: 420, pathKeep: 1 } }, // #193
    siege: { base: 'boomer', set: { opening: 'greedy', upgrades: 'greedy', refineries: 1, earlyArmy: 0.35, upgradeAt: -75, mix: { siege: 2.3, air: 0.5 }, sgNeed: 400, sgClear: 1, sgMin: 2000, sgTurn: 2, exFrom: 180, exMax: 3, nodes: { gun: 1.5, tower: 1.4 }, units: { artillery: 2.2 }, sgAgain: 45, counterAttack: true, lastCall: 780, pathFactory: 'A', pathKeep: 1 } }, // #38
    combined: { base: 'boomer', set: { upgrades: 'greedy', flank: 0.4, units: { aircraft: 2.2 }, exFrom: 120, counter: 1.8, mix: { antiair: 0.8, cheap: 1, heavy: 1, siege: 1, air: 1, support: 1 }, scout: 50, opening: 'greedy' } }, // #210
    boomer: { base: 'boomer', set: {} }, // today's Boomer, unchanged: Last Fist's Combined Arms didn't beat it (23-40-1), so it stays
  },
  bloomhost: {
    trickster: { base: 'trickster', set: { opening: 'greedy', upgrades: 'greedy', raid: 1, flank: 0.6, feint: 0.3, exFrom: 120, exMax: 3, nodes: { tower: 1.5, gun: 1.1 }, hold: 'south', units: { gorebore: 2.2, ruinmaw: 1, gnatcloud: 2 }, pathBarracks: 'A', refineries: 2, armyFirst: true, leadEdge: 1, massEdge: 1.4, earlyArmy: 0.35, turrets: 0, mix: { air: 0.8, antiair: 1 }, minArmy: 1400, massByEdge: 0.8, retreat: 0.9, exOrder: 'near', ferJoin: true, engage: 1.35, sgMin: 1600, bank: 2750, pullBack: 1.3, opportunist: true, exStrike: true, pathFactory: 'A', pathKeep: 1 } }, // #223
    armor: { base: 'boomer', set: { earlyArmy: 0.35, pathBarracks: 'A', pathAir: 'A', turrets: 0, mix: { heavy: 1.7, siege: 0.9, antiair: 0.5, cheap: 1, air: 0.2 }, fieldEdge: 1.15, minArmy: 1400, leadAt: 99999, leadArmy: 1100, massEdge: 1.3, massByEdge: 0.8, opportunist: false, armyFirst: true, nodes: { tower: 0.8, gun: 1.1, cache: 1.1 }, exFrom: 180, exMax: 3, ferNeed: 1.2, ferJoin: true, raid: 0.5, sgMin: 1600, sgAhead: 1.7, sgTurn: 1.8, retreat: 0.9, ferFrom: 720, exOrder: 'near', engage: 1.35, exStrike: true, opening: 'greedy', upgrades: 'armor', closeAt: 840, units: { queen: 0.6 }, pathKeep: 1, pathFactory: 'B', ferHome: 720 } }, // #230
    swarm: { base: 'boomer', set: { earlyArmy: 0.35, pathBarracks: 'A', pathAir: 'A', turrets: 0, mix: { heavy: 0.7, siege: 0.7, antiair: 0.5, cheap: 2.3, air: 0.5 }, minArmy: 1400, leadAt: 240, leadArmy: 1100, massEdge: 1.3, massByEdge: 0.8, opportunist: false, armyFirst: true, nodes: { tower: 0.8, gun: 1.1, cache: 1 }, exFrom: 180, exMax: 3, ferNeed: 1.2, ferJoin: true, raid: 0.5, sgMin: 1600, sgAhead: 1.7, sgTurn: 1.8, retreat: 0.9, ferFrom: 720, exOrder: 'near', engage: 1.35, exStrike: true, units: { skitterling: 1.4 }, opening: 'greedy', upgrades: 'economy', exGap: 60, pullBack: 1.45, hold: 'south', lastCall: 1170, sgClear: 1.2, ferHome: 720 } }, // #232
    combined: { base: 'boomer', set: { earlyArmy: 0.35, pathBarracks: 'A', pathAir: 'A', turrets: 0, mix: { heavy: 1.3, siege: 1, antiair: 1, air: 0.8, cheap: 1, support: 1 }, fieldEdge: 1.15, minArmy: 1400, leadAt: 99999, leadArmy: 1100, massEdge: 1.3, massByEdge: 0.8, opportunist: false, armyFirst: true, nodes: { tower: 0.8, gun: 1.1, cache: 1 }, exFrom: 180, exMax: 3, ferJoin: true, raid: 0.5, sgMin: 2200, sgAhead: 1.7, sgTurn: 1.8, retreat: 0.9, ferFrom: 720, exOrder: 'near', engage: 1.35, exStrike: true, counter: 1.3, scout: 60, opening: 'greedy', attackEdge: 0.85, ferHome: 720 } }, // #242
  },
  axiarchs: {
    turtle: { base: 'turtle', set: { units: { bastion: 2 }, turrets: 1, exFrom: 240, opening: 'fort', upgrades: 'fort', exPads: ['turret', 'refinery', 'turret', 'reactor'], openAt: 420, waveSize: 1.35, fieldEdge: 1.35, contestAt: 450, sgFrom: 660, nodes: { gun: 2 }, retreat: 0.45, ferJoin: true, leadEdge: 1.1, hold: 'ramp', exOrder: 'safe', raid: 0, flank: 0 } }, // #127
    economist: { base: 'economist', set: { exFrom: 120, exMax: 4, exGap: 75, exPads: ['refinery', 'refinery', 'reactor', 'refinery'], refineries: 1, massArmy: 3500, sgMin: 2400, nodes: { ref: 1.8 }, opening: 'greedy', upgrades: 'economy', earlyArmy: 0.4, leadAt: 300, leadArmy: 1900, pathKeep: 1, feint: 0, opportunist: true, armyFirst: true, exStrike: true, raid: 0.5, units: { riftstalker: 2.2, severance: 1.8 }, sgTurn: 2.4, massBy: 900 } }, // #255
    trickster: { base: 'trickster', set: { opening: 'greedy', upgrades: 'greedy', raid: 0.5, flank: 0.4, feint: 0, exFrom: 120, exMax: 3, nodes: { tower: 1.5 }, hold: 'gate', units: { wraithwing: 2, riftstalker: 2.2, shardstorm: 2.8 }, armyFirst: true, waveSize: 1.35, exPads: ['turret', 'refinery', 'turret', 'reactor'], contestAt: 450, sig: { axiarchs: 0 }, sgMin: 2000, opportunist: true, exStrike: true, pathBarracks: 'B', pathKeep: 1 } }, // #258
    air: { base: 'boomer', set: { opening: 'greedy', upgrades: 'air', refineries: 1, earlyArmy: 0.35, upgradeAt: -75, pathAir: 'A', mix: { air: 1.9, siege: 0.6, heavy: 1 }, sgTurn: 1.7, openAt: 0, leadEdge: 1, pathKeep: 1 } }, // #266
    combined: { base: 'boomer', set: { counter: 1.3, mix: { siege: 1.3, support: 1.4, air: 1.2, cheap: 0.9, heavy: 1.1, antiair: 1 }, sgNeed: 400, massArmy: 3500, exFrom: 180, exMax: 3, scout: 30, opening: 'greedy', units: { prismwing: 1.2, sovereign: 0.4, bastion: 1.4 }, taste: 'boomer', sgTurn: 2.5, sig: { axiarchs: 0 } } }, // #271
  },
};
const personaName = P => P ? (P.who9 && WHO9[P.who9]) || PERSONA_NAME[P.kind] : undefined;
/* The dials of roster entry X at a difficulty. Hard: its own settings. Normal and Easy: the same plans, with that difficulty's reactions
   (OWN9: how often it decides, what it overlooks, how it gathers, the skill group) and its worse judgement of when to fight (engage and
   pullBack move by as much as today's do). Nothing else differs: no income, price, stat or sight changes. */
/* v3.23: Normal, about halfway between Easy and Hard (the owner's one approved attempt; before it Normal was as strong as Hard). Decisions
   only: how much of its army limit it fills (all of it again from 12 to 20 minutes, as Easy), how big a wave and how sure a fight it wants,
   no trading of spare energy for credits and no saving for counters (eco, calmSave: Easy's), tier 3 only from t3At s (Easy never), an
   infantry rush recognised half the time; and sloppier in the field: think, mistakes, gather, raids, and it pulls out of a losing fight later
   (retreat is a factor, pullBack an addition). How fast it buys and how well it picks units stay Hard's: slower was no weaker (normal9b.js). */
const NORM9 = { think: 3.5, mistakes: 0.25, gather: 0.35, raidEvery: 120, strikeEvery: 105, retreat: 0.85, pullBack: 0.2,
  skill: { armyCap: 0.85, wave: 0.9, eco: false, calmSave: false, t3At: 720, upStart: 65, turret: 0.5, fieldEdge: 1.2, fieldMin: 450, press: { edge: 1.4, edgeLate: 0.7, late0: 750, field: 1.1, from: 315, power: true }, raid: { every: 150, n: 3 } } };
const OWN9 = ['think', 'mistakes', 'gather', 'raidEvery', 'strikeEvery', 'skill'];
function set9b(X, label, own2) { // own2: a faction's own Normal settings on top (NORM9C)
  if (label === 'Hard') return Object.assign({ style: X.base }, X.set);
  const H = dialsOf(X.base, 'Hard'), L = dialsOf(X.base, label), D = Object.assign({}, H, X.set, { style: X.base });
  for (const k of ['mix', 'nodes', 'sig']) D[k] = Object.assign({}, H[k], X.set[k]);
  for (const k of OWN9) D[k] = L[k];
  for (const k of ['engage', 'pullBack']) D[k] += L[k] - H[k];
  if (label === 'Normal') { const { skill, retreat, pullBack, ...own } = NORM9; Object.assign(D, own); D.skill = Object.assign({}, D.skill, skill); D.retreat *= retreat; D.pullBack += pullBack; if (own2) Object.assign(D.skill, own2); }
  return D;
}
// Side s's personality for this match (newGame, after today's roll). named: a personality, preset or dial set was asked for by name
function pick9b(g, s, named, who) {
  if (!rwB9b(g) || !g.sides[s].persona) return;
  const fac = facOf(g.sides[s].faction), R = ROSTER9[fac], label = aiDiff(g, s).label; if (!R || (named && !who)) return;
  const [w9, op9] = who ? who.split(':') : [], k = w9 || side6Persona(g, s, () => pickOne(Object.keys(R))); let X = roster9c(g, fac, k, label); if (!X) throw new Error(`no ${fac} personality ${k}`); // who (v3.27): 'armor', or 'armor:greedy' with its opening named (the harness)
  const op = rwB9d(g) ? op9 || roll9d(g, s, fac, k) : null; if (op) X = open9d(X, op, fac);
  useDials9(g, s, set9b(X, label, rwB9d(g) ? NORM9D : rwB9c(g) ? NORM9C[fac] : null));
  g.sides[s].persona.who9 = k; if (op) g.sides[s].persona.op9 = op;
}

/* v3.25 (batch 9c, REWORK.b9c): the AI's settings for the new numbers (step 5; docs/AI_SEARCH.md "9c"): a personality here plays these dials instead of ROSTER9's, every
   difficulty through set9b as before. "Army first" (never holds money back for a building once its first four stand) was on for every
   Bloomhost personality and the Axiarchs' two best only; without it Last Fist had a sixth of its enemies' army at 2:00. */
// The refresh (audit/sim/refresh9c.js, 2,680 matches) tried 110 changed settings; four won more than the ones they replace on 32 fresh matches.
const new9c = (fac, who, set) => ({ base: ROSTER9[fac][who].base, set: { ...ROSTER9[fac][who].set, armyFirst: true, ...set } }), armyFirst9c = (fac, who) => new9c(fac, who, {});
const AI9C = {
  lastfist: { // the Aggressor: two Barracks before any economy lost 97% (1-31); now the greedy economy, and out early, often and on a thinner edge (18.5 of 32, audit/logs-p1/b9c/aggressor2)
    aggressor: { base: 'boomer', set: { opening: 'greedy', upgrades: 'greedy', refineries: 1, upgradeAt: -75, armyFirst: true, earlyArmy: 0.35, waveSize: 0.85, attackEdge: 0.9, counterAttack: true, engage: 1.2 } },
    armor: armyFirst9c('lastfist', 'armor'), siege: armyFirst9c('lastfist', 'siege'), combined: armyFirst9c('lastfist', 'combined'), boomer: new9c('lastfist', 'boomer', { taste: 'aggressor', hold: 'gate', retreat: 0.5 }) }, // 19.5 against 14 of 32
  bloomhost: { combined: new9c('bloomhost', 'combined', { mix: { heavy: 1.3, siege: 1.2, antiair: 1, air: 0.8, cheap: 1, support: 1 }, pathKeep: 0.9, massArmy: 1200, units: { queen: 0.4 }, attackAt: 0 }) }, // 15 against 8.5
  axiarchs: {
    turtle: new9c('axiarchs', 'turtle', { sgMin: 2600, sig: { axiarchs: 0 }, attackAt: 480, lastCall: 99999 }), // 14.5 against 11.5; it builds no signature building
    economist: new9c('axiarchs', 'economist', { sgMin: 2000, units: { riftstalker: 2.2, severance: 1.8, worldbreaker: 1.4 }, sgTurn: 2.1, minArmy: 800, pathFactory: 'B', nodes: { ref: 1.8, tower: 1.8 } }), // 23.5 against 18
    air: armyFirst9c('axiarchs', 'air'), combined: armyFirst9c('axiarchs', 'combined') },
};
/* Axiarch Normal beat its own Easy only 56%: with every pad full it may trade a spare building for a Habitat only once all its Habitats are at
   tier 3, which Normal may not have before t3At, so it stood at 28 army size with 3,000+ credits banked while Easy had 44 to 60. room2: tier 2
   is enough until then. The owner allowed one change, to Axiarch Normal only; the others' Normal has the same wait (KNOWN_ISSUES.md). */
const NORM9C = { axiarchs: { room2: true } };
/* v3.27 (batch 9d, REWORK.b9d): varied openings. In v3.25 every personality but the two Turtles opened with three Refineries. Now each
   rolls one of two or three openings a match (its own seeded stream), by the weights in OPENS9D: the Aggressor mostly army first, the
   Economist mostly greedy, the others a mix, so no faction opens one way in more than about half its matches. An opening is a building
   order and how much army it wants in the first minutes; everything else of the personality stays (persona.op9: which it was).
   NORM9D: every faction's Normal gets 9c's army-limit fix (room2), Axiarch Normal's only before. */
const MIX9D = { greedy: 45, balanced: 30, army: 25 }, BLOOM9D = { greedy: 45, balanced: 35, army: 20 }; // Bloomhost's early army is its weakest opening (34 to 37% won)
const OPENS9D = {
  lastfist: { aggressor: { army: 60, balanced: 40 }, turtle: { fort: 60, balanced: 40 }, armor: MIX9D, siege: MIX9D, combined: MIX9D, boomer: { greedy: 60, balanced: 40 } },
  bloomhost: { trickster: BLOOM9D, armor: BLOOM9D, swarm: BLOOM9D, combined: BLOOM9D },
  axiarchs: { turtle: { fort: 60, balanced: 40 }, economist: { greedy: 75, balanced: 25 }, trickster: MIX9D, air: MIX9D, combined: MIX9D },
};
const SET9D = { greedy: { opening: 'greedy' }, fort: { opening: 'fortB' }, balanced: { opening: 'balanced', earlyArmy: 0.5, armyFirst: true }, army: { opening: 'army', earlyArmy: 1, armyFirst: true, contestAt: 75 } };
const NAME9D = { greedy: 'greedy', balanced: 'balanced', army: 'early army', fort: 'Turrets first' };
function roll9d(g, s, fac, who) {
  const W = OPENS9D[fac][who], K = Object.keys(W); let x = side6Persona(g, s, () => simRnd()) * K.reduce((a, k) => a + W[k], 0);
  for (const k of K) if ((x -= W[k]) < 0) return k; return K[0];
}
const open9d = (X, op, fac) => ({ base: X.base, set: { ...X.set, ...SET9D[op], ...(op === 'army' && fac === 'bloomhost' ? { opening: 'armyB' } : {}) } });
const NORM9D = { room2: true };
/* v3.28 (batch 9e, REWORK.b9e): two personalities searched again on the new numbers (audit/sim/refresh9e.js, 912 matches; docs/AI_SEARCH.md "9e").
   An entry here replaces the personality's settings on Hard only: with it the Turtle's Normal beat its Easy 28 of 80, with the old one 63 of 80. The Axiarch Trickster keeps its own: nothing beat them (39.5 against 40 of 72). */
const AI9E = {
  lastfist: { turtle: { base: 'turtle', set: { ...ROSTER9.lastfist.turtle.set, turrets: 1, waveSize: 1.1, fieldEdge: 1.2, contestAt: 300 } } }, // one Turret, not two; out for the nodes at 5:00, not 7:30, in smaller waves: 38.5 against 31.5 of 72
};
const roster9c = (g, fac, who, label = 'Hard') => ROSTER9[fac][who] && (label === 'Hard' && rwB9e(g) && AI9E[fac] && AI9E[fac][who] || rwB9c(g) && AI9C[fac][who]) || ROSTER9[fac][who]; // who's settings in this match
