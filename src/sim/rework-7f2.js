/* ---------- Batch 7f2 (v3.16, docs/MAPS.md "7f2"): open-map AI, the traffic fix, the free-aim Purification Beam, the Citadel Gun ----------
   v3.19 (batch 8a): permanent. The switch, its old code paths and its Test Range toggle are gone; "Off" below is history.
   One switch, REWORK.b7f2 (rwB7f2), stored per game in g.rw, on by default, with a Test Range switch ("Batch 7f2 open-map AI").
   Off: v3.14 exactly (FP_V314; v3.15 changed no SIM). On:
   1. The Citadel's Gun Emplacement reaches B7F2.gun (160, was N7.gun.range 200): the courtyard, not the ground outside the gates
      (gunR7: gun7, the AI's Citadel reads, the node card and its ring).
   2. Traffic (open maps; q7f2 from moveNav, NAV.q7): in a choke (a cell whose corridor is at most B7F2.q.w wide across, ck7f2) a
      ground unit waits behind a friend walking the same way just ahead of it (a column) instead of pushing; a unit that has not
      moved B7F2.q.slip in B7F2.q.blk s with friends around it stops if it is near its goal (yields: it is there), else gets a fresh
      path and steps aside for B7F2.q.side s (u.y7).
   3. The positional AI (open maps; ai7f2 from aiUpdate, the unit's goal u.p7 read in updateUnit): positions per map (POS7F2: ramps,
      chokes, the centre), a mode per side (side.p7: hold, contest, engage, defend, attack, back) chosen from what its fog shows,
      routes (two per map, a flank when the direct one is held), a raiding group (side.r7) at a weak enemy node while the main army
      holds; personalities and difficulty (B7F2.ai). 7f1's goal hold (goal7f) is off with b7f2 on: the AI's goals no longer flip.
   4. The Purification Beam on every map: any spot the side can see now (else "Can't target fog"); the strip starts at the spot and
      sweeps B7F2-free ABIL.beam.len along a direction (the player's drag, else toward the enemy HQ); damage, size, warning, sweep and
      cooldown unchanged (beamDir7f2, beamStep7f2); the AI aims only at spots it can see (aiBeam7f2). */
const B7F2 = {
  gun: 160, // The Citadel's Gun Emplacement range (N7.gun.range, 200, everywhere else): gun at (1150,-55), the gates' outer faces 170+ away
  q: { w: 180, scan: 12, gap: 5, al: 0.55, same: 0.3, slip: 6, blk: 2, near: 60, side: 1.2, step: 34 }, // traffic: choke width (px), scan (cells), a friend ahead within bodies + gap, its alignment and heading; blocked: under slip px in blk s; near the goal: stop; else a side step of step px for side s
  ai: {
    think: { Hard: 1, Normal: 2.5, Easy: 5 },        // s between decisions
    err: { Hard: 0, Normal: 0.15, Easy: 0.35 },      // a decision's chance of a mistake (no retreat check, no route check, no regroup)
    back: { Hard: 1.35, Normal: 1.7, Easy: 2.3 },    // pull back when the enemy near the army is this many times stronger
    engage: { Hard: 1.3, Normal: 1.45, Easy: 1.6 },  // go at the enemy army in the field when this many times stronger
    gather: { Hard: 0.75, Normal: 0.6, Easy: 0 },    // regroup before a big attack: this share of the army (by value) at the staging point
    gatherMax: 25, gatherR: 240,                      // at most 25 s of waiting; within 240 of the staging point
    regroup: 18,                                      // s it holds after pulling back
    near: 380, homeR: 760, gateR: 320, fieldR: 900, homeV: 120, // the army's fight radius; enemies this near its HQ or gate (worth at least homeV: not a lone scout) are a threat at home; the field it fights in
    hold: 1.25,                                       // its army standing on a held position counts this much more (a choke, a ramp)
    flank: 0.5,                                       // the direct route's entry held by at least this share of its power (and more than the other's): the other route
    raid: { every: { Hard: 55, Normal: 90, Easy: 160 }, min: 250, max: 650, share: 0.25, n: 6, weak: 0.5, far: 600, dur: 60 },
    wp: 150,                                          // a route's waypoint is reached when the army's middle is within 150
  },
};
// The Citadel's Gun range (b7f2: the courtyard only)
const gunR7 = g => MAP.id === 'citadel' ? B7F2.gun : N7.gun.range;

/* ---- 2. Traffic: chokes, columns, yielding (open maps) ----
   ck7f2: the corridor width at each NAV cell (px): the shortest of four lines (across, down, both diagonals) between closed cells on
   both sides within B7F2.q.scan cells (none: open). Built once per grid (NAV.b), never saved. */
const CK7 = { b: null, w: null };
function ck7f2Build() {
  const nx = NAV.nx, ny = NAV.ny, B = NAV.b, C = NAV.cell, M = B7F2.q.scan, W = new Uint16Array(nx * ny);
  const D = [[1, 0, 1], [0, 1, 1], [1, 1, 1.414], [1, -1, 1.414]];
  const hit = (i, j, di, dj) => { for (let t = 1; t <= M; t++) { const x = i + di * t, y = j + dj * t; if (x < 0 || y < 0 || x >= nx || y >= ny) return 0; if (B[y * nx + x]) return t; } return 0; };
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const k = j * nx + i; if (B[k]) continue;
    let w = 65535;
    for (const [di, dj, f] of D) { const a = hit(i, j, di, dj), b = a && hit(i, j, -di, -dj); if (a && b) w = Math.min(w, Math.round((a + b - 1) * C * f)); }
    W[k] = w;
  }
  CK7.b = B; CK7.w = W;
}
function ck7f2(u, v) { // the corridor width at (u, v): small in a choke or ramp
  if (!NAV.on || !NAV.b) return 65535;
  if (CK7.b !== NAV.b) ck7f2Build();
  const [i, j] = navCell(u, v); if (i < 0 || j < 0 || i >= NAV.nx || j >= NAV.ny) return 65535;
  return CK7.w[j * NAV.nx + i] || 65535;
}
const bodyR7 = e => BODY6H_R[bodyClass6h(e.type)] || 10;
// A friend just ahead of u (along mx, mv) walking the same way, or waiting in the same column: from the last body pass's grid
function ahead7f2(u, mx, mv, files) { // files (v3.17, b7g): the corridor fits files abreast: only a friend in u's own file counts
  const C = BODY6.cell, gx = Math.floor(u.u / C), gy = Math.floor(u.v * DY / C), r0 = bodyR7(u), Q = B7F2.q, now = NAV.now;
  for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
    const cell = B6GRID.get((gx + dx) * 400003 + gy + dy); if (!cell) continue;
    for (const it of cell) {
      const e = it.e; if (e === u || it.air || e.side !== u.side || e.hp <= 0) continue;
      const gu = e.u - u.u, gv = (e.v - u.v) * DY, dd = Math.hypot(gu, gv);
      if (dd < 1e-6 || dd > r0 + it.r + Q.gap) continue;
      if ((gu * mx + gv * mv * DY) / dd < Q.al) continue; // not ahead
      if (files && !inFile7g(u, e, mx, mv)) continue; // v3.17 (b7g): another file across the ramp
      if (e.m7 && e.m7[0] * mx + e.m7[1] * mv > Q.same && ((e.w7 !== undefined && now - e.w7 < 0.05) || !e.moving)) return e; // v3.17 (b7g): follow a friend walking ahead (bodies keep the spacing); wait behind one waiting or stopped (fighting) // the same way: moving, or waiting its own turn (never a unit coming the other way: no stand-offs)
    }
  }
  return null;
}
// Friends touching u (any heading): for the blocked rule
function crowd7f2(u) {
  const C = BODY6.cell, gx = Math.floor(u.u / C), gy = Math.floor(u.v * DY / C), r0 = bodyR7(u); let n = 0;
  for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
    const cell = B6GRID.get((gx + dx) * 400003 + gy + dy); if (!cell) continue;
    for (const it of cell) { const e = it.e; if (e !== u && !it.air && e.side === u.side && e.hp > 0 && Math.hypot(e.u - u.u, (e.v - u.v) * DY) <= r0 + it.r + B7F2.q.gap + 2) n++; }
  }
  return n;
}
/* q7f2: before a ground unit's step in moveNav (open map, b7f2 on). Returns null (step to the waypoint), [u, v] (step there
   instead: a side step), 'wait' (hold this tick, still on the move) or 'stop' (it is there: yield, settle). Counters in NAV.st7f2. */
NAV.st7f2 = { wait: 0, side: 0, stop: 0, repath: 0 };
function q7f2(u, wu, wv, tu, tv) {
  const Q = B7F2.q, now = NAV.now, du = wu - u.u, dv = wv - u.v, dd = Math.hypot(du, dv);
  if (dd < 1e-6) return null;
  { const k = keep7g(u, tu, tv); if (k) return k; } // v3.17 (b7g): joining a fight, or standing aside beside the opening (src/sim/rework-7g.js)
  if (u.s7 && Math.hypot(tu - u.u, tv - u.v) > 30 && now - (u.s7[3] || 0) > 3) { u.s7 = undefined; u.b7 = undefined; } // v3.17 (b7g): every 3 s a unit that yielded short of its spot tries the rest of the way (blocked 2 s, it yields again)
  if (u.s7) { if (Math.abs(u.s7[0] - tu) + Math.abs(u.s7[1] - tv) < 20 && Math.hypot(tu - u.u, tv - u.v) <= u.s7[2]) return 'stop'; u.s7 = undefined; } // it yielded at this goal: it stays (until pushed well away, or a new goal)
  const mx = du / dd, mv = dv / dd; u.m7 = [Math.round(mx * 100) / 100, Math.round(mv * 100) / 100];
  if (u.y7) { if (now < u.y7[2] && Math.hypot(u.y7[0] - u.u, u.y7[1] - u.v) > 4) return [u.y7[0], u.y7[1]]; u.y7 = undefined; }
  let b = u.b7;
  if (!b || Math.hypot(u.u - b[0], u.v - b[1]) > Q.slip) b = u.b7 = [u.u, u.v, now];
  if (now - b[2] > Q.blk && crowd7f2(u)) { // blocked by friends for 2 s
    u.b7 = [u.u, u.v, now];
    const dg = Math.hypot(tu - u.u, tv - u.v);
    if (dg <= Q.near + 10 * Math.sqrt(crowd7f2(u))) { NAV.st7f2.stop++; u.w7 = undefined; u.s7 = [tu, tv, dg + 30, now]; return 'stop'; }
    u.nav = undefined; NAV.st7f2.repath++;
    let best = null, bn = 1e9;
    for (const sg of [1, -1]) { const x = clamp(u.u - mv * Q.step * sg, 0, L), y = u.v + mx * Q.step * sg; if (navShut(x, y) || !navClear(u.u, u.v, x, y)) continue; const n = ck7f2(x, y) < Q.w ? 1 : 0; if (n < bn) { bn = n; best = [x, y]; } }
    if (best) { u.y7 = [best[0], best[1], now + Q.side]; NAV.st7f2.side++; return best; }
    return null;
  }
  const fw = lane7g(u, wu, wv, tu, tv, mx, mv); // v3.17 (b7g): files across a wide corridor (src/sim/rework-7g.js)
  if (ck7f2(u.u, u.v) <= Q.w || ck7f2(u.u + mx * 24, u.v + mv * 24) <= Q.w) { // in a choke or about to enter one: a column
    const e = ahead7f2(u, mx, mv, fw[2] > 1);
    if (e) { const c = crowd7g(u, e, tu, tv, mx, mv); if (c) return c; u.w7 = now; NAV.st7f2.wait++; return 'wait'; } // v3.17 (b7g): behind a friend fighting 4 s: join the fight or stand aside
    u.f7 = undefined; u.wf7 = 0;
  }
  return fw[2] > 1 ? [fw[0], fw[1]] : null;
}

/* ---- 3. The positional AI (open maps) ----
   Positions in the west side's frame (the east side's: turned 180° about the map's centre, MAP.symmetry 'rot180'):
   ramp the foot of its base's ramp; gate the middle of its home field, between both of the field's entries; nck and pass the home
   side of those entries (the choke between the ridge and the crater, the pass between the plateau and the crater); north and south
   the fields beyond them; cN, cS the crater's openings; cache the crater's middle; top the plateau inside the ramp (high ground).
   Routes to the enemy base: n (the north choke, the north field, the enemy's pass, its gate) and s (the pass, the south field, the
   enemy's choke, its gate), each then the enemy ramp and the base. */
const POS7F2 = {
  dustbasin: {
    ramp: [400, -10], top: [380, 170], gate: [600, -100], nck: [745, -255], pass: [625, 15], north: [1000, -385], south: [880, 385],
    cN: [950, -265], cS: [950, 265], cache: [950, 0],
    routes: { n: [['m', 'nck'], ['m', 'north'], ['e', 'pass'], ['e', 'gate'], ['e', 'ramp']], s: [['m', 'pass'], ['m', 'south'], ['e', 'nck'], ['e', 'gate'], ['e', 'ramp']] },
    entry: { n: 'pass', s: 'nck' }, // the enemy's position each route enters its home field by
  },
};
const west7f2 = s => hqU(s) < MAP.size.w / 2;
function pos7f2(s, k) { const p = POS7F2[MAP.id][k]; return west7f2(s) ? [p[0], p[1]] : [MAP.size.w - p[0], -p[1]]; }
const ai7f2On = () => MAP.open && !!POS7F2[MAP.id];
const cen7 = list => { let u = 0, v = 0, w = 0; for (const e of list) { const k = e.w === undefined ? 1 : e.w; u += e.u * k; v += e.v * k; w += k; } return w ? [u / w, v / w] : null; };
const near7 = (list, p, r) => list.filter(e => Math.hypot(e.u - p[0], e.v - p[1]) <= r);
// A route's length from a point through its waypoints (path lengths, kept per map: the cliffs never change)
const RL7 = { map: null, m: new Map() };
function len7f2(a, b) {
  if (RL7.map !== MAP) { RL7.map = MAP; RL7.m.clear(); }
  const k = Math.round(a[0] / 40) + ',' + Math.round(a[1] / 40) + ':' + Math.round(b[0] / 40) + ',' + Math.round(b[1] / 40); let d = RL7.m.get(k);
  if (d === undefined) { const p = navPath(a[0], a[1], b[0], b[1]); d = 0; let q0 = a; for (const q of p || [b]) { d += Math.hypot(q[0] - q0[0], q[1] - q0[1]); q0 = q; } RL7.m.set(k, d); }
  return d;
}
const wp7f2 = (s, w) => w[0] === 'm' ? pos7f2(s, w[1]) : pos7f2(1 - s, w[1]);
function route7f2(s, r) { return POS7F2[MAP.id].routes[r].map(w => wp7f2(s, w)); }
function routeLen7f2(s, r, from) { const W = route7f2(s, r); let d = 0, a = from; for (const p of W) { d += len7f2(a, p); a = p; } return d; }
// The side's memory of node owners (only what it has seen: a node's owner is known while its spot is in view)
function nodeMem7f2(g, s) {
  const side = g.sides[s], M = side.nm7 || (side.nm7 = {}), f = g.fog[s];
  for (const n of g.nodes) { if (f.vis[cellOf(n.u, n.v)]) M[n.id] = n.owner == null ? -1 : n.owner; }
  return M;
}
// Known enemy guns (fog ghosts) whose reach covers p, within r more (aiGunsNear in two dimensions)
function guns7f2(g, s, p, r) {
  const out = [];
  for (const gh of Object.values(g.fog[s].ghosts)) {
    if (gh.side === s) continue;
    const bd = BD(gh.fac, gh.type), gun = bd && bd.gun && bd.gun[gh.tier || 1];
    if (!gun || Math.hypot(gh.u - p[0], (gh.v || 0) - p[1]) > gun.range + r) continue;
    out.push({ dps: gun.dmg / gun.cd * (gun.split || 1) * powMul(g), hp: bd.hp * hpMul(bd, gh.tier || 1) + (bd.shp || 0) });
  }
  return out;
}
// Per-side telemetry (the self-play report): flanks, raids, pull-backs, attacks, decisions by mode
const x7f2 = side => side.f7 || (side.f7 = { fl: 0, rd: 0, bk: 0, at: 0, df: 0, en: 0, ct: 0 });
function ai7f2(g, s, D, P, mine, theirs, myV, thV) {
  const side = g.sides[s], A = B7F2.ai, L0 = D.label in A.think ? D.label : 'Normal', X = x7f2(side);
  if (g.t < (side.t7 || 0)) return;
  side.t7 = g.t + A.think[L0];
  const err = A.err[L0] > 0 && simRnd() < A.err[L0];
  const kind = (P && P.kind) || 'economist', opp = 1 - s;
  const sp = side.p7 || (side.p7 = { m: 'hold', at: null, bk: 0, a: null });
  const nm = nodeMem7f2(g, s);
  // the army: every fighting unit not on another job (capture groups, scouts, the raid, tunnellers, support)
  const raid = side.r7, rIds = raid ? raid.ids : [];
  const army = [];
  for (const u of mine) {
    const d = UDEF[u.type];
    if (d.support || d.tunnel || u.temp || capBusy(side, u.id) || u.id === side.scoutId || u.c7e || u.cl7 !== undefined || rIds.includes(u.id)) { u.p7 = undefined; continue; }
    if (side.xg7 && side.xg7.ids.includes(u.id)) continue; // v3.17 (b7g): on its way to claim an expansion site (ai7g)
    army.push(u);
  }
  const fresh = theirs.filter(e => e.fresh && !(UDEF[e.type] || {}).support), myPow = aiPower(army), thPow = aiPower(fresh);
  const c0 = cen7(army.filter(u => !UDEF[u.type].air)) || cen7(army) || pos7f2(s, 'gate');
  const home = [hqU(s), MAP.bases[s].hq[1] || 0], gate = pos7f2(s, 'gate');
  const b8 = rwB8a(g), t8 = b8 && kind === 'turtle' ? turtle8a(g, s, side, sp, army, side.stance === 'attack' && (side.pushMode === 'all' || side.pushMode === 'siege') && !!sp.a) : null; // v3.19 (b8a): the Turtle's one committed attack (src/sim/rework-8a.js)
  if (b8 && g.x7h) ferSee8a(g, s);
  const K7 = t8 || siege7h(g, s, side, sp, army, fresh, myPow, err, myV, thV); // v3.18 (b7h): clearly ahead: committed to the enemy HQ (src/sim/rework-7h.js)
  // 1. the raid: kept, ended, or started
  if (raid) {
    const live = raid.ids.map(id => g.ents.find(e => e.id === id && e.hp > 0)).filter(Boolean), n = raid.x !== undefined ? exRaid7g(g, s, raid) : g.nodes.find(q => q.id === raid.n); // v3.17 (b7g): a strike at an enemy expansion (src/sim/rework-7g.js)
    if (!live.length || g.t > raid.end || armyValue(live) < raid.v0 * 0.5 || !n || n.owner === s) { side.r7 = null; for (const u of live) u.p7 = undefined; }
    else for (const u of live) u.p7 = spot7f2(u, [n.u, n.v], live.indexOf(u), 0);
  }
  // 2. the main army's mode
  const xh = g.ex7 ? exHomes7g(g, s) : null; // v3.17 (b7g): its expansions count as home (src/sim/rework-7g.js)
  const atk0 = side.stance === 'attack' && (side.pushMode === 'all' || side.pushMode === 'siege'); // v3.17 (b7g): attacking, a threat at an expansion doesn't call the army back (the base and its gate still do)
  const atHome = fresh.filter(e => Math.hypot(e.u - home[0], e.v - home[1]) < A.homeR || Math.hypot(e.u - gate[0], e.v - gate[1]) < A.gateR || (xh && !atk0 && xh.some(p => Math.hypot(e.u - p[0], e.v - p[1]) < 320)));
  const local = near7(fresh, c0, A.near), myLocal = near7(army, c0, A.near);
  const onPos = ['ramp', 'top', 'gate', 'nck', 'pass'].some(k => { const p = pos7f2(s, k); return Math.hypot(c0[0] - p[0], c0[1] - p[1]) < 90; });
  const wantAtk = side.stance === 'attack' && (side.pushMode === 'all' || side.pushMode === 'siege') && !(kind === 'turtle' && g.t < 540 && myV < thV * 2);
  let m = sp.m, goal = null, back = 0;
  const thL = aiPower(local), myL = aiPower(myLocal) * (onPos ? A.hold : 1);
  if (g.t < sp.bk && !K7) m = 'hold'; // regrouping after a pull-back
  else if (!err && local.length && thL > myL * (K7 ? Math.max(A.back[L0], B7H.sg.turn) : A.back[L0]) && myL > 0 && !(b8 && stay8a(g, s, K7, army, myPow, fresh, c0))) { // 2a. clearly outnumbered where it stands: pull back to a held position behind it (v3.18, b7h: committed, only when the fight there turned)
    m = 'back'; sp.bk = g.t + A.regroup; X.bk++; if (K7) { sp.k7 = null; sp.k7n = g.t + B7H.sg.again; x7h(side).off++; }
    if (side.stance === 'attack') { side.stance = 'retreat'; side.pushTo = null; side.pushMode = null; side.stanceAt = g.t; side.regroupT = g.t + A.regroup; }
    sp.a = null;
  } else if (atHome.length && armyValue(atHome) >= A.homeV) { // 2b. at home (more than a scout): fight it if it can, else up on the plateau under the HQ gun
    m = 'defend'; X.df += sp.m !== 'defend' ? 1 : 0;
  } else if (wantAtk || K7) m = 'attack';
  else {
    const ec = cen7(fresh.filter(e => !(UDEF[e.type] || {}).air)), dEc = ec ? Math.hypot(ec[0] - gate[0], ec[1] - gate[1]) : 1e9;
    const ct = { economist: 1.0, aggressor: 1.0, boomer: 1.3, trickster: 1.2, turtle: 2.0 }[kind] || 1.2;
    if (ec && dEc < A.fieldR && myPow >= thPow * A.engage[L0]) m = 'engage';            // 2c. stronger: at the enemy army in the field
    else if (ec && dEc < A.fieldR) m = 'choke';                                         // 2d. it comes: meet it at the entry it comes by
    else if ((side.stance === 'attack' && (side.pushMode === 'field' || side.pushMode === 'node')) || (g.t > (kind === 'turtle' ? 540 : 150) && myPow >= Math.max(1, thPow) * ct && myV >= 300)) m = 'contest'; // 2e. the centre (a Turtle: late only)
    else m = 'hold';
  }
  if (m !== 'attack') sp.a = null;
  if (m === 'back') { goal = Math.hypot(c0[0] - gate[0], c0[1] - gate[1]) > 200 ? gate : pos7f2(s, 'top'); back = 1; }
  else if (m === 'defend') { const ec = cen7(atHome); goal = aiPower(near7(army, ec, A.homeR)) * A.hold >= aiPower(atHome) * 0.8 ? ec : pos7f2(s, 'top'); }
  else if (m === 'engage') { goal = cen7(fresh.filter(e => !(UDEF[e.type] || {}).air)); X.en += sp.m !== 'engage' ? 1 : 0; }
  else if (m === 'choke') { const ec = cen7(fresh), a = pos7f2(s, 'nck'), b = pos7f2(s, 'pass'); goal = Math.hypot(ec[0] - a[0], ec[1] - a[1]) <= Math.hypot(ec[0] - b[0], ec[1] - b[1]) ? a : b; }
  else if (m === 'contest') { goal = pos7f2(s, 'cache'); X.ct += sp.m !== 'contest' ? 1 : 0; }
  else if (m === 'hold') { // Turtle: the ramp; Boomer, early: beside its own Relay when it holds it (the far nodes); else the gate
    const rl = g.nodes.find(n => n.t7 === 'relay' && Math.hypot(n.u - home[0], n.v - home[1]) < Math.hypot(n.u - hqU(opp), n.v - (MAP.bases[opp].hq[1] || 0)));
    goal = kind === 'turtle' ? pos7f2(s, 'ramp') : kind === 'boomer' && g.t < 420 && rl && nm[rl.id] === s ? pos7f2(s, 'south') : gate;
  }
  else if (m === 'attack') goal = K7 && sp.k7 ? siegeGoal7h(g, s, sp, K7, army, fresh, c0) : atk7f2(g, s, sp, army, c0, fresh, L0, err, kind, X); // v3.18 (b7h): the siege's route and goal
  if (m !== 'back' && m !== 'defend' && Array.isArray(goal)) goal = stage7g(g, s, sp, goal, c0, army.filter(u => !UDEF[u.type].air)); // v3.17 (b7g): a big army gathers outside a narrow opening first (src/sim/rework-7g.js)
  const led = b8 && m === 'attack' && sp.k7 && goal && sp.a && sp.a.i >= route7f2(s, sp.a.r).length && lead8a(g, s, sp.k7, army, c0); // v3.19 (b8a): its long guns first (src/sim/rework-8a.js)
  if (g.x7h) { const f = ai7h(g, s, sp, army, fresh, myPow, kind, err, m, goal); if (f) { m = f.m; goal = f.goal; } } // v3.18 (b7h): Feral packs: clear one, wait for the enemy to weaken it, or keep off it (src/sim/rework-7h.js)
  sp.m = m; sp.at = goal;
  if (led) { /* its spots are set */ } else if (b8 && m === 'clear' && sp.f7) clear8a(g, s, sp.f7, g.x7h.pk[sp.f7.i], army);
  else if (goal === 'end') { let i = 0; for (const u of army) u.p7 = spotEnd7f2(g, u, i++); }
  else if (goal) { if (NAV.on && navShut(goal[0], goal[1])) goal = navOpen(goal[0], goal[1]); let i = 0; for (const u of army) u.p7 = spot7f2(u, goal, i++, back); }
  // 3. a raid at a weakly held enemy node while the main army holds or contests
  if (!side.r7 && (m === 'hold' || m === 'contest' || m === 'choke') && m !== 'defend') raid7f2(g, s, side, army, fresh, nm, L0, kind, X);
}
// A unit's own spot around the army's goal (a sunflower spread; never in a cliff)
function spot7f2(u, p, i, back) {
  const r = Math.min(110, 15 * Math.sqrt(i)), a = i * 2.39996 + (NAV.h7 && !west7f2(u.side) ? Math.PI : 0); // v3.18 (b7h): the east side's spread turned 180°
  let x = clamp(p[0] + Math.cos(a) * r, 10, L - 10), y = clamp(p[1] + Math.sin(a) * r, -MAP.size.h / 2 + 20, MAP.size.h / 2 - 20);
  if (UDEF[u.type].air) return [x, y, back];
  if (NAV.on && navShut(x, y)) [x, y] = navOpen(x, y);
  return [x, y, back];
}
// The attack's end: the enemy HQ, or (shielded) the nearest building holding the shield that the side knows (6g's end6g)
function spotEnd7f2(g, u, i) {
  const e = end6g(g, u), hq = g.sides[1 - u.side].hq, v = e.v != null ? e.v : hq ? hq.v : (MAP.bases[1 - u.side].hq[1] || 0);
  return spot7f2(u, [e.v != null ? e.u : hqU(1 - u.side), v], i, 0);
}
/* The attack: a route (the shorter one from the army, unless its entry is held: the other, a flank), a regroup at its first waypoint
   (at least B7F2.ai.gather of the army there, or B7F2.ai.gatherMax s), then waypoint by waypoint, then the base. sp.a = { at: the
   Classic AI's stanceAt this attack belongs to, r, i, t0, go } */
function atk7f2(g, s, sp, army, c0, fresh, L0, err, kind, X) {
  const A = B7F2.ai, side = g.sides[s];
  if (!sp.a || sp.a.at !== side.stanceAt) {
    const ln = { n: routeLen7f2(s, 'n', c0), s: routeLen7f2(s, 's', c0) }, direct = ln.n <= ln.s ? 'n' : 's', other = direct === 'n' ? 's' : 'n';
    let r = direct;
    if (!err) {
      const held = k => { const p = pos7f2(1 - s, POS7F2[MAP.id].entry[k]); return aiPower(near7(fresh, p, 200), guns7f2(g, s, p, 60)); }; // the enemy's two entries are about 300 apart
      const hd = held(direct), ho = held(other), my = aiPower(army);
      if (hd > 0 && hd >= my * A.flank * 0.25 && ho < hd * 0.6) r = other; // its entry held (by a known fighting force) and the other less so
      else if ((kind === 'trickster' || kind === 'boomer') && simRnd() < 0.2 && ln[other] < ln[direct] * 1.4) r = other; // now and then by the other way anyway
    }
    sp.a = { at: side.stanceAt, r, i: 0, t0: g.t, go: A.gather[L0] > 0 && !err ? 0 : 1, fl: r !== direct ? 1 : 0 };
    X.at++; if (sp.a.fl) X.fl++;
  }
  const T = sp.a, W = route7f2(s, T.r);
  if (!T.go) { // regroup at the first waypoint before going in
    const v = armyValue(army), at = armyValue(near7(army, W[0], A.gatherR));
    if ((v > 0 && at >= v * A.gather[L0]) || g.t - T.t0 > A.gatherMax) T.go = 1; else return W[0];
  }
  while (T.i < W.length && Math.hypot(c0[0] - W[T.i][0], c0[1] - W[T.i][1]) < A.wp) T.i++;
  return T.i < W.length ? W[T.i] : 'end';
}
/* The raid: up to B7F2.ai.raid.n of its fastest ground units (worth min..max, at most share of the army) at an enemy node the side
   knows it holds, with little of the enemy near it (its known power there under weak × the raid's) and the enemy army it knows of far
   away; never Turtle; Easy and Normal less often. side.r7 = { ids, n, end, v0 } */
function raid7f2(g, s, side, army, fresh, nm, L0, kind, X) {
  const R = B7F2.ai.raid;
  if (kind === 'turtle' || g.t < 240 || g.t - (side.r7T || -1e9) < R.every[L0] * (kind === 'economist' ? 1.5 : 1)) return;
  side.r7T = g.t;
  const fast = army.filter(u => { const d = UDEF[u.type]; return !d.air && !d.siege && !d.minRange && d.speed >= 30; }).sort((a, b) => UDEF[b.type].speed - UDEF[a.type].speed || a.id - b.id);
  const cap = Math.min(R.max, armyValue(army) * R.share), grp = []; let v = 0;
  for (const u of fast) { const uv = armyValue([u]); if (v + uv > cap || grp.length >= R.n) continue; grp.push(u); v += uv; }
  if (v < R.min || grp.length < 2) return;
  const ec = cen7(fresh), pw = aiPower(grp);
  let best = null, bs = -1;
  for (const n of g.nodes) {
    if (nm[n.id] !== 1 - s || n.dm7 || n.dp7) continue;
    if (ec && Math.hypot(ec[0] - n.u, ec[1] - n.v) < R.far) continue;
    const def = aiPower(near7(fresh, [n.u, n.v], 320), guns7f2(g, s, [n.u, n.v], 0));
    if (def > pw * R.weak) continue;
    const sc = (N7[n.t7] ? N7[n.t7].cap : 1) / (1 + len7f2([grp[0].u, grp[0].v], [n.u, n.v]) / 900);
    if (sc > bs) { bs = sc; best = n; }
  }
  if (!best) return;
  side.r7 = { ids: grp.map(u => u.id), n: best.id, end: g.t + R.dur, v0: v }; X.rd++;
  grp.forEach((u, i) => { u.p7 = spot7f2(u, [best.u, best.v], i, 0); });
}

/* ---- 4. The Purification Beam: free aim ----
   abilityCheck (b7f2): a spot the side can see now, anywhere on the battlefield (no lane rule). useAbility stores a direction
   (du, dv): the one given (the player's drag), else from the spot toward the enemy HQ. beamStep7f2: the strip runs ABIL.beam.len
   from the spot along that direction, ABIL.beam.w either side; its head sweeps it over ABIL.beam.sweep s. */
function beamDir7f2(g, s, u, v, dir) {
  let du, dv;
  if (dir && Math.hypot(dir[0], dir[1]) > 1e-6) [du, dv] = dir;
  else { const o = g.sides[1 - s].hq; du = (o ? o.u : hqU(1 - s)) - u; dv = (o ? o.v : (MAP.bases[1 - s].hq[1] || 0)) - v; if (Math.hypot(du, dv) < 1e-6) { du = dirOf(s); dv = 0; } }
  const l = Math.hypot(du, dv); return [Math.round(du / l * 1e4) / 1e4, Math.round(dv / l * 1e4) / 1e4];
}
function beamStep7f2(g, a) {
  const A = ABIL.beam, x0 = a.at * A.len;
  a.at = Math.min(1, (g.t - a.t0 - A.delay) / A.sweep); const x1 = a.at * A.len;
  for (const e of g.ents) {
    if (e.side === a.side || e.hp <= 0 || (e.kind === 'u' && UDEF[e.type].air) || a.hit.includes(e.id)) continue;
    const half = e.kind === 'b' ? e.half : 0, ru = e.u - a.u, rv = e.v - a.v, x = ru * a.du + rv * a.dv, y = -ru * a.dv + rv * a.du;
    if (x + half < x0 - 6 || x - half > x1 || x - half > A.len || x + half < 0 || Math.abs(y) - half > A.w) continue;
    a.hit.push(e.id); const h0 = e.hp; damage(g, e, A.dmg, 'beam', a.side);
    logEffect(g, a.side, 'beam', h0 - Math.max(0, e.hp), e.hp <= 0 ? 1 : 0);
  }
  if (a.at >= 1) a.done = true;
}
// The side sees this spot now (its fog's cell; the abilities' rule)
const vis7f2 = (g, s, u, v) => !!g.fog[s].vis[cellOf(u, v)];
// Inside the strip from (u, v) along (du, dv), an entity of half size h: for the AI's scoring and the UI's confirm tap
const inBeam7f2 = (u, v, du, dv, x, y, h) => { const ru = x - u, rv = y - v, a = ru * du + rv * dv, b = -ru * dv + rv * du; return a + h >= 0 && a - h <= ABIL.beam.len && Math.abs(b) - h <= ABIL.beam.w; };
// The AI's aim (aiStrikeTarget's beam with b7f2): a start the side can see now, beside a target it knows, in one of a few directions
function aiBeam7f2(g, s, kind, lvl, seen, ctx) {
  const A = ABIL.beam, f = g.fog[s], front = g.front[s], home = hqU(s);
  const ground = seen.filter(e => e.kind === 'u' && !UDEF[e.type].air);
  const known = Object.values(f.ghosts).filter(gh => gh.side !== s && !(gh.type === 'hq' && f.lastHQ.shielded));
  const hit = hp => Math.min(1, A.dmg / hp);
  const anchors = ground.map(e => [e.u, e.v]).concat(known.map(gh => [gh.u, gh.v]));
  const nd = lvl === 2 ? 8 : 4, dirs = [];
  for (let k = 0; k < nd; k++) { const an = k * Math.PI * 2 / nd; dirs.push([Math.cos(an), Math.sin(an)]); }
  let best = null, bs = [Infinity, 340, 300][lvl];
  for (const p of anchors) for (const [du, dv] of dirs) for (const back of [0.15, 0.45]) {
    const u = p[0] - du * A.len * back, v = p[1] - dv * A.len * back;
    if (u < 0 || u > L || Math.abs(v) > (MAP_2D ? MAP.size.h / 2 : 220) || !f.vis[cellOf(u, v)]) continue; // only a spot it can see now
    let sc = 0, def = false;
    for (const e of ground) {
      if (!inBeam7f2(u, v, du, dv, e.u, e.v, 0)) continue;
      const ud = UDEF[e.type], slow = clamp(1.6 - ud.speed / 40, 0.4, 1.2) * (lvl === 2 && !e.moving ? 1.35 : 1);
      let w = 1;
      if (kind === 'aggressor' && Math.abs(e.u - hqU(1 - s)) < 560) { const close = front !== null && Math.abs(front - e.u) < 450 && ctx.myV >= 300; w = close ? 2.2 : 0.7; if (close) def = true; }
      if (kind === 'turtle') w = (ud.splash || e.type === 'titan') && Math.abs(e.u - home) < 750 ? 2 : Math.abs(e.u - home) < 600 ? 1.2 : 0.6;
      sc += (ud.cost.c + ud.cost.e * 1.5) * hit(e.hp) * slow * w;
    }
    for (const gh of known) {
      if (!inBeam7f2(u, v, du, dv, gh.u, gh.v, gh.half)) continue;
      const live = g.ents.find(e => e.id === gh.id && e.hp > 0 && visibleTo(g, s, e)), bd = BD(gh.fac, gh.type);
      let w = AB_BVAL[gh.type] || 150;
      if (kind === 'aggressor' && (gh.type === 'turret' || gh.type === 'hq')) { const close = front !== null && Math.abs(front - gh.u) < 450 && ctx.myV >= 300; w *= close ? 3 : 0.5; if (close) def = true; }
      if (kind === 'economist' && gh.type === 'refinery') w *= 2.5;
      if (kind === 'turtle') w *= 0.4;
      sc += w * hit(live ? live.hp : bd.hp * hpMul(bd, gh.tier || 1));
    }
    if (sc > bs) { bs = sc; best = { u, v, du: Math.round(du * 1e4) / 1e4, dv: Math.round(dv * 1e4) / 1e4, def, score: sc / [Infinity, 340, 300][lvl] }; }
  }
  return best;
}
