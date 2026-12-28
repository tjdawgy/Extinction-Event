/* ---------- Batch 9e (v3.28, docs/BALANCE_AUDIT.md section 33): smaller-step balance fixes, Frontier's draws ----------
   One switch, REWORK.b9e, stored per game in g.rw, on by default, with a Test Range switch ("Batch 9e balance"). It adjusts batch 9d's
   numbers, so it acts only with b9d on (rwB9e). Off: v3.27 exactly. B9E is in B9D's shape (src/sim/rework-9d.js), the old value beside
   each; what stands here goes on top of B9D and B9C. The rest:
   - hq3 in EV7B.T.frontier: on Frontier both HQs take 75% more damage in Stage 3, not 25% (hq7b, hqMul9e; the banner says the number).
   - ai.gnat: a Bloomhost AI grows one or two Gnatclouds against Artillery, long guns or several defences (clouds9e, gnatPath9e, gnat9e).
   - AI9E (src/sim/ai-roster.js): the refreshed personalities. */
const B9E = {
  unit: {
    skitterling: { hp: 64, dmg: 7 },             // 72, 8: half of 9d's second step back
    leviathan: { cost: { c: 410, e: 205 } },     // 480, 240
    voidcarrier: { cost: { c: 306, e: 145 } },   // 360, 170
    shardling: { time: 6.6 },                    // 5 (round 1: 5.75): the first wave, which wins Classic and Shattered Isles before 6:00, comes later (33.1)
    // round 2
    rifle: { time: 3.4 },                        // 4: Last Fist wins too few short matches
    sniper: { dmg: 47 },                         // 54: its best unit for the price late, where it wins too many (the Citadel)
    marksman: { dmg: 63 },                       // 74: 31% of the Axiarchs' spending on Classic, 24% on the Isles, 8-10% on the big maps
    riftstalker: { dmg: 26 },                    // 23: the other way round, 20-22% on the big maps, where they are weak
  },
  vsB: { rifle: 1.02, claw: 1.02, blade: 1.02 }, // 1.5 each (round 1: 1.2, half of 9d's step back)
  hqGun: [0, 5, 48, 54],                         // 2 at tier 1
  turretGun: { lastfist: [0, 19.5, 22, 26] },    // 17 at tier 1: Last Fist against the first wave
  bTime: {}, bHp: {}, sig: {},
  ai: { gnat: { far: 200, one: 2, two: 5, guns: 2, guns2: 4, keep: 180, again: 150 } }, // far: a long gun's reach (or a dead zone: Artillery); one, two: how many it must know of for one and for two clouds (an Artillery counts as two); a sighting fades from 1 at once, so in play it takes two Artillery or three long guns for one, three or six for two; guns: the same in Turrets and bunkers; keep: s it remembers; again: s before it replaces a lost one (round 1: at once, 11 a side)
};
REWORK.b9e = true; RW_KEYS.push('b9e');
const rwB9e = g => !!(g && g.rw && g.rw.b9e && g.rw.b9d);
const M9E = {}; // a type's 9d numbers with 9e's on top, made once
const unit9e = t => M9E[t] || (M9E[t] = Object.assign({}, B9D.unit[t], B9E.unit[t]));
EV7B.T.frontier.hq3 = 1.75;                      // EV7B.hqMul, 1.25, elsewhere and with b9e off
const hqMul9e = g => rwB9e(g) && EV7B.T[MAP.id] && EV7B.T[MAP.id].hq3 || EV7B.hqMul;
const hqTxt9e = g => `Both HQs now take ${Math.round((hqMul9e(g) - 1) * 100)}% more damage`;

/* ---- the Gnatcloud in the AI's hands: how many it wants (0 to 2), from what its units have seen (fog.intel, fog.ghosts) ---- */
function clouds9e(g, s, theirs) {
  const K = B9E.ai.gnat, side = g.sides[s]; let far = 0;
  for (const u of theirs) { const d = UDEF[u.type]; if (d.weapon && !d.melee && d.hitsGround !== false && (d.minRange || d.range >= K.far)) far += u.w * (d.minRange ? 2 : 1); }
  const guns = Object.values(g.fog[s].ghosts).filter(b => b.side === 1 - s && b.type !== 'hq' && BDEF[b.type] && BDEF[b.type].gun).length;
  const n = far >= K.two || guns >= K.guns2 || (far >= K.one && guns >= K.guns) ? 2 : far >= K.one || guns >= K.guns ? 1 : 0;
  if (n && !(side.gw9 && side.gw9[0] > n && g.t - side.gw9[1] < K.keep)) side.gw9 = [n, Math.round(g.t)]; // [how many, since when]
  return side.gw9 && g.t - side.gw9[1] < K.keep ? side.gw9[0] : 0;
}
// Its Bloomspire takes Swarm Bloom, which grows them, when it wants one as the path is picked (aiPickPath)
const gnatPath9e = (g, s, theirs) => rwB9e(g) && clouds9e(g, s, theirs) > 0;
// Its next unit is one while it has fewer than it wants; never more than it wants (aiUpdate, after every other score). side.gh9: [the most it
// had since, when it last had them]: a lost one is replaced only K.again s later
function gnat9e(g, s, sc, types, theirs) {
  if (!rwB9e(g) || !types.includes('gnatcloud')) return;
  const side = g.sides[s], n = unitCount(g, s, 'gnatcloud'), want = clouds9e(g, s, theirs);
  if (n && !(side.gh9 && n < side.gh9[0] && g.t - side.gh9[1] < B9E.ai.gnat.again)) side.gh9 = [n, Math.round(g.t)];
  const had = side.gh9 && g.t - side.gh9[1] < B9E.ai.gnat.again ? side.gh9[0] : 0;
  sc.gnatcloud = Math.max(n, had) < want ? Math.max(...types.map(t => sc[t])) + 0.2 : 0.05;
}
