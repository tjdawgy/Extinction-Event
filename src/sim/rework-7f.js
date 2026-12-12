/* ---------- Batch 7f1 (v3.14, docs/MAPS.md "7f"): the open-map foundation ----------
   One switch, REWORK.b7f (rwB7f), stored per game in g.rw, on by default, with a Test Range switch ("Batch 7f open map"). Off: v3.13
   exactly (FP_V313): Dust Basin is never listed and can't be played (newGame refuses it), and nothing below runs: every rule here
   asks MAP.open, which only Dust Basin has, and Dust Basin exists only with b7f on.
   On (Dust Basin, src/sim/maps-dustbasin.js; MAP.open):
   - Depth: an army's own depth (u.laneV, ±B7F.spread at spawn) is kept around the map's spine (openTv), the line from base to
     base through the centre, so the Classic AI's rally and attack moves (which walk along x) reach a corner base.
   - Paths (navOpen7f, moveNav): ground units path around cliffs on NAV's grid; paths are shared (a cache keyed by the start's
     B7F.share-cell block and the goal cell, kept B7F.keep s) and at most B7F.budget new A* searches run a tick (a unit over the
     budget keeps walking its old path, or slides straight, and asks again next tick). Counters in NAV.st7 (searches, cache hits,
     deferred, time).
   - Player orders: Attack takes a spot (command 'attack' with u, v: an attack-move, fighting what it meets, then holding there);
     Retreat walks to the base rally point along a path; Hold holds where they stand.
   - The AI (ai7f): the Classic AI along the spine, with node targets by path length (pathLen7f).
   - The meteor storm as a placeholder (EV7B.T.dustbasin: Warning 14:15, Stage 1 15:00, Stage 2 19:00, Stage 3 23:00, the Draw at
     30:00).
   Switched off on the open map (listed in docs/MAPS.md "7f" for 7f2): see OFF7F. */
REWORK.b7f = true; RW_KEYS.push('b7f');
const rwB7f = g => !!(g && g.rw && g.rw.b7f);
const B7F = {
  spread: 110,           // an open-map unit's own depth around the spine (u.laneV at spawn)
  share: 3, keep: 3, age: 4, // shared paths: the start's and the goal's 3 × 3 cell blocks; kept 3 s; a unit's path refreshed every 4 s (NAV.age elsewhere)
  budget: 12,            // new path searches a tick at most (the rest wait a tick, walking their old path)
  ping: 6,               // an off-screen attack on the player's units: a minimap ping, at most once per 6 s per spot (the UI)
  hold: 4, near: 120,    // an AI ground unit keeps its goal 4 s unless the new one is within 120 of it (goal7f)
};
EV7B.T.dustbasin = { kind: 'meteor', name: 'Meteor storm', warn: 855, s1: 900, s2: 1140, s3: 1380 }; // Warning 14:15, Stage 1 15:00, Stage 2 19:00, Stage 3 23:00 (provisional)
LAYOUT7A.dustbasin = { wr: 'ref', er: 'ref', c: 'cache', wf: 'forge', ef: 'forge', wt: 'tower', et: 'tower', ws: 'spring', es: 'spring', wy: 'relay', ey: 'relay' };
// What doesn't run on the open map in 7f1 (each is a lane rule; 7f2 reviews them): the reason shown in the docs and the report
const OFF7F = {
  lanePicker: 'Attack takes a spot instead of a lane',
  laneAi: 'the lane AI (aiLanes): the Classic AI plays along the spine instead',
  fwdPads: 'forward pads: the map has none',
};
// The spine's depth at x (the map's spine: a polyline whose x only grows), and a unit's depth there
const spineY7f = x => laneY({ path: MAP.spine }, x);
const openTv = (u, x) => clamp(spineY7f(x) + clamp(u.laneV, -B7F.spread, B7F.spread), -MAP.size.h / 2 + 30, MAP.size.h / 2 - 30);
/* ---- shared, budgeted paths (moveNav on an open map) ----
   A unit asking for a path from the same 3 × 3 cell block to the same 3 × 3 goal block within B7F.keep s gets the first one's path (its own
   goal point last), from the farthest of its first waypoints that unit can walk to in a straight line (none: its own search). At most B7F.budget searches run a tick: past that the
   answer is undefined (deferred) and the unit keeps its old path, or slides straight, until the next tick. The cache is never saved:
   a loaded game starts with an empty one (paths are the same cells either way; who gets which waypoint first can differ). */
const PC7F = { m: new Map(), t: -1, n: 0, map: null };
NAV.st7 = { a: 0, hit: 0, def: 0, ms: 0 }; // searches, cache hits, deferred, time in searches (ms; read only by the reports)
function navPath7f(u0, v0, u1, v1) {
  if (NAV.h7 && flip7h(u0, v0, u1, v1)) return rot7h(navPath7f, u0, v0, u1, v1); // v3.18 (b7h): the image's shared path, turned back (src/sim/rework-7h.js)
  if (NAV.hOn) return navPath(u0, v0, u1, v1); // planning around a hazard: the unit's own search
  if (PC7F.map !== MAP || NAV.now < PC7F.t) { PC7F.m.clear(); PC7F.map = MAP; }
  if (PC7F.t !== NAV.now) { PC7F.t = NAV.now; PC7F.n = 0; if (PC7F.m.size > 3000) for (const [k, c] of PC7F.m) if (NAV.now - c.t > B7F.keep) PC7F.m.delete(k); }
  const [si, sj] = navCell(u0, v0), [ti, tj] = navCell(u1, v1), S = B7F.share, key = (((sj / S) | 0) * 1000 + ((si / S) | 0)) * 1e6 + ((tj / S) | 0) * 1000 + ((ti / S) | 0), st = NAV.st7;
  const c = PC7F.m.get(key);
  if (c && NAV.now - c.t <= B7F.keep) {
    if (!c.p) { st.hit++; return null; }
    const n = c.p.length, last = n > 1 ? c.p[n - 2] : null;
    if (last && navClear(last[0], last[1], u1, v1)) for (let i = Math.min(n - 2, 6); i >= 0; i--) if (navClear(u0, v0, c.p[i][0], c.p[i][1])) { st.hit++; return c.p.slice(i, -1).concat([[u1, v1]]); } // from the farthest early waypoint it can walk to straight, if the last leg to its own goal is clear
  }
  if (PC7F.n >= B7F.budget) { st.def++; return undefined; }
  PC7F.n++; st.a++;
  const T0 = typeof performance !== 'undefined' ? performance.now() : 0, p = navPath(u0, v0, u1, v1);
  if (T0) st.ms += performance.now() - T0;
  PC7F.m.set(key, { t: NAV.now, p });
  return p && p.slice();
}
/* ---- the AI's node distances (ai7a): the walk from its HQ to a node along a path, not the straight line (the map's cliffs are
   fixed, so each is searched once a map and kept) ---- */
const PL7F = { map: null, m: new Map() };
function pathLen7f(s, n) {
  if (PL7F.map !== MAP) { PL7F.map = MAP; PL7F.m.clear(); }
  const k = s + ':' + n.id; let d = PL7F.m.get(k);
  if (d === undefined) {
    const [u0, v0] = [hqU(s), MAP.bases[s].hq[1] || 0], p = navPath(u0, v0, n.u, n.v);
    d = 0; let a = [u0, v0]; for (const q of p || [[n.u, n.v]]) { d += Math.hypot(q[0] - a[0], q[1] - a[1]); a = q; }
    PL7F.m.set(k, d);
  }
  return d;
}
/* ---- an AI's ground unit keeps its goal a moment (updateUnit, AI sides on an open map) ----
   The Classic AI's goals (the push point, the attack's end, the rally) can change every decision. On a lane they lie on one line,
   so a unit only walks back and forth; here two goals can lie on either side of a cliff (the crater), and the unit turned round
   at the wall every second without getting anywhere. A new goal more than B7F.near from the kept one waits until the kept one is
   B7F.hold s old; Retreat is never held (st 'retreat' skips this). u.g7 = [u, v, since], saved with the unit. */
function goal7f(g, u, tu, tv) {
  const G = u.g7;
  if (!G || Math.hypot(tu - G[0], tv - G[1]) <= B7F.near || g.t - G[2] >= B7F.hold) { u.g7 = [tu, tv, G && Math.hypot(tu - G[0], tv - G[1]) <= B7F.near ? G[2] : g.t]; return [tu, tv]; }
  return [G[0], G[1]];
}
