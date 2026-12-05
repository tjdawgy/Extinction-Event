/* ---------- Batch 6k (v3.05, docs/FACTION_REWORK.md "Batch 6k"): unit bodies settle instead of jittering ----------
   v3.09 (batch 7b2): permanent. The switch, its old code paths and its Test Range toggle are gone; "Off" below is history.
   One switch, REWORK.b6k, stored per game in g.rw, on by default, with a Test Range switch ("Batch 6k settling"). Off: v3.04
   exactly (nothing below runs, no new field is written, nothing new is saved). rwB6k is defined in src/sim/rework.js.
   Measured first (audit/sim/b6k-jitter.js, audit/logs-p1/b6k/): settled units shoved back and forth because
   (1) the body pass resolved every overlap at once from every neighbour, so a unit in a crowd was pushed past its spot and
       pushed back the next tick (push/push reversals: every reversal of Tanks fighting in place);
   (2) a unit pushed 1 px off its spot walked straight back (arrival within 2 px) into the unit that pushed it; AI units
       gathering at their rally spots (random per unit) shared spots with each other (30% of them), so two units fought
       over one spot for good;
   (3) melee attackers all walked at their target's centre: the first few reached it, the rest pushed into them from behind
       and shoved them out of reach, over and over (60 Skitterlings on a Tank: 40 reversals a second per Skitterling);
   (4) the sprite turned with every sign change of a sub-pixel step (moveToward's face), and when attacking a target
       straight above or below it (|du| just over 1).
   The fix (B6K holds every number):
   - Settling (settle6k, used for every unit's own spot: Hold, the AI's rally and stance spots): a unit that has arrived
     (within 2 px, or stopped by bodies near its spot: no closer for B6K.stall s within B6K.near px) keeps an anchor
     (u.k6 = [u, v, tu, tv]) and stays put until it is pushed more than B6K.go px (+ its body) from the anchor or its spot moves
     that far; a new order, a target or a chase acts before this, as before. 6h's rule stays: a standing unit pushed aside
     by one on the move adopts its new spot (its anchor moves with it).
   - Arrival spots (adj6k): an AI unit's own spot (rally, stance, Hold) moves to the free spot nearest it, clear of every
     standing unit of its side by both bodies (ctlFree's ring search), chosen once and kept while the spot stays put; the
     player's orders already give each unit its own spot (ctlPack, v2.76), so a direct side's spots are left as they are.
   - Damped pushes (in body6h): between two settled units (neither moving) an overlap of up to B6K.dead px is left alone; a
     unit's push is the mean of its contacts' (not their sum), so a unit packed in on every side is not thrown further than one
     contact would throw it; k, max and the hold weight stay 6h's (a heavier hold and a softer push made fighting front lines
     a wall reinforcements could not pass, audit/logs-p1/b6k/abl/).
   - Melee contact spots (slots6k in the body pass, melee6k in the unit's tick): the melee attackers of one unit each take
     their own spot around its edge (attackers already in reach keep where they stand; the rest the innermost ring with a
     free spot near their bearing, within B6K.arc0 on the edge (round the outside) and B6K.arc further out, its nearest spot
     there, keeping the one they had while it stays free), the next ring out when the edge is full (B6K.rings); a unit on an
     outer ring waits there (parked where the crowd stops it, close to its spot), facing its target, and looks for a spot
     nearer in every B6K.retry ticks; every ring full, it queues behind them. Spots are spaced by body; on the edge, and in
     the body pass, two attackers of one target stand B6K.crowd of their bodies apart (a crowd, not a pile).
   - Facing (face6k, after the unit's tick): the sprite turns only after B6K.faceD px of its own movement the other way, or
     toward a target more than B6K.faceT px to the other side; turning to face the enemy at rest is kept.
   Nothing here touches a player's move order (ctlStep's go and its arrival), Attack, Retreat or Hold themselves; Pounce,
   the loose swarm, the Queen's Mites (qMite6h returns before any of this) and a Leaper's leap and latch (out of the body
   pass) are as they were. */
const B6K = {
  go: 3,        // settled: moves again when more than its body radius + this many px from its anchor, or its spot moved as far
  near: 60,     // a unit stopped by bodies this close (+ its body) to its spot for B6K.stall s has arrived
  stall: 0.6,
  prog: 4,      // progress (px) it must make toward its spot within B6K.stall s, or it is stopped
  back: 30,     // a unit this near its own spot shuffles there without turning
  look: 120,    // arrival spots: standing units this near the spot are looked at
  hold: 3,      // body pass: a unit fighting in place weighs this many times its mass (as BODY6.hold: 6 made front lines a wall reinforcements
                // could not pass, Last Fist 22% on Classic, audit/logs-p1/b6k/abl/)
  dead: 3,      // body pass: overlap (px) left alone between two settled units
  k: 0.5,       // body pass: share of the overlap resolved a tick (as BODY6.k; the mean over contacts damps it)
  max: 70,      // body pass: a unit's push at most this many px a second (as BODY6.max)
  arc: 7,       // melee: spots searched within this many 10° steps either side of the attacker's bearing (outer rings)
  crowd: 0.6,   // melee: attackers of one target stand this share of their bodies apart (body pass and contact-ring spacing), a crowd, not a pile
  arc0: 12,     // melee: the same on the contact ring (ring 0): it walks round the outside for a spot in reach before it stands back
  retry: 15,    // melee: a queued unit (every ring full) looks for a spot again every this many ticks
  rings: 6,     // melee: rings of contact spots around a target (the edge, then one body further out each); beyond: waits there
  faceD: 6,     // facing: own movement against the way it faces before it turns (px)
  faceT: 4,     // facing: a target must be this far to the other side (px, along the lane) to turn to it
};
// Settling: whether u stays put at its spot (tu, tv) this tick; false: it walks there (the caller's moveToward)
function settle6k(g, u, tu, tv) {
  const r = body6hR(u.type), S = u.k6;
  if (S) {
    if (Math.hypot(u.u - S[0], (u.v - S[1]) * DY) <= r + B6K.go && Math.hypot(tu - S[2], (tv - S[3]) * DY) <= r + B6K.go) return true;
    u.k6 = undefined;
  }
  const d = Math.hypot(tu - u.u, (tv - u.v) * DY);
  if (d < 2) { u.k6 = [u.u, u.v, tu, tv]; u.k6n = undefined; return true; }
  const N = u.k6n;
  if (!N || Math.abs(N[1] - tu) + Math.abs(N[2] - tv) > 4 || d < N[0] - B6K.prog) { u.k6n = [d, tu, tv, g.t]; return false; }
  if (d <= r + B6K.near && g.t - N[3] >= B6K.stall) { u.k6 = [u.u, u.v, u.u, u.v]; u.k6n = undefined; if (u.k6o) { u.k6o[2] = u.u - u.k6o[0]; u.k6o[3] = u.v - u.k6o[1]; } return true; } // stopped by bodies near its spot: here is its spot from now on
  return false;
}
// Arrival spots: the free spot nearest (tu, tv) for u, clear of every other standing unit of its side by both bodies and CTRL.pad
// (the ring search the player's orders use, ctlFree), chosen once when it sets off for a spot (u.k6o = [tu, tv, du, dv]) and kept
// while that spot stays put: the AI's rally and stance spots (random per unit) and Hold spots no longer land inside each other.
function adj6k(g, u, tu, tv) {
  const O = u.k6o, r = body6hR(u.type);
  if (O && (u.k6 || Math.hypot(tu - O[0], (tv - O[1]) * DY) <= r + B6K.go)) return [tu + O[2], tv + O[3]];
  if (u.k6) return [tu, tv];
  const air = !!UDEF[u.type].air, nb = [], R = B6K.look;
  for (const e of g.ents) if (e !== u && e.kind === 'u' && e.side === u.side && e.hp > 0 && !e.gone && !e.moving && !UDEF[e.type].air === !air && Math.abs(e.u - tu) < R && Math.abs((e.v - tv) * DY) < R) nb.push(e.u, e.v * DY, body6hR(e.type));
  const T = { clash: (pu, pv, a, rr) => { const y = pv * DY; for (let k = 0; k < nb.length; k += 3) { const lim = nb[k + 2] + rr + CTRL.pad; if ((nb[k] - pu) ** 2 + (nb[k + 1] - y) ** 2 < lim * lim) return true; } return false; } };
  const p = nb.length ? ctlFree(T, air, r, tu, tv, undefined, dirOf(u.side)) : [tu, tv];
  u.k6o = [tu, tv, p[0] - tu, p[1] - tv];
  return p;
}
// The unit's walk to its own spot (updateUnit's last step) with settling: true when it walks
function idle6k(g, u, d, tu, tv, dt, sp) {
  if (!g.sides[u.side].direct) [tu, tv] = adj6k(g, u, tu, tv); // a direct side's spots come spaced already (ctlPack)
  if (settle6k(g, u, tu, tv)) { u.moving = false; return false; }
  const f = u.face, near = Math.hypot(tu - u.u, (tv - u.v) * DY) <= B6K.back;
  if (moveToward(u, d, tu, tv, dt, sp)) { if (near) u.face = f; return true; } // a short shuffle to its spot: it steps, never turns round
  u.k6 = [u.u, u.v, tu, tv]; u.k6n = undefined; return false; // there (moveToward's own arrival)
}
// Melee: walk to its contact spot on target T (a unit; slots6k gave it one), or wait on an outer ring. Returns false when T
// is a building or it has no spot yet (the caller walks at T as before).
function melee6k(g, u, d, T, dt, sp) {
  if (!T || T.kind !== 'u') return false;
  const S = u.k6s; u.k6c = T.id;
  if (!S || S[0] !== T.id) return false;
  const stand = () => { u.moving = false; if (Math.abs(T.u - u.u) > B6K.faceT + rOut6k(g, u.type)) u.face = T.u >= u.u ? 1 : -1; return true; }; // a waiting unit turns to its target only when it is clearly to the other side
  if (S[2] >= B6K.rings) { // every ring full: it queues where it stands once close (bodies space the queue), else it comes closer
    const dq = Math.hypot(T.u - u.u, (T.v - u.v) * DY), q = slotR6k(g, u, d, T, B6K.rings - 1) + 3 * rOut6k(g, u.type);
    if (dq <= q || (u.k6q === T.id && dq <= q + 4 * rOut6k(g, u.type))) { u.k6q = T.id; return stand(); } // once waiting it stays until pushed well back (no stepping in and out at the line)
    u.k6q = undefined; moveToward(u, d, T.u, T.v, dt, sp); return true;
  }
  if (u.k6w > g.t) return stand(); // waiting: its way to its spot was blocked
  const P = u.k6p; if (P && P[0] === T.id && P[1] === S[1] && P[2] === S[2]) return stand(); // parked short of an outer spot (below) until it is given another
  const [su, sv] = spot6k(g, u, d, T, S[1], S[2]);
  let wu = su, wv = sv;
  const bu = u.u - T.u, bv = (u.v - T.v) * DY, b = Math.atan2(bv, bu), dd = Math.hypot(bu, bv), diff = angD6k(S[1], b);
  if (Math.abs(diff) > 1.05 && dd < slotR6k(g, u, d, T, S[2]) + 3 * body6hR(u.type)) { // round the outside of the crowd, not through it
    const a = b + Math.sign(diff) * 0.8, R = slotR6k(g, u, d, T, S[2]) + 2 * rOut6k(g, u.type) + 4;
    wu = T.u + Math.cos(a) * R; wv = T.v + Math.sin(a) * R / DY;
    if (MAP_2D && NAV.on && navShut(wu, wv)) { wu = su; wv = sv; }
  }
  const ds = Math.hypot(su - u.u, (sv - u.v) * DY);
  if (Math.hypot(wu - u.u, (wv - u.v) * DY) < (wu === su && !u.moving ? B6K.go + 2 : 2)) { u.k6n = undefined; u.k6x = 0; return stand(); }
  const N = u.k6n; // no closer to its spot for B6K.stall s (the crowd in the way): it waits as long, then tries again
  if (!N || Math.abs(N[1] - su) + Math.abs(N[2] - sv) > 4 || ds < N[0] - 2) u.k6n = [ds, su, sv, g.t];
  else if (g.t - N[3] >= B6K.stall) { u.k6n = undefined; if (S[2] > 0 && !((S[2] === 1) && ring7ok(u, T)) && ds < 3 * rOut6k(g, u.type) + 2) { u.k6p = [T.id, S[1], S[2]]; return stand(); } /* an outer ring (out of reach anyway): close enough, it parks there */ u.k6x = Math.min((u.k6x || 0) + 1, 3); u.k6w = g.t + B6K.stall * 2 ** u.k6x; return stand(); } // each try in a row waits twice as long (up to 8× B6K.stall)
  const f = u.face; moveToward(u, d, wu, wv, dt, sp);
  if (Math.hypot(T.u - u.u, (T.v - u.v) * DY) < slotR6k(g, u, d, T, S[2]) + 3 * rOut6k(g, u.type) + 8) u.face = Math.abs(T.u - u.u) > B6K.faceT + rOut6k(g, u.type) ? (T.u >= u.u ? 1 : -1) : f; // shuffling into its spot by its target: it keeps facing the target (steps back, never turns round)
  return true;
}
const TAU6K = 2 * Math.PI, angD6k = (a, b) => { const x = a - b; return x - TAU6K * Math.round(x / TAU6K); }; // a - b, wrapped into [-pi, pi]
// The radius of ring k around T for attacker u (screen metric): the edge ring inside its reach whatever the depth weighting,
// then one body further out each (a unit waiting out there has the loose swarm's spacing in the body pass, b6h)
const rIn6k = t => BODY6H_R[bodyClass6h(t)], rOut6k = (g, t) => BODY6H_R[bodyClass6h(t)] + (LOOSE6H[t] ? B6H.loose / 2 : 0);
function slotR6k(g, u, d, T, k) {
  const ra = rIn6k(u.type), rt = BODY6H_R[bodyClass6h(T.type)] || 10, ro = rOut6k(g, u.type);
  return Math.max(4, Math.min(ra + rt - BODY6.allow, d.range * 0.8) - 1) + (k ? ra + ro + 2 + (k - 1) * (2 * ro + 2) : 0);
}
function spot6k(g, u, d, T, a, k) {
  let R = slotR6k(g, u, d, T, k);
  const c = Math.cos(a), s = Math.sin(a);
  if (!k) { const w = Math.hypot(c, s * DV_W / DY); if (R * w > d.range * 0.9) R = d.range * 0.9 / w; } // its reach counts depth by DV_W
  let su = clamp(T.u + c * R, 0, L), sv = T.v + s * R / DY;
  if (MAP_2D) { const H = MAP.size.h / 2 - 6; sv = clamp(sv, -H, H); } else sv = clamp(sv, -LANE_V, LANE_V);
  return [su, sv];
}
const spotOk6k = (T, R, a) => { // the spot at angle a on a ring of radius R round T is on the field, off closed ground (outer rings would run off a narrow lane: shared, clamped spots)
  const u = T.u + Math.cos(a) * R, v = T.v + Math.sin(a) * R / DY;
  if (u < 0 || u > L) return false;
  if (MAP_2D) return Math.abs(v) <= MAP.size.h / 2 - 6 && !(NAV.on && navShut(u, v));
  return Math.abs(v) <= LANE_V;
};
// Contact spots, once a tick at the end of the body pass: for every enemy unit with melee attackers on it (attacking it, or
// chasing it with melee6k), each attacker its own angle on a ring (u.k6s = [target id, angle, ring]).
function slots6k(g) {
  const G = new Map();
  for (const e of g.ents) {
    if (e.kind !== 'u' || e.hp <= 0 || e.gone || e.side === NEUTRAL) { continue; }
    const c = e.k6c; e.k6c = undefined;
    if (!UDEF[e.type].melee || UDEF[e.type].air || e.leaping || e.lt || e.ltH) { if (e.k6s) e.k6s = undefined; continue; }
    const id = e.tgt && !e.moving ? e.tgt : c; if (!id) { if (e.k6s) e.k6s = undefined; continue; }
    let a = G.get(id); if (!a) G.set(id, a = []); a.push(e);
  }
  for (const [id, us] of G) {
    const T = ctlEnt(g, id);
    if (!T || T.kind !== 'u' || T.hp <= 0) { for (const e of us) e.k6s = undefined; continue; }
    const claims = [], used = [], bear = e => Math.atan2((e.v - T.v) * DY, e.u - T.u); // claims[k]: ring k's [angle, half width]; used[k]: its width taken
    const ty = new Map(), rings = e => { // per attacker type: each ring's radius and half width (angle), and its definition
      let x = ty.get(e.type); if (x) return x;
      const d = rwD(g, e.type), R = [], H = [];
      for (let k = 0; k < B6K.rings; k++) { R.push(slotR6k(g, e, d, T, k)); const r = k ? rOut6k(g, e.type) : rIn6k(e.type); const rc = k ? r : r * B6K.crowd; H.push(Math.asin(Math.min(1, (rc + 0.5) / Math.max(R[k], rc + 0.5)))); } // the contact ring packs a crowd (B6K.crowd)
      ty.set(e.type, x = { d, R, H }); return x;
    };
    const free = (a, k, h) => { const C = claims[k]; if (C) for (let i = 0; i < C.length; i += 2) if (Math.abs(angD6k(a, C[i])) < h + C[i + 1]) return false; return true; };
    const take = (e, a, k) => { const h = rings(e).H[k]; (claims[k] || (claims[k] = [])).push(a, h); used[k] = (used[k] || 0) + 2 * h; e.k6s = [id, a, k]; };
    const inR = us.filter(e => e.tgt === id && !e.moving).sort((x, y) => x.id - y.id), rest = us.filter(e => !(e.tgt === id && !e.moving));
     for (const e of inR) take(e, bear(e), ring7k(g, e, T)); // in reach: where it stands (v3.07, b7ring: a swarm unit striking from ring 1 claims ring 1)
    const had = rest.filter(e => e.k6s && e.k6s[0] === id && e.k6s[2] < B6K.rings).sort((x, y) => x.k6s[2] - y.k6s[2] || x.id - y.id), want = [];
    const ti = Math.round(g.t / TICK), up = new Map(); // up: a unit on an outer ring looking for a spot nearer in (every B6K.retry ticks), its old spot kept if none
    for (const e of had) { const [, a, k] = e.k6s, X = rings(e); if (!(free(a, k, X.H[k]) && spotOk6k(T, X.R[k], a))) want.push(e); else { take(e, a, k); if (k > 0 && (ti + e.id) % B6K.retry === 0) { up.set(e, [a, k]); want.push(e); } } } // keeps its spot while it stays free
    for (const e of rest) if (!(e.k6s && e.k6s[0] === id)) want.push(e); else if (e.k6s[2] >= B6K.rings && (ti + e.id) % B6K.retry === 0) want.push(e); // queued (every ring was full): it looks again every B6K.retry ticks
    want.sort((x, y) => Math.hypot(x.u - T.u, (x.v - T.v) * DY) - Math.hypot(y.u - T.u, (y.v - T.v) * DY) || x.id - y.id);
    for (const e of want) { // the innermost ring with a free spot near its bearing (B6K.arc0 on the contact ring, B6K.arc further out), its nearest spot there: never one round the far side
      const b = bear(e), X = rings(e), ey = e.v * DY, U = up.get(e); let best = null; // U: it holds its spot (claimed above) and looks only nearer in
      for (let k = 0; k < (U ? U[1] : B6K.rings) && !best; k++) {
        const h = X.H[k], R = X.R[k], n = k ? B6K.arc : B6K.arc0; if ((used[k] || 0) + 2 * h > TAU6K + 1e-9) continue; // that ring is full
        let bd = 1e9; const C = claims[k] || [], nc = C.length; // candidates: 10° steps either side of its bearing, then snug against each spot taken (no gaps left between spots)
        for (let i = 0; i <= 2 * n + nc; i++) {
          let a; if (i <= 2 * n) a = b + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.1745; else { const j = i - 2 * n - 1; a = C[j & ~1] + (j & 1 ? -1 : 1) * (C[(j & ~1) + 1] + h + 1e-6); if (Math.abs(angD6k(a, b)) > n * 0.1745) continue; }
          if (!free(a, k, h)) continue;
          const p = spot6k(g, e, X.d, T, a, k), dd = Math.hypot(p[0] - e.u, p[1] * DY - ey); if (dd >= bd - 1e-9 || !spotOk6k(T, R, a)) continue;
          bd = dd; best = [a, k];
        }
      }
      if (best && U) { const C = claims[U[1]]; for (let i = 0; i < C.length; i += 2) if (C[i] === U[0]) { used[U[1]] -= 2 * C[i + 1]; C.splice(i, 2); break; } } // moving in: its old spot freed
      if (best) take(e, best[0], best[1]); else if (!U) e.k6s = [id, b, B6K.rings]; // none nearer in: an outer unit keeps its spot; every ring full: it queues (melee6k)
    }
  }
}
// Facing, after a unit's tick (f0, u0: its facing and position before it): turn only for real movement, or to a target
function face6k(g, u, f0, u0) {
  const f = f0 || 1; let w = Math.min(0, (u.fa6 || 0) + (u.u - u0) * f); // own movement along its old facing, kept only while it goes against it
  if (u.face === f0 || !u.face) { if (w || u.fa6) u.fa6 = w; return; }
  const T = u.tgt ? ctlEnt(g, u.tgt) : null;
  let ok;
  if (T && T.hp > 0) ok = (T.u - u.u) * u.face > (T.kind === 'b' ? 0 : B6K.faceT);
  else if (u.moving) ok = w <= -B6K.faceD;
  else ok = true; // at rest: facing the enemy again, or an ability that turned it
  if (ok) u.fa6 = 0; else { u.face = f0; u.fa6 = w; }
}
