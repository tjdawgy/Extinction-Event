/* ---------- Batch 7h (v3.18, docs/MAPS.md "7h"): the mirror fix, the Frontier draw fix, neutral guardians (Ferals) ----------
   v3.19 (batch 8a): permanent. The switch, its old code paths and its Test Range toggle are gone; "Off" below is history.
   One switch, REWORK.b7h (rwB7h), stored per game in g.rw, on by default, with a Test Range switch ("Batch 7h guardians"). Off: v3.17
   exactly (FP_V317): Frontier v1, no Ferals, the old path and spacing searches. On:
   1. The mirror fix (open maps turned 180°: MAP.symmetry 'rot180'; NAV.h7 while such a game runs). The maps and their grids were
      already exact images (tests/rework-7h.test.js turns each walkable grid). What was not: (a) the path search broke ties between
      equal-length paths the same way on both halves, so an east path was rarely the image of the west one (it hugged other corners);
      now a search whose image comes first (by cells) is run on the image and turned back (navPath, navPath7f: flip7h, rot7h), so the
      two sides always get each other's paths, shared paths too; (b) the crowd fix's step-aside search (crowd7g) tried directions from
      due east every time: a west unit heading east found a spot beside the opening, an east unit heading west one straight behind it,
      back in the queue; it now starts from the unit's heading (and the join search from the unit's side of its enemy); (c) the
      positional AI's spread round a goal (spot7f2) and 6b's free-spot rings (ctlFree) are turned 180° for the east side, not mirrored
      left-right only.
   2. The Frontier draw fix: Frontier v2 (below: each base plateau has a narrow back ramp, about half the main ramp's width, onto its
      far-site mesa), and the AI's siege (siege7h from ai7f2): clearly ahead of what defends the enemy base, it commits its whole army
      to the enemy HQ, by the back ramp when the main one is held, defences first, and stays until the fight there turns.
   3. Ferals (neutral guardians, open maps: Frontier's contested sites and its Cache, Dust Basin's Cache; setup7h, update7h). */
const B7H = {
  br: { y0: 600, y1: 710 }, // Frontier v2: the gap in each home plateau's east rim (west frame, x 760): open about 80 px, the main ramp about 150
  sg: { ahead: 1.6, min: 1500, from: 360, turn: 1.5, keep: 0.35, again: 90, stuck: 30, gun: 380 }, // the siege: its army this many times what defends the enemy base (its known army and the guns there), worth 1500+, from 6:00; called off only when the enemy near it is 1.5× its own there (or the difficulty's own pull-back, if higher), or under 35% of its start with the enemy stronger; not again for 90 s; held 30 s at the main ramp: the back ramp; known guns within 380 of the army first
  f: { // Ferals: the packs by map (a site's index or a node's id), what each holds, and how they act
    packs: { frontier: [{ site: 4 }, { site: 5 }, { node: 'c' }], dustbasin: [{ node: 'c' }] },
    make: { site: [['ferb7', 2], ['ferh7', 1]], node: [['ferb7', 3], ['ferh7', 2]] }, // a contested site: 2 Brutes + 1 Howler (about 3 mid-tier units); a Supply Cache: 3 Brutes + 2 Howlers (about 5)
    aggro: 220, leash: 250, heal: 0.05, bounty: 100, ring: 38, home: 10, // anyone within 220 of the pack's spot (or in a Feral's reach); no further than 250 from its own spot, then back; 5% of max health a second with no enemy within 220
  },
  ai: { // the AI and the packs, by personality: from (s), its army this many times the pack (its health counted), wait for a pack the enemy is fighting until it is under steal
    boomer: { from: 180, need: 1.3 }, economist: { from: 300, need: 2.5 }, turtle: { from: 720, need: 2.0 }, aggressor: { from: 240, need: 1.6 }, trickster: { from: 240, need: 1.6 },
    steal: 0.45, near: 380, max: 70, again: 120, wait: 360, // enemy units within 380 of the pack: wait (380 short of it) until under 45% health; give up after 70 s (not again for 120 s)
  },
};

/* ---- Part 1: the mirror fix ----
   flip7h: the query's image (cells turned 180°) comes first: run it there. Exact on a grid whose cells tile the map (both open maps). */
NAV.h7 = false; NAV.f7h = 0;
const mir7h = () => NAV.nx * NAV.cell === MAP.size.w && NAV.ny * NAV.cell === MAP.size.h && NAV.y0 === -MAP.size.h / 2;
function flip7h(u0, v0, u1, v1) {
  if (!NAV.h7 || NAV.f7h || !mir7h()) return false;
  const [si, sj] = navCell(u0, v0), [ti, tj] = navCell(u1, v1), nx = NAV.nx, ny = NAV.ny;
  const a = [si, sj, ti, tj], b = [nx - 1 - si, ny - 1 - sj, nx - 1 - ti, ny - 1 - tj];
  for (let k = 0; k < 4; k++) if (a[k] !== b[k]) return b[k] < a[k];
  return false;
}
function rot7h(fn, u0, v0, u1, v1) { // fn on the image, its answer turned back (the goal's own point last, as given)
  const W = MAP.size.w; let p;
  NAV.f7h = 1; try { p = fn(W - u0, -v0, W - u1, -v1); } finally { NAV.f7h = 0; }
  if (!p) return p;
  const out = p.map(q => [W - q[0], -q[1]]); out[out.length - 1] = [u1, v1];
  return out;
}

/* ---- Part 2: Frontier v2 (the back ramps) ----
   The west plateau's east rim (homeE: (560,230) (700,290) (760,440) (760,820)) opens between y B7H.br.y0 and y1 onto the far site's
   mesa: the rim becomes two bands; the east plateau's the same, turned. Everything else as v1 (nodes, sites, flood, positions). */
MAPS.frontier = (() => { // v2
  const m = JSON.parse(JSON.stringify(MAPS.frontier)), W = m.size.w, R = p => [Math.round((W - p[0]) * 100) / 100, -p[1]];
  m.v = 2;
  const band = (P, w) => { // as maps-frontier.js
    const h = w / 2, A = [], B = [];
    for (let i = 0; i < P.length; i++) {
      const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy), nx = -dy / d * h, ny = dx / d * h;
      A.push([Math.round(P[i][0] + nx), Math.round(P[i][1] + ny)]); B.push([Math.round(P[i][0] - nx), Math.round(P[i][1] - ny)]);
    }
    return A.concat(B.reverse());
  };
  const a = band([[560, 230], [700, 290], [760, 440], [760, B7H.br.y0]], 60), b = band([[760, B7H.br.y1], [760, 820]], 60);
  const i = m.blockers.findIndex(o => o.id === 'homeEW');
  m.blockers.splice(i, 2, { id: 'homeEW', kind: 'cliff', poly: a }, { id: 'homeEE', kind: 'cliff', poly: a.map(R).reverse() },
    { id: 'homeBW', kind: 'cliff', poly: b }, { id: 'homeBE', kind: 'cliff', poly: b.map(R).reverse() });
  m.backRamp = [[760, (B7H.br.y0 + B7H.br.y1) / 2], R([760, (B7H.br.y0 + B7H.br.y1) / 2])]; // each side's back ramp (west's first)
  return m;
})();

/* ---- Part 3: Ferals (neutral guardians) ----
   Packs (B7H.f.packs) on Frontier's two contested sites and its Supply Cache, and Dust Basin's Supply Cache. A Feral is a relic guard
   (side NEUTRAL, in g.guards: both sides' targets, no vision, no score; src/sim/nodes-special.js) that moves: feral7h from updateGuards.
   It attacks any unit of either side within B7H.f.aggro of its pack's spot or in its reach, chases no further than B7H.f.leash from its
   own spot, then walks back (x.rt7) ignoring everything; with no enemy unit within aggro of it, it heals B7H.f.heal of its max health a
   second. Never back once killed; hazards never hurt it (they hurt g.ents only); splash does (splashHit0). While any Feral of a pack
   lives, its node can't be captured (updateNodes: n.f7g) and its site can't be claimed (expandCheck: fer7Site). The pack's last kill
   pays the side that landed it B7H.f.bounty credits (ferKill7h from kill). g.x7h = { pk: [{ at, site, node, ids, v0, clr }], lost: per
   side the value of units Ferals killed, n: the number }. */
UDEF.ferb7 = { name: 'Feral Brute', desc: 'A hulking neutral beast that guards a rich spot. Tough melee, ground only; it chases a little way, then goes back and heals.', fac: 'neutral', tier: 2, cost: { c: 200, e: 50 }, pop: 0, hp: 700, dmg: 34, cd: 1.2, range: 26, speed: 30, hitsAir: false, armor: 'heavy', weapon: 'maul', time: 0, h: 24, melee: true, noTrain: true, noCap: true, feral: true };
UDEF.ferh7 = { name: 'Feral Howler', desc: 'A lean neutral beast that spits bone shards at ground and air from range. It guards a rich spot with the Brutes.', fac: 'neutral', tier: 2, cost: { c: 175, e: 50 }, pop: 0, hp: 320, dmg: 18, cd: 1.1, range: 165, speed: 32, hitsAir: true, armor: 'light', weapon: 'acid', time: 0, h: 22, noTrain: true, noCap: true, feral: true };
MUZ.ferb7 = [18, 14]; MUZ.ferh7 = [18, 25];
const FERAL7 = ['ferb7', 'ferh7'];
Object.assign(PLURAL, { ferb7: 'Feral Brutes', ferh7: 'Feral Howlers' }); Object.assign(SIGHT, { ferb7: 220, ferh7: 220 }); GROUP_OF.ferb7 = 'arm'; GROUP_OF.ferh7 = 'inf'; // names and groups for the info card and Codex (never in UGROUPS: no Army tab row; SIGHT unused, they see by aggro)
const fer7On = g => !!(g && g.x7h);
const fer7Live = (g, i) => { const P = g.x7h.pk[i], out = []; for (const x of g.guards) if (x.f7h === i && x.hp > 0) out.push(x); return out; };
const fer7Up = (g, i) => !!g.x7h && g.guards.some(x => x.f7h === i && x.hp > 0); // the pack still guards its spot
const fer7Site = (g, i) => { if (!g.x7h) return false; const k = g.x7h.pk.findIndex(P => P.site === i); return k >= 0 && fer7Up(g, k); };
const fer7Node = (g, n) => n.f7g !== undefined && fer7Up(g, n.f7g);
function setup7h(g) {
  delete g.x7h;
  const L = MAP.open && B7H.f.packs[MAP.id]; if (!L) return;
  g.x7h = { pk: [], lost: [0, 0], n: [0, 0] };
  L.forEach((d, i) => {
    let at, node = -1;
    if (d.site !== undefined) { const S = MAP.sites[d.site]; at = S.at.slice(); node = MAP.nodes.findIndex(m => m.id === S.node); }
    else { node = MAP.nodes.findIndex(m => m.id === d.node); at = [g.nodes[node].u, g.nodes[node].v]; }
    if (node >= 0) g.nodes[node].f7g = i;
    const list = []; for (const [t, n] of B7H.f.make[d.site !== undefined ? 'site' : 'node']) for (let k = 0; k < n; k++) list.push(t);
    const ids = [];
    list.forEach((t, k) => {
      const a = (k / list.length) * Math.PI * 2 + (at[0] < MAP.size.w / 2 ? 0 : Math.PI) + 0.5, r = B7H.f.ring; // turned for the east half (the mirror)
      let u = at[0] + Math.cos(a) * r, v = at[1] + Math.sin(a) * r; if (NAV.on && navShut(u, v)) [u, v] = navOpen(u, v);
      const x = mkGuard(g, { id: -1, u, v }, t, 0, 1); x.u = u; x.v = v; x.f7h = i; x.h7 = [Math.round(u * 100) / 100, Math.round(v * 100) / 100]; x.face = at[0] < MAP.size.w / 2 ? 1 : -1;
      g.guards.push(x); ids.push(x.id);
    });
    g.x7h.pk.push({ at, site: d.site !== undefined ? d.site : -1, node, ids, v0: armyValue(list.map(type => ({ type }))), clr: null });
  });
}
// One Feral's tick (from updateGuards)
function feral7h(g, x, dt) {
  const d = UDEF[x.type], F = B7H.f, P = g.x7h.pk[x.f7h], H = x.h7, dh = Math.hypot(x.u - H[0], x.v - H[1]);
  x.anim += dt; if (x.cd > 0) x.cd -= dt; if (x.hitT > 0) x.hitT -= dt; if (x.recoil > 0) x.recoil = Math.max(0, x.recoil - dt * 5);
  let best = null, bd = 1e9, calm = true; const far = Math.max(F.aggro, d.range) + 1;
  for (const e of g.ents) {
    if (e.kind !== 'u' || e.hp <= 0 || e.phT > g.t || e.gone || e.side > 1) continue;
    if (Math.abs(e.u - x.u) > far && Math.abs(e.u - P.at[0]) > F.aggro) continue; // v3.20 (batch 9a, step 3): out of reach of all three checks below by depth of the lane alone
    const de = Math.hypot(e.u - x.u, e.v - x.v); if (de <= F.aggro) calm = false;
    const air = !!UDEF[e.type].air && !(e.lnd >= 2); if (air ? !d.hitsAir : d.hitsGround === false) continue;
    const ef = effDist(x, e); if (ef > d.range && Math.hypot(e.u - P.at[0], e.v - P.at[1]) > F.aggro) continue; // in its reach, or near the pack's spot
    if (ef < bd) { bd = ef; best = e; }
  }
  if (calm && x.hp < x.maxHp) x.hp = Math.min(x.maxHp, x.hp + x.maxHp * F.heal * dt);
  if (dh > F.leash) x.rt7 = 1; // too far: back it goes
  if (x.rt7) { x.tgt = 0; if (dh <= F.home) { x.rt7 = 0; x.moving = false; } else { moveNav(x, d, H[0], H[1], dt, 1); return; } }
  x.tgt = best ? best.id : 0;
  if (best) {
    x.face = best.u >= x.u ? 1 : -1; x.aim = best;
    if (bd <= d.range) { x.moving = false; if (x.cd <= 0) { fire(g, x, best, d); x.cd = d.cd; } }
    else moveNav(x, d, best.u, best.v, dt, 1);
    return;
  }
  if (dh > F.home) moveNav(x, d, H[0], H[1], dt, 1); else x.moving = false;
}
// A Feral killed: the last of its pack pays the side that landed the blow
function ferKill7h(g, e, by) {
  const i = e.f7h, P = g.x7h && g.x7h.pk[i]; if (!P || P.clr || fer7Up(g, i)) return;
  P.clr = { by, t: Math.round(g.t) };
  if (by === 0 || by === 1) { g.sides[by].res.c += B7H.f.bounty; ev(g, { type: 'fer7', side: by, i, c: B7H.f.bounty }); lg(g, by, 'R', 'fer7', B7H.f.bounty); }
  else ev(g, { type: 'fer7', side: -1, i, c: 0 });
}
// A unit of side 0 or 1 killed by a Feral (kill, before the killer's side is dropped): counted for the reports
function ferLoss7h(g, e) { if (g.x7h && e.kind === 'u' && e.side < 2) { g.x7h.lost[e.side] += armyValue([e]); g.x7h.n[e.side]++; } }

/* ---- Part 2: the siege (ai7f2 on an open map; every difficulty) ----
   siege7h, each decision: clearly ahead (its army's power B7H.sg.ahead × the enemy's known army plus the guns it knows near the enemy
   base, and its army's value that many times the enemy army it expects (seen or estimated: the Classic AI's thV); worth B7H.sg.min;
   from B7H.sg.from) it commits (sp.k7): the whole army, the stance held on attack, the route chosen once (the
   back ramp when the main ramp is held more than it: route 'b' on Frontier v2), no regroup at a waypoint. While committed it pulls back
   only when the enemy near its army is B7H.sg.turn × its own there (or the difficulty's pull-back if higher); it gives up under B7H.sg.keep of its start with the enemy then
   stronger, and doesn't commit again for B7H.sg.again s. Held B7H.sg.stuck s at the enemy's main ramp, it goes round by the back ramp.
   At the end it takes the known guns near its army first (B7H.sg.gun), then the HQ (or what holds its shield). Telemetry side.k7s. */
const x7h = side => side.k7s || (side.k7s = { n: 0, off: 0, b: 0, sw: 0 });
function siege7h(g, s, side, sp, army, fresh, myPow, err, myV, thV, Z = dial9(g, s)) { // v3.20: Z, the side's dials (from B7H.sg)
  const opp = 1 - s, ehq = [hqU(opp), MAP.bases[opp].hq[1] || 0], X = x7h(side);
  const def = () => aiPower(fresh, guns7f2(g, s, ehq, 500));
  let K = sp.k7;
  if (K) {
    const v = armyValue(army), b8 = rwB8a(g);
    if (!army.length || (K.force ? v < K.v0 * B8A.turtle.keep || g.t - K.t0 > B8A.turtle.dur : v < K.v0 * Z.sgKeep && def() > myPow && !(b8 && stay8a(g, s, K, army, myPow, fresh, cen7(army))))) { // v3.19 (b8a): not while its long guns outrange the guns and it is still clearly stronger; the Turtle's committed attack by its own rule
      sp.k7 = null; sp.k7n = g.t + Z.sgAgain; X.off++; return null; }
    return K;
  }
  if (err || g.t < Z.sgFrom || g.t < (sp.k7n || 0) || armyValue(army) < Z.sgMin) return null;
  if (Z.sgNeed && !guns9(g, s, army, ehq, Z.sgNeed)) return null; // v3.20 (a dial, off today): long guns first
  if (myPow < def() * Z.sgAhead || myV < thV * Z.sgAhead) return null; // stronger than what it sees there, and than the army it expects (the Classic AI's estimate)
  K = sp.k7 = { t0: g.t, v0: armyValue(army), at: g.t, r: null, rt: 0 }; X.n++;
  return K;
}
// The commit's route: the shorter way; on a map with a back ramp, by it when the main ramp (its foot and top) is held more
function siegeRoute7h(g, s, sp, K, fresh, c0) {
  const P = POS7F2[MAP.id], opp = 1 - s;
  const ln = { n: routeLen7f2(s, 'n', c0), s: routeLen7f2(s, 's', c0) }; let r = ln.n <= ln.s ? 'n' : 's';
  if (MAP.backRamp && P.routes.b) {
    const held = ks => ks.reduce((a, k) => { const p = pos7f2(opp, k); return a + aiPower(near7(fresh, p, 220), guns7f2(g, s, p, 40)); }, 0);
    if (held(['ramp', 'top']) > held(['brI', 'brO']) * 1.2) r = 'b';
  }
  if (r === 'b' && K.r !== 'b') x7h(g.sides[s]).b++;
  K.r = r; sp.a = { at: g.sides[s].stanceAt, r, i: 0, t0: g.t, go: 1, fl: 0 };
}
// Each committed decision: keep the stance, the route, a switch to the back ramp when stuck at the main one; the goal
function siegeGoal7h(g, s, sp, K, army, fresh, c0) {
  const side = g.sides[s], opp = 1 - s;
  if (side.stance !== 'attack' || (side.pushMode !== 'all' && side.pushMode !== 'siege')) { side.stance = 'attack'; side.pushMode = 'siege'; side.pushTo = null; side.stanceAt = K.at; }
  else side.stanceAt = K.at;
  if (!K.r || !sp.a || sp.a.at !== side.stanceAt) siegeRoute7h(g, s, sp, K, fresh, c0);
  const P = POS7F2[MAP.id];
  if (MAP.backRamp && P.routes.b && K.r !== 'b') { // held at the main ramp: round by the back one
    const rp = pos7f2(opp, 'ramp');
    if (Math.hypot(c0[0] - rp[0], c0[1] - rp[1]) < 260) { K.rt = K.rt || g.t; if (g.t - K.rt > B7H.sg.stuck) { K.r = 'b'; sp.a = { at: side.stanceAt, r: 'b', i: 2, t0: g.t, go: 1, fl: 1 }; x7h(side).sw++; } }
    else K.rt = 0;
  }
  const T = sp.a, W = route7f2(s, T.r);
  while (T.i < W.length && Math.hypot(c0[0] - W[T.i][0], c0[1] - W[T.i][1]) < B7F2.ai.wp) T.i++;
  if (T.i < W.length) return W[T.i];
  // at the end: the known guns near the army first, then the HQ (end6g's: the HQ or what holds its shield)
  let gb = null, bd = B7H.sg.gun;
  for (const gh of Object.values(g.fog[s].ghosts)) {
    if (gh.side === s) continue; const bd0 = BD(gh.fac, gh.type); if (!bd0 || !bd0.gun) continue;
    const d = Math.hypot(gh.u - c0[0], (gh.v || 0) - c0[1]); if (d < bd) { bd = d; gb = gh; }
  }
  return gb ? [gb.u, gb.v || 0] : 'end';
}

/* ---- Part 3b: the AI and the Feral packs (ai7f2's calm modes: hold, contest) ----
   By personality (B7H.ai): not before its time, its whole army at least need × the pack's power (each Feral by its health left); a pack
   the enemy is fighting (enemy units within B7H.ai.near of it) it leaves alone (holding B7H.ai.wait short of it) until the pack is under
   B7H.ai.steal of its health, then it goes in. A clear (sp.f7 = { i, t0 }) ends when the pack is gone, after B7H.ai.max s, or when the
   army falls under the pack's power (then not that pack again for B7H.ai.again s). Contest at a guarded spot without a clear: hold.
   Telemetry side.f7h { go, done, quit, wait }. */
const xf7h = side => side.f7h || (side.f7h = { go: 0, done: 0, quit: 0, wait: 0 });
const ferPow7h = (g, i, s) => rwB8a(g) ? aiPower(ferEst8a(g, s, i)) : aiPower(fer7Live(g, i).map(x => ({ type: x.type, w: x.hp / x.maxHp }))); // v3.19 (b8a): as the side has seen it
function ai7h(g, s, sp, army, fresh, myPow, Z, err, m, goal) { // v3.20: Z, the side's dials (from B7H.ai by personality)
  const side = g.sides[s], X = xf7h(side), A = B7H.ai, x = g.x7h;
  const c0 = cen7(army.filter(u => !UDEF[u.type].air)) || cen7(army), b8 = rwB8a(g), up = i => b8 ? ferEst8a(g, s, i).length > 0 : fer7Up(g, i);
  if (sp.f7) { // a clear under way
    const P = x.pk[sp.f7.i];
    if (!up(sp.f7.i)) { X.done++; sp.f7 = null; }
    else if (g.t - sp.f7.t0 > (b8 ? B8A.fer.max : A.max) || myPow < ferPow7h(g, sp.f7.i, s) || (b8 && !army.some(u => sturdy8a(g, u)))) { X.quit++; (sp.f7q || (sp.f7q = {}))[sp.f7.i] = g.t + A.again; sp.f7 = null; }
    else if (m === 'hold' || m === 'contest') return { m: 'clear', goal: P.at };
    else return null;
  }
  if (!c0 || (m !== 'hold' && m !== 'contest')) return null;
  let best = null, bs = -1, wait = null;
  const from = b8 ? Math.min(Z.ferHome, Z.ferFrom) : Z.ferFrom;
  if (!err && g.t >= from && (!b8 || mix8a(g, army))) for (let i = 0; i < x.pk.length; i++) {
    if (!up(i) || (sp.f7q && sp.f7q[i] > g.t)) continue;
    if (b8 && g.t < Z.ferFrom && !own8a(s, x.pk[i])) continue; // v3.19 (b8a): a Turtle, before its old time: its own half's packs only
    const P = x.pk[i], pp = ferPow7h(g, i, s), foes = near7(fresh, P.at, A.near);
    const fight = foes.length > 0, hf = b8 ? (E => E.reduce((a, f) => a + f.w, 0) / E.length)(ferEst8a(g, s, i)) : fer7Live(g, i).reduce((a, f) => a + f.hp, 0) / fer7Live(g, i).reduce((a, f) => a + f.maxHp, 0);
    if (fight && !Z.ferJoin && hf > A.steal) { if (myPow >= (pp + aiPower(foes)) * 0.8) wait = P; continue; } // the enemy is at it: let it weaken the pack
    if (myPow < (pp + aiPower(foes)) * Z.ferNeed) continue; // never a weak group into a pack
    const sc = 1 / (1 + len7f2(c0, P.at) / 900) * (P.site >= 0 ? 1 : 1.3); // nearer first; a Supply Cache pays more
    if (sc > bs) { bs = sc; best = i; }
  }
  if (best !== null) { sp.f7 = { i: best, t0: g.t }; X.go++; return { m: 'clear', goal: x.pk[best].at }; }
  if (wait) { X.wait++; const d = Math.hypot(wait.at[0] - c0[0], wait.at[1] - c0[1]) || 1, k = Math.max(0, d - A.wait) / d; return { m: 'hold', goal: [c0[0] + (wait.at[0] - c0[0]) * k, c0[1] + (wait.at[1] - c0[1]) * k] }; }
  if (m === 'contest' && Array.isArray(goal) && x.pk.some((P, i) => up(i) && Math.hypot(P.at[0] - goal[0], P.at[1] - goal[1]) < B7H.f.aggro + 60)) return { m: 'hold', goal: pos7f2(s, 'gate') }; // contest a guarded spot only by clearing it
  return null;
}
// The back ramp's positions (Frontier v2; the west side's frame): the low ground outside the far site's mesa ramp, the mesa, the back
// ramp's mesa side and its plateau side; route 'b' to the enemy base by them (the north road first, clear of the contested site's pack)
Object.assign(POS7F2.frontier, { bOut: [1080, 380], bIn: [1000, 620], brO: [840, 655], brI: [680, 655] });
POS7F2.frontier.routes.b = [['m', 'nck'], ['m', 'north'], ['e', 'bOut'], ['e', 'bIn'], ['e', 'brO'], ['e', 'brI']];
