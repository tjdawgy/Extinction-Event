/* ---------- Batch 9a (v3.20), step 2: the AI's dials (docs/AI_SEARCH.md) ----------
   Everything that makes one AI player play unlike another, as one flat set of named settings: dialsOf(kind, difficulty) is today's AI
   (its personality and difficulty as dial settings, read from the constants each rule has always used), dial9(g, s) is what side s
   plays by. The rules read dial9; with today's settings they decide exactly what they decided before (tests/ai-dials.test.js, and every
   pinned fingerprint). A match can hand a side its own settings: newGame(..., { dials: [west, east] }), each a full or partial set (the
   rest is today's for that side's personality); kept in side.dials (saved with the match, absent in every normal game). Nothing in the
   game's menus sets them: they are for the strategy search (audit/sim/search9a.js).
   A dial changes a decision only: never a unit's or building's numbers, income, prices or what a side can see. A dial that is off holds
   NEVER9 (a time or an army size no match reaches). */
const NEVER9 = 99999;
// Building orders by name. standard: every AI under pressure; the others by who opens with them today; air and siege are new (search only)
const OPEN9 = {
  standard: AI_PLAN, greedy: ['refinery', 'refinery', 'refinery', 'barracks', 'reactor', 'habitat', 'factory', 'techlab'],
  fort: ['refinery', 'barracks', 'refinery', 'turret', 'refinery', 'reactor', 'habitat', 'factory'],
  rush: ['barracks', 'barracks', 'refinery', 'habitat', 'factory', 'refinery', 'reactor', 'techlab'],
  pressure: ['barracks', 'refinery', 'barracks', 'factory', 'habitat', 'refinery', 'reactor', 'techlab'],
  tech: ['refinery', 'barracks', 'refinery', 'reactor', 'techlab', 'habitat', 'factory', 'refinery'],
  armor: ['refinery', 'barracks', 'refinery', 'factory', 'reactor', 'habitat', 'factory', 'refinery'],
  balanced: ['refinery', 'refinery', 'barracks', 'refinery', 'reactor', 'habitat', 'factory', 'techlab'], // v3.27 (batch 9d): units before the third Refinery
  fortB: ['refinery', 'turret', 'barracks', 'refinery', 'refinery', 'reactor', 'habitat', 'factory'], // v3.27: the Turtles' Turret before the Barracks: up in time for a rush
  army: ['barracks', 'refinery', 'refinery', 'refinery', 'habitat', 'reactor', 'factory', 'techlab'], // v3.27: units before any Refinery, as a rush
  armyB: ['refinery', 'barracks', 'refinery', 'refinery', 'habitat', 'reactor', 'factory', 'techlab'], // v3.27: Bloomhost's: a Refinery first (Barracks first won 17% of 72, this 26%, greedy 32%: docs/BALANCE_AUDIT.md 32)
};
// First upgrades by name (the common order AI_UPG follows them)
const UPG9 = {
  greedy: [['refinery', 2], ['refinery', 2], ['refinery', 2], ['habitat', 2], ['barracks', 2], ['factory', 2]],
  economy: B6AI.eco.upgFirst, fort: B6AI.turtle.upgFirst, army: [['barracks', 2], ['factory', 2]], none: [],
  air: [['refinery', 2], ['refinery', 2], ['techlab', 2], ['reactor', 2], ['habitat', 2], ['techlab', 3], ['refinery', 2]],
  armor: [['refinery', 2], ['refinery', 2], ['factory', 2], ['habitat', 2], ['reactor', 2], ['factory', 3], ['refinery', 2]],
  infantry: [['refinery', 2], ['barracks', 2], ['habitat', 2], ['refinery', 2], ['barracks', 3], ['refinery', 2]],
};
// The unit groups of the mix dials: by what a unit is for (every faction)
const SIEGE9 = ['artillery', 'titan', 'severance', 'worldbreaker', 'ruinmaw', 'dreadthorn', 'bilecaster'];
const mixOf9 = t => { const d = UDEF[t]; return d.support ? 'support' : d.hitsGround === false ? 'antiair' : d.air ? 'air' : SIEGE9.includes(t) ? 'siege' : d.cost.c + d.cost.e <= 125 ? 'cheap' : 'heavy'; };
const MIX9 = { cheap: 1, heavy: 1, siege: 1, air: 1, antiair: 1, support: 1 };
// The skill group: the difficulty (reaction, mistakes, how much of its army limit it uses ...), never searched: a strategy is compared at Hard
const SKILL9 = ['delay', 'smart', 'maxTier', 'upStart', 'calmSave', 'calmTech', 'eco', 'turret', 'nodes', 'refineries', 'trainPer', 'fieldEdge', 'fieldMin', 'armyCap', 'wave', 'press', 'raid'];

/* Today's AI as dials. kind: its personality; label: 'Easy' | 'Normal' | 'Hard'. A [low, high] pair is rolled once at the start of a match;
   an opening of null is one of two rolled by the personality. */
function dialsOf(kind, label = 'Hard', b6on = label === 'Hard') { // b6on: the batch 6d rules (today's Hard; a persona rolled without them has no P.b6)
  const k = PERSONA_NAME[kind] ? kind : 'economist', hard = label === 'Hard', b6 = b6on && k === 'economist' ? B6AI.eco : b6on && k === 'turtle' ? B6AI.turtle : null, is = (...a) => a.includes(k);
  const A = B7F2.ai, L0 = label in A.think ? label : 'Normal', ex = B7G.ai.pk[k] || B7G.ai.pk.economist, fr = B7H.ai[k] || B7H.ai.economist, S = B7H.sg, eco = b6on && is('economist') ? B6AI.eco : null, tur = b6on && is('turtle') ? B6AI.turtle : null, DL = AI_PRESETS[hard ? 'hard' : 'default'].dials;
  return {
    // who it is: the leftovers of a personality that are habits, not numbers
    style: k, taste: k, abilities: k,
    // economy and tech
    opening: is('boomer') || eco ? 'greedy' : tur ? 'fort' : null,
    upgrades: is('boomer') ? 'greedy' : is('economist') ? (eco ? 'economy' : null) : is('turtle') ? (tur ? 'fort' : null) : is('aggressor') ? 'army' : 'none',
    refineries: b6 ? b6.refDelta : is('boomer') ? 1 : 0,
    earlyArmy: b6 ? b6.earlyFill : is('boomer') ? 0.35 : is('economist') ? [0.5, 0.6] : 1,
    upgradeAt: b6 ? b6.upShift : is('boomer') ? -75 : is('economist') ? [-60, -30] : is('aggressor') ? [20, 60] : 0,
    pathBarracks: is('aggressor', 'trickster') ? 'B' : 'A', pathFactory: is('aggressor', 'trickster') ? 'B' : 'A', pathAir: is('aggressor', 'turtle') ? 'B' : 'A', pathKeep: PATHROLL.keep,
    flush: b6 && eco ? eco.cap : 900, bank: DL.bank, turrets: DL.turrets,
    sig: Object.fromEntries(Object.keys(SIG7).map(f => [f, SIG7[f][kind] ?? SIG7[f].base])),
    // the army
    mix: Object.assign({}, MIX9), units: {}, counter: 1, // units (v3.21): a weight on single unit types
    // attacks (every map)
    waveSize: is('boomer') ? 1.1 : is('economist') ? [1.0, 1.2] : is('turtle') ? [1.1, 1.3] : is('aggressor') ? [0.85, 1.0] : [0.8, 1.3],
    fieldEdge: is('boomer', 'economist') ? 0.75 : is('turtle') ? [1.3, 1.6] : is('aggressor') ? [0.6, 0.75] : 1,
    attackEdge: tur ? tur.attackEdge : is('turtle') ? [1.2, 1.4] : 1, minArmy: DL.minArmy, attackAt: DL.attackAt,
    deadline: tur ? tur.deadline : is('turtle') ? [660, 840] : 1e9,
    leadAt: eco ? eco.from : NEVER9, leadArmy: eco ? eco.min : B6AI.eco.min, leadEdge: eco ? eco.lead : B6AI.eco.lead,
    massArmy: tur ? tur.army : NEVER9, massEdge: tur ? tur.armyEdge : 1, massBy: tur ? tur.at : NEVER9, massByEdge: tur ? tur.atEdge : 0.9, counterAttack: !!tur,
    retreat: DL.retreat, feint: is('trickster') ? [0.25, 0.4] : 0, opportunist: is('aggressor', 'trickster'), armyFirst: is('aggressor'), scout: DL.scout,
    // the map: node types, expansions, Ferals
    nodes: Object.fromEntries(Object.keys(VAL7.base).map(t => [t, (VAL7[kind] || {})[t] || 1])),
    exFrom: ex.from, exMax: ex.max, exGap: ex.gap, exContested: !ex.kinds.includes('contested') ? NEVER9 : ex.cont || 0, exOrder: ex.order, exPads: ex.first.slice(), exStrike: k !== 'turtle',
    ferFrom: fr.from, ferHome: is('turtle') ? B8A.turtle.fer : fr.from, ferNeed: fr.need, ferJoin: is('boomer'),
    // open maps: where the army stands and when it fights
    contest: { economist: 1.0, aggressor: 1.0, boomer: 1.3, trickster: 1.2, turtle: 2.0 }[k] || 1.2, contestAt: is('turtle') ? 540 : 150, hold: is('turtle') ? 'ramp' : is('boomer') ? 'south' : 'gate',
    engage: A.engage[L0], pullBack: A.back[L0], flank: is('trickster', 'boomer') ? 0.2 : 0, raid: is('turtle') ? 0 : is('economist') ? 1.5 : 1, openAt: is('turtle') ? 540 : 0,
    sgFrom: S.from, sgMin: S.min, sgAhead: S.ahead, sgNeed: 0, sgTurn: S.turn, sgKeep: S.keep, sgAgain: S.again, sgClear: B8A.sg.clear, sgGuns: B8A.sg.minV, lastCall: is('turtle') ? B8A.turtle.by : NEVER9, closeAt: NEVER9, // closeAt (v3.21): from when it goes for the kill (close9)
    // the difficulty
    think: A.think[L0], mistakes: A.err[L0], gather: A.gather[L0], raidEvery: A.raid.every[L0], strikeEvery: B7G.ai.strike.every[L0],
    skill: Object.fromEntries(SKILL9.map(f => [f, LADDER_D[label.toLowerCase()][f]])),
  };
}
const dial9 = (g, s) => { const sd = g.sides[s]; return sd.dials || dialsOf(sd.persona && sd.persona.kind, aiDiff(g, s).label, !!(sd.persona && sd.persona.b6)); };

/* A side's own settings (newGame's opts.dials[s], after its personality is rolled): fills the gaps with today's, and puts the ones a
   personality carries (rolled once a match) into it. A value that is today's own [low, high] pair, or null, keeps what was rolled. */
function useDials9(g, s, set) {
  const side = g.sides[s], label = aiDiff(g, s).label;
  if (set.style && set.style !== side.persona.kind) side.persona = side6Persona(g, s, () => rollPersona(set.style, side.persona.preset, side.faction, label.toLowerCase(), g));
  const now = dialsOf(side.persona.kind, label, !!side.persona.b6), D = side.dials = Object.assign({}, now, JSON.parse(JSON.stringify(set))), P = side.persona;
  for (const k of ['mix', 'nodes', 'sig', 'skill']) D[k] = Object.assign({}, now[k], set[k]);
  RNG.ai = s; // its own stream, as the personality's roll
  const put = (dial, field) => { const v = D[dial]; if (v === null) return; if (Array.isArray(v)) { if (Array.isArray(now[dial]) && v[0] === now[dial][0] && v[1] === now[dial][1]) return; P[field] = v[0] + (v[1] - v[0]) * simRnd(); } else P[field] = v; };
  put('refineries', 'refDelta'); put('earlyArmy', 'earlyFill'); put('upgradeAt', 'upShift'); put('waveSize', 'wave'); put('fieldEdge', 'fieldEdge'); put('attackEdge', 'attackEdge'); put('deadline', 'deadline'); put('feint', 'feint'); put('opportunist', 'opportunist');
  if (D.armyFirst) P.unitsFirst = true; else delete P.unitsFirst;
  if (D.opening) P.plan = OPEN9[D.opening].slice();
  if (D.upgrades) P.upgFirst = UPG9[D.upgrades].map(a => a.slice());
  P.paths = { barracks: D.pathBarracks, factory: D.pathFactory, techlab: D.pathAir };
  if (D.taste !== P.kind) P.bias = rollPersona0Bias(D.taste);
  for (const k of ['bank', 'turrets', 'minArmy', 'attackAt', 'retreat', 'scout']) P.dial[k] = D[k];
  if (set.units) P.dial.comp = Object.assign({}, P.dial.comp, set.units);
  if (D.closeAt < P.dial.late) P.dial.late = D.closeAt; // every map: from then on it stops waiting for a clear edge
  RNG.ai = -1;
}
// The unit tastes a personality rolls with (constants of rollPersona0; drawn on a stream of its own so no match dice move)
function rollPersona0Bias(kind) { const g = RNG.g; RNG.g = null; try { return rollPersona0(kind).bias; } finally { RNG.g = g; } }
// sgNeed: units worth this much that outrange every gun it knows near the enemy base (none known: any unit that outranges a T1 Turret)
function guns9(g, s, army, ehq, need) {
  const G = guns8a(g, s, ehq, 700), R = G.length ? Math.max(...G.map(x => x.R)) : BD(facOf(g.sides[1 - s].faction), 'turret').gun[1].range;
  return armyValue(long8a(g, army, R)) >= need;
}
// v3.21 (batch 9b): closeAt, the finish: from that time a side goes for the kill on an open map: the big siege needs no more than an even
// fight, is not called off early, and starts again soon after a failed one (CLOSE9); on every map it stops waiting for a clear edge (the
// late dial). Off (NEVER9) for today's personalities: the dials come back as they are.
const CLOSE9 = { ahead: 1.05, min: 1200, turn: 2.2, keep: 0.2, again: 30, clear: 0.9, back: 2 }, close9M = new WeakMap();
function close9(g, Z) {
  if (!(g.t >= Z.closeAt)) return Z;
  let C = close9M.get(Z); if (!C) close9M.set(Z, C = Object.assign({}, Z, { sgFrom: 0, sgAhead: Math.min(Z.sgAhead, CLOSE9.ahead), sgMin: Math.min(Z.sgMin, CLOSE9.min), sgNeed: 0, sgTurn: Math.max(Z.sgTurn, CLOSE9.turn), sgKeep: Math.min(Z.sgKeep, CLOSE9.keep), sgAgain: Math.min(Z.sgAgain, CLOSE9.again), sgClear: Math.min(Z.sgClear, CLOSE9.clear), pullBack: Math.max(Z.pullBack, CLOSE9.back), openAt: 0 }));
  return C;
}
