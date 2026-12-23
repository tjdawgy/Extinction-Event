/* ---------- Batch 8a (v3.19, docs/MAPS.md "8a", docs/CONTROLS.md): StarCraft-style controls, better fog, open-map AI fixes ----------
   One switch, REWORK.b8a (rwB8a), stored per game in g.rw, on by default, with a Test Range switch ("Batch 8a controls"). Off: v3.18
   exactly (FP_V318). On:
   1. Controls (a side under direct control: the player's; the AI has no such orders). Every map:
      - Move ('go', a tap on the ground): walks to its spot without stopping for enemies (what works on the move, a Gnatcloud's cloud,
        still works). There it guards the spot.
      - Attack-move ('attack' with a spot, po.b8, a tap after Attack or on an open map's minimap): fights everything it meets on the way
        (Ferals and relic guards too), carries on, and guards the spot it was sent to.
      - Guard (po { o: 'hold', g: 1 }): what a unit does at the end of a Move, an attack-move, a Retreat, or where it gathers: it fights
        what comes into its range, follows it no further than B8A.leash from its spot, then walks back to that spot.
      - Hold (po { o: 'hold' } without g): it stays exactly where it stands: no chase, leap, charge, hop or landing, never pushed aside; it
        fires at what is in range. Friends on the move slip past it.
      - A tapped enemy ('target', po.b8): straight to it, past everything else (a unit that can't hurt it fights what it meets). Retreat as
        before. No lane is ever picked.
   2. Fog: every unit sees B8A.sight × as far (sight8a), Watchtowers B8A.tower / B8A.towerMap. Both sides alike (updateVision). The three
      states are drawn by src/render/backdrop.js (FOG8).
   3. The open-map AI: sieges led by what outranges the guns (lead8a, stay8a), the Turtle's committed attack (turtle8a) and earlier
      Feral clears, Feral packs known only by sight (ferEst8a) and never attacked by a swarm alone (mix8a), Frontier's rounded cliff tip
      (nav8a). */
REWORK.b8a = true; RW_KEYS.push('b8a');
const rwB8a = g => !!(g && g.rw && g.rw.b8a);
const B8A = {
  leash: 150,                        // a guarding unit follows an enemy no further than this from its spot
  sight: 1.5, tower: 640, towerMap: 750, // unit sight ×; the typed Watchtower (was 350), a map's own watchtowers (were 600)
  sg: { gun: 620, clear: 1.3, gap: 14, screen: 40, max: 45, minV: 100 }, // the siege: known guns within 620 of the army; its army this many times the defence is "clearly stronger"; its long guns stand gap outside the gun's reach, the rest screen px outside it; at most max s on one gun, then everyone goes in; long guns worth at least minV
  turtle: { by: 1170, seen: 1080, dur: 240, keep: 0.35, fer: 480 }, // the Turtle: commits at 19:30 unless it was already attacking from 18:00; for at most 240 s or until 35% of its start; its own half's packs from 8:00
  fer: { hp: 220, share: 0.3, n: 2, stage: 330, near: 240, ready: 0.7, wait: 25, max: 100, forget: 20 }, // a sturdy unit has 220+ health and shields; a group for a pack needs 2+ of them, 30% of its value; it gathers 330 short until 70% of it is within 240 (25 s at most); 100 s for a clear; a pack out of sight for 20 s is taken to have healed
};

/* ---- 1. Controls ---- */
const strict8a = (g, u) => !!u.po && u.po.o === 'hold' && !u.po.g && rwB8a(g) && !!g.sides[u.side] && !!g.sides[u.side].direct; // the player's Hold
const amove8a = po => !!po && po.o === 'attack' && !!po.b8;
const holdR8a = u => u.po && u.po.g ? B8A.leash : MECH7C.holdR; // how far from its spot a melee unit goes for an enemy
function ctlStay(g, e, u, v) { ctlHold(e, u, v); if (rwB8a(g)) e.po.g = 1; } // settled at a spot: guards it (b8a), or holds there (off)
function stop8a(u) { // Hold: every chase, strike or run it was on is over
  u.r6 = undefined; u.g8 = 0; u.rsH = 0; u.fadeArm = 0; u.rsIdle = 0; u.rsBrk = 0; u.lvR = undefined; u.lvB = 0; u.btg = 0; u.nav = undefined; u.moving = false; u.k6 = undefined;
}
// A guarding unit whose target (u.g8, the last it fired at) left its range: after it, never further than the leash from its spot.
// Dug-in and planted units (Artillery, Titan) stay put. True: it moved.
function chase8a(g, u, d, dt, sp) {
  if (!u.g8) return false;
  const T = ctlEnt(g, u.g8), Lm = B8A.leash;
  if (d.siege || d.minRange || d.tunnel || !T || T.kind !== 'u' || T.hp <= 0 || T.gone || T.shielded || T.phT > g.t || !ctlSees(g, u.side, T)
    || Math.hypot(u.u - u.holdU, u.v - u.holdV) >= Lm || Math.hypot(T.u - u.holdU, T.v - u.holdV) > Lm + (d.range || 0)) { u.g8 = 0; return false; }
  u.tgt = 0; moveToward(u, d, T.u, T.v, dt, sp); return true;
}

/* ---- 2. Sight ---- */
const sight8a = (g, t) => rwB8a(g) ? Math.round(SIGHT[t] * B8A.sight) : SIGHT[t];
const tower8a = (g, n) => !rwB8a(g) ? n.sight : n.sight >= 500 ? B8A.towerMap : B8A.tower; // a node with its own sight

/* ---- 3a. The siege: long guns first (siegeGoal7h's end, ai7f2) ----
   reach8a: how far a unit can hit a building from (a Titan planted). guns8a: the enemy guns the side knows (its fog's ghosts) near the
   army, never the HQ's own (nothing outranges it at T3). lead8a: with units that outrange the nearest gun, they stand just inside their own
   reach of it and the rest of the army screens them just outside the gun's; without any, everyone goes at the gun, as before. */
function reach8a(g, u) {
  const d = rwD(g, u.type); if (!d.weapon || d.support || d.tunnel || d.hitsGround === false || !DMG[d.weapon] || !DMG[d.weapon].building) return 0;
  return d.siege ? d.range + d.siege.reach : d.range;
}
function guns8a(g, s, c, r) {
  const out = [];
  for (const gh of Object.values(g.fog[s].ghosts)) {
    if (gh.side === s || gh.type === 'hq') continue; const bd = BD(gh.fac, gh.type), G = bd && bd.gun && bd.gun[gh.tier || 1]; if (!G || G.hitsGround === false) continue;
    const dd = Math.hypot(gh.u - c[0], (gh.v || 0) - c[1]); if (dd <= r) out.push({ gh, R: G.range, d: dd });
  }
  return out.sort((a, b) => a.d - b.d || a.gh.id - b.gh.id);
}
const long8a = (g, army, R) => army.filter(u => reach8a(g, u) >= R + 10);
// The siege goes on although the fight near the army looks lost: its long guns still outrange every gun it faces and its whole army is
// clearly stronger than all it knows of the defence; or it is the Turtle's committed attack
function stay8a(g, s, K, army, myPow, fresh, c0) {
  if (!K) return false;
  if (K.force) return armyValue(army) >= K.v0 * B8A.turtle.keep;
  const G = guns8a(g, s, c0, B8A.sg.gun); if (!G.length) return false;
  const R = Math.max(...G.map(x => x.R)), ehq = [hqU(1 - s), MAP.bases[1 - s].hq[1] || 0];
  return armyValue(long8a(g, army, R)) >= dial9(g, s).sgGuns && myPow >= aiPower(fresh, guns7f2(g, s, ehq, 500)) * close9(g, dial9(g, s)).sgClear; // v3.20: dials (from B8A.sg)
}
// Each unit's own spot (u.p7) for the gun it is taking. True: it set them
function lead8a(g, s, K, army, c0) {
  const G = guns8a(g, s, c0, B8A.sg.gun)[0]; if (!G) { K.g8 = null; return false; }
  const L8 = long8a(g, army, G.R); if (armyValue(L8) < dial9(g, s).sgGuns) { K.g8 = null; return false; }
  if (!K.g8 || K.g8.id !== G.gh.id) K.g8 = { id: G.gh.id, t: g.t };
  const X = x7h(g.sides[s]); if (!K.ld) { K.ld = 1; X.ld = (X.ld || 0) + 1; }
  if (g.t - K.g8.t > B8A.sg.max) return false; // too long on this one: everyone in
  const gu = G.gh.u, gv = G.gh.v || 0, a0 = Math.atan2(c0[1] - gv, c0[0] - gu), ids = new Set(L8.map(u => u.id));
  const lo = G.R + B8A.sg.gap, place = (list, rad, per, back) => {
    let n = -1;
    for (const u of list) { // each unit the next open spot of its row (9 or 15 a row, from the middle out); a spot on a cliff is tried nearer the gun, still out of its reach, then skipped
      const r0 = rad(u); let p = null;
      for (let t = 0; t < 40 && !p; t++) {
        const i = ++n, row = Math.floor(i / per), k = i % per, r = r0 + row * back, a = a0 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 26 / Math.max(80, r), f = Math.hypot(Math.cos(a), Math.sin(a) * DV_W); // ranges count depth at DV_W
        for (let q = r; q >= lo && !p; q -= 12) { const x = gu + Math.cos(a) * q / f, y = gv + Math.sin(a) * q / f; if (x > 10 && x < L - 10 && Math.abs(y) < MAP.size.h / 2 - 20 && (UDEF[u.type].air || !NAV.on || !navShut(x, y))) p = [x, y, 0]; }
      }
      u.p7 = p || [c0[0], c0[1], 0];
    }
  };
  place(L8, u => Math.max(lo, reach8a(g, u) + (G.gh.half || 0) - 10), 9, 0);
  place(army.filter(u => !ids.has(u.id)), () => G.R + B8A.sg.screen, 15, 26);
  return true;
}

/* ---- 3b. The Turtle's one committed attack ----
   From B8A.turtle.by (19:30, so the army is on its way by 20:00) a Turtle that hasn't attacked since B8A.turtle.seen sends its whole army at
   the enemy HQ, whatever it knows of the defence, for B8A.turtle.dur s or until B8A.turtle.keep of it is left. Once a match. */
function turtle8a(g, s, side, sp, army, attacking, Z) { // v3.20: when, by the side's dial lastCall
  if (sp.t8 || g.t < Z.lastCall - (B8A.turtle.by - B8A.turtle.seen)) return null;
  if (attacking) { sp.t8 = Math.round(g.t); x7h(side).t8 = sp.t8; x7h(side).t8f = 0; return null; }
  if (g.t < Z.lastCall || !army.length) return null;
  sp.t8 = Math.round(g.t); const X = x7h(side); X.t8 = sp.t8; X.t8f = 1; X.n++;
  sp.bk = 0; sp.f7 = null; side.regroupT = 0;
  return sp.k7 = { t0: g.t, v0: armyValue(army), at: g.t, r: null, rt: 0, force: 1 };
}

/* ---- 3c. Feral packs: only what the side has seen, and never a swarm alone ----
   side.fm8: per Feral [health, when] as last seen (ferSee8a, each decision). The packs' places and make-up are on the map (the Codex
   says so); their health and whether they still stand are not. A Feral not seen for B8A.fer.forget s is taken to have healed. */
const packTypes8a = P => { const out = []; for (const [t, n] of B7H.f.make[P.site >= 0 ? 'site' : 'node']) for (let k = 0; k < n; k++) out.push(t); return out; };
function ferSee8a(g, s) {
  const M = g.sides[s].fm8 || (g.sides[s].fm8 = {}), vis = g.fog[s].vis;
  for (const P of g.x7h.pk) for (const id of P.ids) {
    if (M[id] && M[id][0] <= 0) continue;
    const x = g.guards.find(e => e.id === id && e.hp > 0);
    if (x) { if (visibleTo(g, s, x)) M[id] = [Math.round(x.hp), Math.round(g.t * 10) / 10]; }
    else if (vis[cellOf(P.at[0], P.at[1])]) M[id] = [0, Math.round(g.t * 10) / 10]; // its place in view and it isn't there any more
  }
  return M;
}
function ferEst8a(g, s, i) { // the pack as the side knows it: [{ type, w }], w its health's share
  const P = g.x7h.pk[i], M = g.sides[s].fm8 || {}, T = packTypes8a(P), out = [];
  P.ids.forEach((id, k) => { const m = M[id]; if (m && m[0] <= 0) return; out.push({ type: T[k], w: m && g.t - m[1] <= B8A.fer.forget ? m[0] / UDEF[T[k]].hp : 1 }); });
  return out;
}
const sturdy8a = (g, u) => { const d = rwD(g, u.type); return !u.temp && !d.support && !!d.weapon && d.hitsGround !== false && d.hp + (d.shp || 0) >= B8A.fer.hp; };
const own8a = (s, P) => { const d = k => Math.hypot(P.at[0] - hqU(k), P.at[1] - (MAP.bases[k].hq[1] || 0)); return d(s) < d(1 - s) - 100; }; // a pack in side s's own half (not one in the middle)
function mix8a(g, army) { // can this army stand up to Brutes?
  const st = army.filter(u => sturdy8a(g, u)), v = armyValue(army);
  return st.length >= B8A.fer.n && armyValue(st) >= v * B8A.fer.share;
}
// A clear under way: gather short of the pack, then the sturdy and ranged units in first; small melee units wait until one of the sturdy
// is at the pack
function clear8a(g, s, F, P, army) {
  const K = B8A.fer;
  if (!F.st) {
    const c = cen7(army.filter(u => !UDEF[u.type].air)) || cen7(army), d = Math.hypot(c[0] - P.at[0], c[1] - P.at[1]) || 1, k = Math.min(1, K.stage / d);
    let p = [P.at[0] + (c[0] - P.at[0]) * k, P.at[1] + (c[1] - P.at[1]) * k]; if (NAV.on && navShut(p[0], p[1])) p = navOpen(p[0], p[1]);
    F.st = [Math.round(p[0]), Math.round(p[1])];
  }
  if (!F.go) { const v = armyValue(army); if (g.t - F.t0 > K.wait + 20 || (v > 0 && armyValue(near7(army, F.st, K.near)) >= v * K.ready)) F.go = 1; }
  const at = army.some(u => sturdy8a(g, u) && Math.hypot(u.u - P.at[0], u.v - P.at[1]) <= B7H.f.aggro);
  army.forEach((u, i) => { const small = UDEF[u.type].melee && !sturdy8a(g, u); u.p7 = spot7f2(u, F.go && (!small || at) ? P.at : F.st, i, 0); });
}

/* ---- 3d. Frontier's cliff tip ----
   The far mesa's rim ends in a two-cell step at the top of its ramp (west frame 1160-1200, 400-420; the east's turned); behind it lies a
   notch where a crowd coming from the middle wedged itself. With b8a those cells are open: the corner is one straight edge. The grid is a
   copy, swapped in at the start of the game's tick (a game with b8a off keeps the map's own). */
const NAV8 = { map: null, src: null, b: null, open: { frontier: [[1160, 400], [1180, 400]] } };
function nav8a(g) {
  const O = NAV8.open[MAP.id] || NAV9[MAP.id]; if (!O || !NAV.on) return; // v3.20 (b9a): Dust Basin's crater corners
  if (NAV8.map !== MAP) { NAV8.map = MAP; NAV8.src = NAV.b; NAV8.b = NAV.b.slice(); for (const [u, v] of O) { const [i, j] = navCell(u + 1, v + 1); NAV8.b[j * NAV.nx + i] = 0; NAV8.b[(NAV.ny - 1 - j) * NAV.nx + NAV.nx - 1 - i] = 0; } }
  const want = (NAV8.open[MAP.id] ? rwB8a(g) : rwB9a(g)) ? NAV8.b : NAV8.src;
  if (NAV.b !== want) { NAV.b = want; PC7F.m.clear(); PC7F.n = 0; PL7F.map = null; RL7.map = null; }
}
