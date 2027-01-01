/* ---------- Fog of war ----------
   Each side sees full-depth strips of the lane around its own units, buildings and held field nodes.
   Depth counts for little in range (DV_W), so strips match how far things can actually shoot. */
let FOG_CELL, FOG_NX, FOG_Y0, FOG_NY, FOG_N, cellOf; // v2.63: a grid map has rows too (MAP_2D); v2.65: per map (MAP_HOOKS)
const mapFog = () => {
  FOG_CELL = MAP_2D ? MAP.fogCell || 20 : 10; FOG_NX = Math.ceil(L / FOG_CELL) + 1;
  FOG_Y0 = -MAP.size.h / 2; FOG_NY = MAP_2D ? Math.ceil(MAP.size.h / FOG_CELL) + 1 : 1; FOG_N = FOG_NX * FOG_NY;
  cellOf = MAP_2D ? (u, v = 0) => fogRow(v) * FOG_NX + fogCol(u) : u => clamp(Math.floor(u / FOG_CELL), 0, FOG_N - 1); // v: depth (grid maps only)
};
mapFog(); MAP_HOOKS.push(mapFog);
const SIGHT = { rifle: 170, heavy: 180, sniper: 220, tank: 210, artillery: 200, titan: 240, flame: 190, hydra: 260, aircraft: 260, interceptor: 280, leviathan: 220, medic: 220, drone: 420, skitterling: 170, mite: 150, bulwark: 190, razorwing: 250, leaper: 180, ravager: 190, spitter: 190, bilecaster: 230, bilelobber: 200, ruinmaw: 240, thornback: 190, dreadthorn: 220, needlewing: 220, cloudwing: 230, broodtyrant: 230, worldrender: 220, shardling: 170, bastion: 200, wraithwing: 250, riftstalker: 180, parallax: 190, lancer: 200, marksman: 230, riftmortar: 200, worldbreaker: 240, gravemantle: 200, eventide: 220, prismwing: 220, shardstorm: 240, voidcarrier: 230, sovereign: 220 };
const B_SIGHT = { hq: 520, turret: 340 }, B_SIGHT_DEF = 200, NODE_SIGHT = 220; // HQ 520 ≥ its T3 range (470)
const INTEL_TTL = 45, THREAT_MEMORY = 5, SPOT_GAP = 10;
const fogRow = v => { const r = Math.floor((v - FOG_Y0) / FOG_CELL); return r < 0 ? 0 : r >= FOG_NY ? FOG_NY - 1 : r; };
const fogCol = u => { const c = Math.floor(u / FOG_CELL); return c < 0 ? 0 : c >= FOG_NX ? FOG_NX - 1 : c; }; // v2.67: grid maps, inlined (the fog is most of a Two-Lane tick)
const sightOf = e => e.kind === 'u' ? SIGHT[e.type] : (B_SIGHT[e.type] || B_SIGHT_DEF);
const ghostOf = b => ({ id: b.id, type: b.type, fac: b.fac, side: b.side, slot: b.slot, tier: b.tier, path: b.path, u: b.u, v: b.v, half: b.half }); // path: the last-seen upgrade-tree path; fac: its faction (v2.17)
function newFog(g, s) {
  const ehq = g.sides[1 - s].hq, f = { vis: new Uint8Array(FOG_N), exp: new Uint8Array(FOG_N), seen: new Uint8Array(FOG_N), ghosts: {}, intel: {}, creep: {}, field: {}, // creep: the enemy's creep as last seen (v2.18); field: its power field (v2.26)
    lastHQ: { hp: ehq.hp, maxHp: ehq.maxHp, shielded: false, tier: 1 }, lastSpot: -99, seenUnits: 0 };
  // Start positions are known: the enemy HQ begins as a ghost on explored ground, but not what it looks like (v2.17: its
  // faction stays hidden until seen). seen: ground actually in view at some point; explored-only ground shows no pads.
  f.ghosts[ehq.id] = Object.assign(ghostOf(ehq), { fac: null });
  if (MAP_2D) { for (let r = fogRow(ehq.v - ehq.half - 40); r <= fogRow(ehq.v + ehq.half + 40); r++) for (let i = cellOf(ehq.u - ehq.half - 40, FOG_Y0 + r * FOG_CELL); i <= cellOf(ehq.u + ehq.half + 40, FOG_Y0 + r * FOG_CELL); i++) f.exp[i] = 1; }
  else for (let i = cellOf(ehq.u - ehq.half - 40); i <= cellOf(ehq.u + ehq.half + 40); i++) f.exp[i] = 1;
  return f;
}
function cellsLit(vis, u, half, v = 0, vh = half) { // v, vh: depth and its half-height, on a grid map (v2.63)
  if (!MAP_2D) { for (let i = cellOf(u - half); i <= cellOf(u + half); i++) if (vis[i]) return true; return false; }
  const r1 = fogRow(v + vh), c0 = fogCol(u - half), c1 = fogCol(u + half);
  for (let r = fogRow(v - vh); r <= r1; r++) { const b = r * FOG_NX; for (let i = b + c0; i <= b + c1; i++) if (vis[i]) return true; }
  return false;
}
// The vision rule, kept apart from weapon range: can side s see entity e right now?
function visibleTo(g, s, e) {
  if (e.side === s) return true;
  return cellsLit(g.fog[s].vis, e.u, e.kind === 'b' ? e.half : 0, e.v);
}
// v3.20 (batch 9a, step 3): the headless runner's way to work out the same view (FAST.on, a grid map, no heavy fog): each unit's,
// building's and node's circle is kept as a span per row, and only the cells that changed since the last tick are touched; a
// cell is in view while any circle covers it (N counts them). Exactly the cells reveal lights, tick by tick.
function visMove(K, f, o, u, r, v) {
  const nx = FOG_NX, N = K.N, vis = f.vis, exp = f.exp, sn = f.seen, r0 = fogRow(v - r), r1 = fogRow(v + r), A = o.a, B = o.b, lo = Math.min(r0, o.r0), hi = Math.max(r1, o.r1);
  for (let row = lo; row <= hi; row++) {
    let a = 1, b = 0; // this row's new span (none: a > b)
    if (row >= r0 && row <= r1) { const y = FOG_Y0 + row * FOG_CELL + FOG_CELL / 2, dy = y - v; if (!(dy > r || dy < -r)) { const dx = Math.sqrt(r * r - dy * dy); a = fogCol(u - dx); b = fogCol(u + dx); } }
    let a0 = 1, b0 = 0; if (row >= o.r0 && row <= o.r1) { a0 = A[row]; b0 = B[row]; }
    A[row] = a; B[row] = b; if (a === a0 && b === b0) continue;
    const w = row * nx;
    for (let i = a; i <= b; i++) if (i < a0 || i > b0) { if (N[w + i]++ === 0) { vis[w + i] = 1; exp[w + i] = 1; sn[w + i] = 1; } }
    for (let i = a0; i <= b0; i++) if (i < a || i > b) { if (--N[w + i] === 0) vis[w + i] = 0; }
  }
  o.r0 = r0; o.r1 = r1; o.u = u; o.v = v; o.r = r;
}
function visFast(g, s, f, b8, sm) {
  let K = f.k9; if (!K || K.nx !== FOG_NX || K.N.length !== FOG_N) { K = f.k9 = { nx: FOG_NX, N: new Uint16Array(FOG_N), m: new Map(), st: 0 }; f.vis.fill(0); }
  const st = ++K.st, m = K.m; let n9 = 0;
  const see = (id, u, r, v) => { let o = m.get(id); if (!o) m.set(id, o = { u: NaN, v: 0, r: 0, st: 0, r0: 1, r1: 0, a: new Int16Array(FOG_NY), b: new Int16Array(FOG_NY) }); n9++; o.st = st; if (o.u !== u || o.v !== v || o.r !== r) { if (o.r0 > o.r1) { o.r0 = fogRow(v); o.r1 = o.r0; o.a[o.r0] = 1; o.b[o.r0] = 0; } visMove(K, f, o, u, r, v); } };
  for (const e of g.ents) if (e.side === s && e.hp > 0) see(e.id, e.u, (b8 && e.kind === 'u' ? sight8a(g, e.type) : sightOf(e)) * sm * (e.gb9 > g.t ? see9d(g, e) : 1), e.v);
  for (const n of g.nodes) if (n.owner === s) see(-1 - n.id, n.u, n.sight ? tower8a(g, n) * (sm < 1 ? COND.heavyFog.tower : 1) : NODE_SIGHT * sm, n.v);
  if (n9 !== m.size) for (const [id, o] of m) if (o.st !== st) { // gone: its circle out of the count
    for (let row = o.r0; row <= o.r1; row++) { const w = row * FOG_NX; for (let i = o.a[row]; i <= o.b[row]; i++) if (--K.N[w + i] === 0) f.vis[w + i] = 0; }
    m.delete(id);
  }
}
function updateVision(g) {
  for (let s = 0; s < 2; s++) {
    const f = g.fog[s], vis = f.vis, exp = f.exp;
    if (g.range) { vis.fill(1); exp.fill(1); f.seen.fill(1); continue; } // v2.81: the Test Range has no fog (never set in a match)
    const sm = sightMul(g), b8 = rwB8a(g); // v2.72: heavy fog; v3.19 (b8a): every unit sees 1.5 × as far (sight8a), Watchtowers further still
    if (FAST.on && MAP_2D && !(sm < 1)) visFast(g, s, f, b8, sm); else {
    vis.fill(0);
    const reveal = MAP_2D ? (u, r, v) => { // v2.63: a circle of sight, a span per row
      for (let row = fogRow(v - r), r1 = fogRow(v + r); row <= r1; row++) { const y = FOG_Y0 + row * FOG_CELL + FOG_CELL / 2, dy = y - v; if (dy > r || dy < -r) continue; const dx = Math.sqrt(r * r - dy * dy), b = row * FOG_NX; for (let i = b + fogCol(u - dx), i1 = b + fogCol(u + dx); i <= i1; i++) vis[i] = 1; }
    } : (u, r) => { for (let i = cellOf(u - r), b = cellOf(u + r); i <= b; i++) vis[i] = 1; };
    for (const e of g.ents) if (e.side === s && e.hp > 0) reveal(e.u, (b8 && e.kind === 'u' ? sight8a(g, e.type) : sightOf(e)) * sm * (e.gb9 > g.t ? see9d(g, e) : 1), e.v);
    for (const n of g.nodes) if (n.owner === s) reveal(n.u, n.sight ? tower8a(g, n) * (sm < 1 ? COND.heavyFog.tower : 1) : NODE_SIGHT * sm, n.v); // v2.65: a watchtower sees further
    if (sm < 1) { // v2.72 (heavy fog): explored ground fades back to unexplored after COND.heavyFog.fade s out of sight
      const T = f.expT || (f.expT = new Float64Array(FOG_N).fill(g.t)), fade = COND.heavyFog.fade;
      for (let i = 0; i < FOG_N; i++) { if (vis[i]) { exp[i] = f.seen[i] = 1; T[i] = g.t; } else if (exp[i] && g.t - T[i] > fade) exp[i] = 0; }
    } else { // v3.20 (batch 9a, step 3): four cells at a time (cells hold 0 or 1), the same result
      const w = FOG_N >> 2, V4 = new Uint32Array(vis.buffer, vis.byteOffset, w), E4 = new Uint32Array(exp.buffer, exp.byteOffset, w), sn = f.seen, S4 = new Uint32Array(sn.buffer, sn.byteOffset, w);
      for (let i = 0; i < w; i++) { const x = V4[i]; if (x) { E4[i] |= x; S4[i] |= x; } }
      for (let i = w << 2; i < FOG_N; i++) if (vis[i]) exp[i] = sn[i] = 1;
    }
    }
    // Remember what is in view; forget remembered things whose spot is in view but empty
    const seenB = new Set(), seenU = new Set();
    for (const e of g.ents) {
      if (e.side === s || e.hp <= 0 || !visibleTo(g, s, e)) continue;
      if (e.kind === 'b') {
        seenB.add(e.id); f.ghosts[e.id] = ghostOf(e);
        if (e.type === 'hq') f.lastHQ = { hp: e.hp, maxHp: e.maxHp, shielded: !!e.shielded, tier: e.tier };
      } else { seenU.add(e.id); f.intel[e.id] = MAP_2D ? { type: e.type, u: e.u, v: e.v, t: g.t } : { type: e.type, u: e.u, t: g.t }; } // v: grid maps (v2.63)
    }
    for (const id in f.ghosts) { const gh = f.ghosts[id]; if (!seenB.has(gh.id) && cellsLit(vis, gh.u, gh.half, gh.v)) delete f.ghosts[id]; }
    // Enemy creep: remembered as last seen; any part of a patch in view updates it, a patch gone from a spot in view is forgotten
    const ec = g.creep[1 - s], live = new Set();
    for (const p of ec) { live.add(p.k); if (p.r > 0 && cellsLit(vis, p.u, p.r, p.v)) f.creep[p.k] = { u: p.u, v: p.v, r: p.r }; }
    for (const k in f.creep) { const m = f.creep[k]; if (!live.has(k) && cellsLit(vis, m.u, m.r, m.v)) delete f.creep[k]; }
    const ef = g.field[1 - s], liveF = new Set(); // the enemy's power field (v2.26): remembered the same way
    for (const p of ef) { liveF.add(p.k); if (p.r > 0 && cellsLit(vis, p.u, p.r, p.v)) f.field[p.k] = { u: p.u, v: p.v, r: p.r }; }
    for (const k in f.field) { const m = f.field[k]; if (!liveF.has(k) && cellsLit(vis, m.u, m.r, m.v)) delete f.field[k]; }
    for (const id in f.intel) { const m = f.intel[id]; if (g.t - m.t > INTEL_TTL || (!seenU.has(+id) && vis[cellOf(m.u, m.v)])) delete f.intel[id]; }
    if (!f.seenUnits && seenU.size && g.t - f.lastSpot >= SPOT_GAP) { f.lastSpot = g.t; ev(g, { type: 'spotted', side: s }); }
    f.seenUnits = seenU.size;
  }
}

function update(g, dt) {
  RNG.g = g; // v2.50
  updateFx(g, dt);
  if (g.over) return;
  nav8a(g); // v3.19 (b8a): Frontier's cliff tip
  refreshShields(g);
  updateVision(g);
  if (g.countdown > 0) { // GET READY: orders can be queued, but nothing progresses and the AI waits
    g.countdown = g.countdown - dt > 1e-9 ? g.countdown - dt : 0; // snap float residue so GO lands on time
    if (g.countdown === 0) ev(g, { type: 'go' });
    return;
  }
  const t0 = g.t;
  g.t += dt;
  side6Order(g); // v2.92 (batch 6b): the entity list in a fresh seeded random order each tick, so no side (and no spot in the list) acts or is picked first
  for (let s = 0; s < 2; s++) {
    const inc = income(g, s), side = g.sides[s];
    side.res.c += inc.c * dt; side.res.e += inc.e * dt; side.stats.earned = (side.stats.earned || 0) + inc.c * dt;
    if (g.log) { const E = g.log.tot[s].earn; E[0] += inc.c * dt; E[1] += inc.e * dt; }
    statsIncome(g, s, inc.c * dt, inc.e * dt); // v2.51
    side.buff = g.ents.some(b => b.side === s && b.type === 'techlab' && b.hp > 0 && pathMod(b, 'nanoweave')); // v2.15: Support T3 only
  }
  NAV.x7 = null; R7C.on = rock7c(g) && !g.noStorm; R7C.slow = B7D.rift.slow; /* v3.11 (b7d): two abreast at 75% */ if (g.x7b && !g.noStorm) update7b(g, dt); // v3.08 (b7b): the map's extinction event: stages, hazards, dormant nodes (src/sim/rework-7b.js)
  if (g.ex7) update7g(g); // v3.17 (b7g): expansion sites: owners, shut-down buildings (src/sim/rework-7g.js)
  if (g.x7e) update7e(g, dt); // v3.13 (b7e): The Citadel's walls, breaches and entries (src/sim/rework-7e.js)
  updateNodes(g, dt);
  updateBunkers(g); // v2.32: right after node ownership changes
  logTick(g, dt);
  statsTick(g); // v2.51
  if (g.m2) m2Step(g); // v3.36: mission 2's script (src/sim/mission2.js)
  const foes = [[], []]; // foes[s] = everything hostile to side s
  g.front = [null, null];
  for (const e of g.ents) {
    if (e.hp <= 0) continue;
    foes[1 - e.side].push(e);
    if (e.kind === 'u' && e.type !== 'interceptor' && !UDEF[e.type].support && !e.gone) { // v2.82: not a burrowed or exiled unit // escorts and support units don't set the front
      const f = g.front[e.side];
      if (f === null || (e.side === 0 ? e.u > f : e.u < f)) g.front[e.side] = e.u;
    }
  }
  updateGuards(g, foes, dt); // v2.71: the relic guards fire, and both sides may target them
  indexFoes(foes[0], dt); indexFoes(foes[1], dt); // v2.37: lane-sorted, so target searches look only near the searcher
  RDG.list = null; update2b(g); update3a(g); /* v2.84: remains */ update3b(g, dt); /* v2.85: barriers, knocks, Bulwark regen */ update4a(g); /* v2.86: marked targets */ update4b(g, dt); update5b(g); /* v2.88: swarm surge */ /* v2.87: pustules */ // v2.83: Titan cover, Worldbreaker cracks and ridges (RDG.list: this game's ridges, while its units move)
  update6i(g, dt); // v2.99 (batch 6i): flocks, Gnatclouds, snatched and dragged units, Skywyrms (src/sim/rework-6i.js)
  update6h(g, dt); // v2.98 (batch 6h): Warden auras, Bile Blooms, swallowed units, Queens' Mites (src/sim/rework-6h.js)
  const n = g.ents.length; NAV.now = g.t; NAV.g6 = true; NAV.q7 = !!MAP.open; NAV.g7 = NAV.q7 ? g : null; NAV.h7 = NAV.q7 && MAP.symmetry === 'rot180'; /* v3.18 (b7h): the mirror fix (src/sim/rework-7h.js) */ /* v3.17 (b7g): the crowd fix and files (src/sim/rework-7g.js) */ /* v3.16 (b7f2): columns, yielding and the positional AI's goals (src/sim/rework-7f2.js) */ // v2.97 (b6g): moveNav's guard below // v2.65: the clock the navigation paths age by
  for (let i = 0; i < n; i++) {
    const e = g.ents[i];
    if (e.hp <= 0) continue;
    if (e.kind === 'b') updateBuilding(g, e, foes[e.side], dt); else { const f0 = e.face, u0 = e.u, w7 = g.x7e ? bur7e(e) : null; /* v3.13 (b7e): a burrowed unit moves under The Citadel's walls (src/sim/rework-7e.js) */ updateUnit(g, e, foes[e.side], dt); face6k(g, e, f0, u0); /* v3.05 (b6k): the sprite turns only for real movement or a target */ if (w7) NAV.b = w7; if (NAV.on && e.hp > 0 && !UDEF[e.type].air && !e.leaping && !(g.x7e && e.bur) && navShut(e.u, e.v)) navEject(e); } // v2.65: never inside a wall
  }
  RDG.list = null;
  body6h(g, dt); // v2.98 (batch 6h): unit bodies and the loose swarm (src/sim/rework-6h.js)
  slots6k(g); // v3.05 (batch 6k): melee contact spots (src/sim/rework-6k.js)
  updateProjs(g, dt);
  if (g.mk) updateMarks(g); // v2.82: telegraphed shells' markers
  updateMedics(g, dt);
  bunkerHeal(g, dt);
  updateRepair(g, dt); // v2.71: repair depots
  updateBaseHeal(g, dt); // v2.73: a direct side's units at its base rally point (v2.76: one point, not a flag per lane)
  updateMeteors(g); // v2.72: a battlefield condition
  updateCreep(g, dt);
  if (g.n7) update7a(g, dt); // v3.07 (b7a): Springs, Gun Emplacements, drop pods, Relay tunnels (src/sim/rework-7a.js)
  updateField(g, dt);
  updateWarps(g);
  updateAuras(g);
  updateShields(g, dt);
  updateAcid(g, dt);
  if (g.rbq) rbLand(g); // v3.33: a destroyed rebel Tractor's riders
  updateTemps(g);
  updateSpawn(g);
  updateMounds(g); // v2.33
  updateRoots(g);
  updateAbilities(g, dt);
  if (Math.floor(g.t * 2) !== Math.floor(t0 * 2)) { updateOrders(g); if (MECH7C.on) updateRallyWait(g); }
  updateStorm(g, dt, t0);
  side6Ai(g, dt);
  if (g.ents.some(e => e.hp <= 0)) g.ents = g.ents.filter(e => e.hp > 0);
  resolveEnd(g);
}

function updateNodes(g, dt) {
  for (const n of g.nodes) {
    if (n.type === 'relic' && (!SPECIAL.on || !SPECIAL.relic || n.spent || relicGuarded(g, n))) { n.c = [0, 0]; n.prog = 0; continue; } // v2.71: guarded or spent: nothing to capture
    if (n.dp7) { n.c = [0, 0]; n.prog = 0; continue; } // v3.07 (b7a): a Supply Cache that paid out
    if (n.f7g !== undefined && fer7Up(g, n.f7g)) { n.c = [0, 0]; n.prog = 0; continue; } // v3.18 (b7h): Ferals guard it (src/sim/rework-7h.js)
    if (n.dm7) { n.c = [0, 0]; continue; } // v3.08 (b7b): under lava or deep water: dormant, its capture frozen
    let c0 = 0, c1 = 0;
    let w0 = 0, w1 = 0; // capture weight: a Drilled Marine counts 1.5
    if (n.air7) { const r = n.r || NODE_R; for (const e of g.ents) if (e.kind === 'u' && e.hp > 0 && e.side <= 1 && UDEF[e.type].air && !UDEF[e.type].noCap && !e.noCap && !e.gone && Math.hypot(e.u - n.u, e.v - n.v) <= r) { if (e.side === 0) { c0++; w0++; } else { c1++; w1++; } } } // v3.11 (b7d): a cliff island's node: aircraft only, one weight each
    else for (const e of g.ents) if (e.kind === 'u' && Math.abs(e.u - n.u) <= (n.r || NODE_R) && e.hp > 0 && !UDEF[e.type].air && (!UDEF[e.type].noCap || (g.m2 && e.type !== 'rbpost')) && !e.noCap && !e.gone && (!(MAP_2D || n.x7) || Math.hypot(e.u - n.u, e.v - n.v) <= (n.r || NODE_R))) { const w = g.m2 && e.side ? m2Weight(n, e) : /* v3.36: mission 2's rebels contest a field */ e.vet ? DRILL.capture : 1; if (e.side === 0) { c0++; w0 += w; } else { c1++; w1 += w; } }
    n.c = [c0, c1];
    if (c0 && !c1) n.prog = Math.min(100, n.prog + 8 * Math.sqrt(w0) * dt / (n.t7 ? cap7(n) : 1)); // v3.07 (b7a): a node type's capture time (N7[t].cap × T)
    else if (c1 && !c0) n.prog = Math.max(-100, n.prog - 8 * Math.sqrt(w1) * dt / (n.t7 ? cap7(n) : 1));
    let o = n.owner;
    if (n.prog >= 100) o = 0; else if (n.prog <= -100) o = 1;
    else if ((o === 0 && n.prog <= 0) || (o === 1 && n.prog >= 0)) o = null;
    if (o !== n.owner) {
      ev(g, { type: 'node', side: o === null ? n.owner : o, lost: o === null, ...(n.t7 ? { t7: n.t7, n: n.id } : {}) });
      if (g.log) { const sd = o === null ? n.owner : o; g.log.tot[sd][o === null ? 'nodeLost' : 'nodeCap']++; lg(g, sd, o === null ? 'L' : 'N', n.id); }
      n.owner = o;
      if (n.type === 'relic' && o !== null) relicTaken(g, n, o); // v2.71
      if (n.t7) took7(g, n, o); // v3.07 (b7a): counts, a Supply Cache's payout
      if (g.x7e && n.t7) took7e(g, n, o); // v3.13 (b7e): the Vault's and the Gun's counts
      if (n.air7 && o !== null && g.x7b && g.x7b.cc) { g.x7b.cc[o]++; g.x7b.ccK[o][n.t7] = (g.x7b.ccK[o][n.t7] || 0) + 1; } // v3.11 (b7d): a cliff island taken by aircraft (the reports)
    }
  }
}

/* ---------- Fortification Depot (v2.32): a bunker on every field node a Last Fist side holds ----------
   While the side has a finished, standing Depot, each node it holds has one bunker (placed at once when the node is taken
   or the Depot finishes). A node that changes owner loses its bunker; a bunker destroyed while its node is still held comes
   back after BUNKER.rebuild seconds (the timer lives on the Depot, dep.bk[node id]); no Depot, no bunkers. */
const depotOf = (g, s) => facOf(g.sides[s].faction) === 'lastfist' ? sigOf(g, s, 'sigB') : null;
function razeBunker(g, b) { kill(g, b, -1); }
function mkBunker(g, s, n, tier) {
  const b = mkBuilding(g, s, 'bunker', -1);
  b.u = n.u - dirOf(s) * BUNKER.side; b.v = -BUNKER.back + (n.x7 ? n.v : 0); b.node = n.id; if (rwB9c(g)) bunkerAt9c(b, s, n); // v3.07 (b7a): beside a Classic flank node; v3.25 (b9c): beside its own node on every map
  b.built = true; b.progress = 1; b.tier = tier; b.hp = b.maxHp;
  return b;
}
function updateBunkers(g) {
  for (let s = 0; s < 2; s++) {
    if (facOf(g.sides[s].faction) !== 'lastfist') continue;
    const dep = depotOf(g, s), mine = g.ents.filter(e => e.type === 'bunker' && e.side === s && e.hp > 0);
    if (!dep) { for (const b of mine) razeBunker(g, b); continue; }
    const bk = dep.bk || (dep.bk = {});
    for (const n of g.nodes) {
      if (n.type) continue; // v2.65: bunkers stand on income nodes only (not watchtowers or forward pads)
      const b = mine.find(x => x.node === n.id);
      if (n.owner !== s) { if (b) razeBunker(g, b); delete bk[n.id]; continue; }
      if (b) { b.tier = dep.tier; continue; } // upgrades apply at once
      if (bk[n.id] === undefined || g.t >= bk[n.id]) { mkBunker(g, s, n, dep.tier); delete bk[n.id]; }
    }
  }
}
// T2+: each bunker heals friendly Barracks units within its gun's range; a unit takes one bunker heal, minus any faster heal
// it already gets this tick (a Medevac), like the other heals. Runs after updateMedics.
function bunkerHeal(g, dt) {
  for (const b of g.ents) {
    if (b.type !== 'bunker' || b.hp <= 0 || b.tier < 2) continue;
    const r = BDEF.bunker.gun[b.tier].range;
    for (const e of g.ents) {
      if (e.kind !== 'u' || e.side !== b.side || e.hp <= 0 || e.bkAt === g.t || UDEF[e.type].from !== 'barracks' || UDEF[e.type].fac || effDist(b, e) > r) continue;
      e.bkAt = g.t;
      const rate = BUNKER.heal - (e.medAt === g.t ? UDEF.medic.heal : 0);
      if (rate > 0 && e.hp < e.maxHp) { const h0 = e.hp; e.hp = Math.min(e.maxHp, e.hp + e.maxHp * rate * dt); if (g.log) g.log.tot[e.side].bkHeal = (g.log.tot[e.side].bkHeal || 0) + e.hp - h0; }
    }
  }
}

function tryRepair(g, s, b) {
  const d = bdOf(b), side = g.sides[s];
  if (g.over) return { ok: false, msg: 'The match is over' };
  if (g.countdown > 0) return WAIT_GO;
  if (!b.built) return { ok: false, msg: `${d.name} is still under construction` };
  if (d.noPad) return { ok: false, msg: `The ${d.name} can’t be repaired: a destroyed one is rebuilt for free` };
  const missing = b.maxHp - b.hp - (b.repair || 0);
  if (missing < 1) return { ok: false, msg: `${d.name} is already being fully repaired` };
  const cost = repairCost(b);
  if (side.res.c < cost) return { ok: false, msg: `Need ${Math.ceil(cost - side.res.c)} more credits` };
  side.res.c -= cost; b.repair = (b.repair || 0) + missing;
  logSpend(g, s, 'rep', cost, 0);
  return { ok: true, msg: `Repairing ${d.name}` };
}
const repairCost = b => Math.ceil(Math.max(0, b.maxHp - b.hp - (b.repair || 0)) * 0.3);

function updateBuilding(g, b, foes, dt) {
  const d = bdOf(b);
  b.anim += dt;
  if (b.hitT > 0) b.hitT -= dt;
  if (b.off7) return; // v3.17 (b7g): an expansion's building with its structure gone: shut down (no building, repair, upgrades, production or gun)
  if (!b.built) {
    const dp = dt / bTime9c(g, b.type, d.time);
    b.progress = Math.min(1, b.progress + dp);
    b.hp = Math.min(b.maxHp, b.hp + b.maxHp * 0.85 * dp);
    if (b.progress >= 1) { b.built = true; ev(g, { type: 'built', side: b.side, name: d.name }); if (g.log) { logAdd(g.log.tot[b.side].bBuilt, b.type); lg(g, b.side, 'F', b.type, b.id); } }
    return;
  }
  // Paid repair is fast; after a quiet spell every building also slowly patches itself up
  if (b.repair > 0) {
    const h = Math.min(b.repair, b.maxHp * 0.06 * (stormOn(g) ? EXT.repairMul : 1) * dt, b.maxHp - b.hp); // half rate in the storm
    b.hp += h; b.repair -= h;
    if (b.hp >= b.maxHp - 0.01) b.repair = 0;
    if (fxRnd() < dt * 6) { const w = P(b.u + fxRand(-b.half, b.half) * 0.6, b.v + fxRand(-b.half, b.half) * 0.6, b.h * fxRand(0.2, 0.9)); addPart(g, { x: w.x, y: w.y, vx: fxRand(-8, 8), vy: fxRand(-30, -10), life: 0.5, size: 1.6, color: '#7dffb0', grav: 0 }); }
  } else if (!b.maxShp && !stormOn(g) && g.t - (b.lastHit ?? -99) > REGEN_DELAY && b.hp < b.maxHp) b.hp = Math.min(b.maxHp, b.hp + b.maxHp * 0.01 * dt);
  if (b.upgrading) {
    const up = d.up[b.tier + 1];
    b.upProg = Math.min(1, b.upProg + dt / up.time);
    if (b.upProg >= 1) {
      const old = b.maxHp;
      b.tier++; b.maxHp = bHp9c(g, b.type, d.hp) * hpMul(d, b.tier); b.hp = Math.min(b.maxHp, b.hp + b.maxHp - old);
      if (b.maxShp) b.maxShp = bHp9c(g, b.type, d.shp) * hpMul(d, b.tier); // Axiarch shields grow with the tier and recharge
      if (b.upPath) { b.path = b.upPath; b.upPath = null; }
      b.upgrading = false; b.upProg = 0;
      ev(g, { type: 'upgraded', side: b.side, name: d.name, tier: b.tier });
      if (g.log) { g.log.tot[b.side].bUp++; lg(g, b.side, 'V', b.type, b.tier, b.id); }
    }
  }
  if (b.queue.length) {
    { const pd = g.sides[b.side].od > g.t && overdrive(g, b.side) ? dt * (1 + b6Yard(g, 'od')) : dt; b.prodT += g.n7 ? pd * forge7(g, b.side) : pd; } // Overdrive (v2.32): Last Fist only; v3.07 (b7a): a held Forge
    const ut = b.queue[0], pair = ut === 'rifle' && b.queue[1] === 'rifle' && pathMod(b, 'pairs'), br = (ut === 'skitterling'); // br (v2.88): a batch 5b brood
    if (b.prodT >= trainTime(g, ut) * (pair ? PAIR_TIME : 1)) {
      b.prodT = 0; b.queue.shift();
      const n = pair ? 2 : br ? broodHatch(g, b) : ut === 'razor6' ? B6I.razor.n : 1; // v2.99 (b6i): a Razorwing flock // Mass Deployment: two Marines at a time; a brood: what fits under the limit
      if (n === 2) b.queue.shift();
      for (let i = 0; i < n; i++) {
        const fr = fwdRally(g, b.side, b); // v2.68: a forward Barracks sends its units to its lane's Forward flag
        if (facOf(b.fac) === 'axiarchs') { if (b.slot >= EXP7 && g.ex7) exWarp7g(g, b.side, ut, b); else startWarp(g, b.side, ut, undefined, b); continue; } // v3.17 (b7g): an expansion's Gate warps in beside it // Axiarchs (v2.26): the unit warps in at the warp point instead (v2.97, b6g: a forward Gate's too, at a safe spot)
        if (g.n7 && !fr && !(b.slot >= EXP7 && g.ex7) && pod7(g, b, ut, ut === 'rifle' && pathMod(b, 'drill'))) continue; // v3.07 (b7a): Last Fist production drops by pod at a held Relay
        const nu = fr ? spawnUnit(g, b.side, ut, fr.u + rand(-12, 12), fr.v + rand(-20, 20)) : spawnUnit(g, b.side, ut, b.u + dirOf(b.side) * (b.half + 10), b.v + rand(-12, 12) + (br ? (i - 1.5) * 9 : ut === 'razor6' ? (i - 1) * 14 : i * 16));
        if (fr) { nu.lane = fr.lane; nu.fwdHome = { u: fr.u, n: fr.n }; nu.laneV = clamp(nu.v - fr.v, -LANE_V, LANE_V); }
        if (b.rm6) rally6h(g, b, nu); // v2.98 (b6h): its rally is on a surfaced Ruinmaw: the unit tunnels there
        if (g.sides[b.side].direct && !nu.tn) ctlTrained(g, nu, fr || (b.slot >= EXP7 && g.ex7 ? exFr7g(b, g) : null)); // v3.17 (b7g): a player's units from an expansion hold beside it // v2.73: to the base rally point (or beside a forward Barracks), each in its own space (v2.76), then Hold
        if (ut === 'rifle' && pathMod(b, 'drill')) { nu.vet = 1; nu.maxHp = nu.hp = rifle9c(g) * DRILL.hp; } // Drilled Marines
        if (g.log) { logAdd(g.log.tot[b.side].trained, ut); lgUnit(g, b.side, 'T', ut); }
      }
    }
  }
  if (b.type === 'refinery' && fxRnd() < dt * 2.2) {
    const w = P(b.u, b.v - 32 * BS, (50 + (b.tier >= 3 ? 10 : 0)) * BS);
    addPart(g, { x: w.x, y: w.y, vx: fxRand(-4, 4), vy: fxRand(-22, -12), life: fxRand(1.2, 2), size: fxRand(3, 5), smoke: true, light: true, grav: -4 });
  }
  if (b.hp < b.maxHp * 0.5 && fxRnd() < dt * 3) {
    const w = P(b.u + fxRand(-b.half, b.half), b.v + fxRand(-b.half, b.half), b.h * fxRand(0.3, 0.7));
    addPart(g, { x: w.x, y: w.y, vx: fxRand(-6, 6), vy: fxRand(-28, -14), life: fxRand(1, 1.8), size: fxRand(4, 7), smoke: true, grav: -6 });
  }
  let gun = gun9c(g, b, d.gun && d.gun[b.tier]); if (b.gb9 > g.t) gun = dim9d(gun); // v3.27 (b9d): blinded by a Gnatcloud
  if (gun && !g.sides[b.side].hush) { // hush (v2.81): a Test Range side told not to fight back (never set in a match)
    if (b.cd > 0) b.cd -= dt;
    const { best } = acquire(g, b, gun, foes);
    if (best) {
      b.aim = { u: best.u, v: best.v, z: aimZ(best) };
      if (b.cd <= 0) { fire(g, b, best, gun); if (gun.split) for (const e of extraTargets(g, b, gun, foes, best, gun.split - 1)) fire(g, b, e, gun); b.cd = gun.cd; }
    }
  }
}
// Split Lattice (v2.25): up to n more targets this gun could hit besides the first, nearest first (reused by later chain weapons)
function extraTargets(g, src, def, foes, first, n) {
  const out = [];
  for (const e of foes) {
    if (e === first || e.hp <= 0 || e.shielded || e.gone || !visibleTo(g, src.side, e)) continue;
    const air = e.kind === 'u' && !!UDEF[e.type].air && !(e.lnd >= 2); // v2.87: a landed Worldrender
    if (air ? !def.hitsAir : def.hitsGround === false) continue;
    if (!DMG[def.weapon][e.kind === 'b' ? 'building' : e.lnd >= 2 ? LAND.armor : UDEF[e.type].armor]) continue;
    const d = effDist(src, e); if (d <= def.range) out.push([d, e]);
  }
  return out.sort((a, b) => a[0] - b[0]).slice(0, n).map(x => x[1]);
}
// The Shardstorm's chain (v2.29): from the struck target to the nearest enemy within chain.r of it that the beam may hit (the
// Split Lattice target rules, extraTargets), up to chain.n jumps, each chain.fall weaker; never the same enemy twice, never a building
function chainBeam(g, src, first, def) {
  const C = def.chain, hit = [first], foes = g.ents.filter(e => e.side !== src.side && e.hp > 0 && e.kind === 'u'); // units only: the beam itself may hit a building (v2.31), its jumps never
  let cur = first, mul = 1;
  for (let i = 0; i < C.n; i++) {
    const next = extraTargets(g, { u: cur.u, v: cur.v, side: src.side }, { ...def, range: C.r }, foes.filter(e => !hit.includes(e)), cur, 1)[0];
    if (!next) break;
    mul *= C.fall; hit.push(next);
    const a = P(cur.u, cur.v, aimZ(cur)), b = P(next.u, next.v, aimZ(next));
    AREA6H.on++; try { damage(g, next, def.dmg * mul * (sideBuff(g, src.side) ? NANO.dmg : 1) * outMul(g, src), def.weapon, src.side, src); } finally { AREA6H.on--; } // v2.98: a chain jump is area damage
    g.fx.push({ k: 'beam', x: a.x, y: a.y, x2: b.x, y2: b.y, t: 0, life: 0.2, w: 1.6 * mul });
    cur = next;
  }
  return hit.slice(1);
}
// Axiarch shields (v2.25) recharge after SHIELD.delay seconds without damage; they never restore HP
function updateShields(g, dt) {
  for (const e of g.ents) {
    if (!e.maxShp || e.hp <= 0 || e.shp >= e.maxShp || !(e.kind === 'u' || e.built) || e.exT) continue; // v2.82: an exiled unit's shields wait
    if (e.surgeT > g.t) { e.shp = Math.min(e.maxShp, e.shp + e.maxShp * UDEF[e.type].surge.rate * dt); continue; } // P6 (v2.37): a Bastion's shield surge, even under fire
    if (e.ovT > g.t) { const s0 = e.shp; e.shp = Math.min(e.maxShp, e.shp + e.maxShp * ABIL.overcharge.regen * dt); logEffect(g, e.side, 'overcharge', 0, e.shp - s0); continue; } // Shield Overcharge (v2.28): fast regen even under fire; shields only, never HP
    if (g.t - e.shpT >= SHIELD.delay) e.shp = Math.min(e.maxShp, e.shp + e.maxShp * (onField(g, e.side, e.u, e.v) ? FIELD.regen : SHIELD.rate) * (g.ex7 ? anchor7g(g, e) : 1) * dt); // v3.17 (b7g): faster near a Power Anchor // faster inside the field (v2.26)
  }
}

// Lane-style range: sideways spread counts for less, so units can't slip past each other
function effDist(a, b) { return Math.max(0, Math.hypot(a.u - b.u, (a.v - b.v) * DV_W) - (b.kind === 'b' ? b.half : 0)); }

// Targeting index (v2.37, audit phase 3b). Each tick, both hostile lists are indexed: units sorted by lane position (u),
// buildings kept apart (few, and wide). A search looks only at units whose u could be within reach: |du| ≤ range + how far
// anything can move during the tick (IX_SPEED: above every unit's speed with creep and Frenzy, and every leap). effDist is
// never less than |du| (a unit has no half), so nothing in range is skipped; every cheap check is exact and ties go to the
// earlier entry in the list, as the plain scan did, so every match plays exactly as before. A list without an index (none
// today) is scanned in full.
// v2.69 (a): the target-score bonus an AI base attack gives a building: the HQ once its shield is down, then what holds the
// shield up (the base's buildings; with BREAK.prod, production buildings most)
const bbFocus = (e, g) => e.type === 'hq' ? BREAK.ai.hqFocus : e.type === 'bunker' || e.slot >= FWD_SLOT ? 0 : (BREAK.ai.focus + (e.built ? 40 : 0)); // v2.93 (b6hq): every finished building holds the shield, so each gets the extra focus the production buildings had
const IX_SPEED = 600;
function indexFoes(list, dt) {
  const ord = [], bs = [];
  for (let i = 0; i < list.length; i++) (list[i].kind === 'b' ? bs : ord).push(i);
  ord.sort((a, b) => list[a].u - list[b].u || a - b);
  const us = new Float64Array(ord.length);
  for (let i = 0; i < ord.length; i++) us[i] = list[ord[i]].u;
  list.ix = { ord, us, bs, slack: IX_SPEED * dt + 2 };
}
// One indexed search (scan): the best target within reach R (air: AR), and whether anything visible is inside minRange
function ixScan(g, src, def, foes, R, AR, minR) {
  const X = foes.ix, vis = g.fog[src.side].vis, side = src.side, su = src.u, sv = src.v, maxR = Math.max(R, AR);
  let best = null, bs = 1e9, bi = -1, close = false;
  const bbf = src.kind === 'u' && !!g.sides[side] && (g.sides[side].bbOn || bbf6g(g, src)); // v2.97 (b6g): the player's attacking units too // v2.69 (a): an AI base attack aims at what holds the shield up
  const trk = aaTrack(src, def); // v2.87 (batch 4a, Part 0): anti-air specialists and building guns track a hopping Wraithwing
  const check = idx => {
    const e = foes[idx];
    if (e.hp <= 0 || e.shielded || e.phT > g.t || e.gone || (e.wwT > g.t && !trk)) return; // v2.87: unless it tracks it; v2.86: a batch 4a Wraithwing just after a hop; v2.82: burrowed or exiled; a phased Wraithwing can't be targeted (P13, v2.37)
    const bh = e.kind === 'b' ? e.half : 0, du = Math.abs(e.u - su);
    if (du - bh > maxR) return; // effDist ≥ |du| − half
    const dv = (e.v - sv) * DV_W, lim = maxR + bh + 1;
    if (du * du + dv * dv > lim * lim) return; // safely beyond reach (the exact distance is taken below)
    if (e.side !== side) { if (MAP_2D) { if (!cellsLit(vis, e.u, bh, e.v)) return; } else { let lit = false; for (let c = cellOf(e.u - bh), c1 = cellOf(e.u + bh); c <= c1; c++) if (vis[c]) { lit = true; break; } if (!lit) return; } } // visibleTo
    const ud = e.kind === 'u' ? UDEF[e.type] : null, air = !!(ud && ud.air) && !(e.lnd >= 2); // v2.87: a landed batch 4b Worldrender is a ground target
    if (air ? !def.hitsAir && !gnLow6i(e, def) : def.hitsGround === false) return; // v2.99 (b6i): a low Gnatcloud
    const dist = effDist(src, e);
    if (dist > (air && AR ? AR : R)) return;
    if (dist < minR) { close = true; return; }
    const mult = DMG[def.weapon][ud ? (e.lnd >= 2 ? LAND.armor : e.type === 'gnatcloud' ? gnArm6i(def.weapon) : ud.armor) : 'building'];
    if (!mult) return;
    const sc = dist + (e.kind === 'b' ? 80 : 0) - (mult - 1) * 45 - (1 - e.hp / e.maxHp) * 25 - (air && def.preferAir ? 400 : 0) - (e.kind === 'b' && def.preferB ? 280 : 0) - (bbf && e.kind === 'b' ? bbFocus(e, g) : 0) - (src.n6f && e.kind === 'b' && bdOf(e).gun ? B6G4.focus : 0); // v2.97 (b6g): a Bloomhost node assault aims at the guns
    if (sc < bs || (sc === bs && idx < bi)) { bs = sc; best = e; bi = idx; }
  };
  for (const idx of X.bs) check(idx);
  const reach = maxR + X.slack, lo = su - reach, hi = su + reach, us = X.us;
  let a = 0, b = us.length; while (a < b) { const m = (a + b) >> 1; if (us[m] < lo) a = m + 1; else b = m; }
  for (let k = a; k < us.length && us[k] <= hi; k++) check(X.ord[k]);
  return { best, close };
}
// chase (melee, v2.37): when nothing is in weapon range, also the best target within chase range (prey), as the second
// search { ...def, range: chase } would find it
function acquire(g, src, def, foes, chase) {
  if (g.m2 && src.m2f !== undefined && m2Spare(g, src)) foes = foes.filter(e => e.u > M2.calm); // v3.40 (mission 2): a garrison nobody has touched leaves the base alone
  if (foes.ix) {
    const minR = def.minRange || 0, r = ixScan(g, src, def, foes, def.range, def.airRange || 0, minR);
    if (chase) r.prey = r.best || r.close ? null : ixScan(g, src, def, foes, chase, def.airRange || 0, minR).best;
    return r;
  }
  let best = null, bs = 1e9, close = false;
  const minR = def.minRange || 0;
  for (const e of foes) {
    if (e.hp <= 0 || e.shielded || e.phT > g.t || e.gone || (e.wwT > g.t && !aaTrack(src, def))) continue; // v2.87: anti-air specialists and building guns track it; v2.86: a Wraithwing just after a hop; don't waste shots on a shielded HQ (or a phased Wraithwing, v2.37)
    if (!visibleTo(g, src.side, e)) continue; // auto-target only what your side can see (spotters needed beyond sight)
    const air = e.kind === 'u' && !!UDEF[e.type].air && !(e.lnd >= 2); // v2.87: a landed Worldrender
    if (air ? !def.hitsAir && !gnLow6i(e, def) : def.hitsGround === false) continue; // v2.99 (b6i): ground splash and flame can hit a low Gnatcloud
    const dist = effDist(src, e);
    if (dist > (air && def.airRange ? def.airRange : def.range)) continue;
    if (dist < minR) { close = true; continue; }
    // prefer units over buildings, targets this weapon counters, and wounded targets
    const mult = DMG[def.weapon][e.kind === 'b' ? 'building' : e.lnd >= 2 ? LAND.armor : e.type === 'gnatcloud' ? gnArm6i(def.weapon) : UDEF[e.type].armor];
    if (!mult) continue; // this weapon can't hurt it (e.g. Turret gatling vs buildings)
    const sc = dist + (e.kind === 'b' ? 80 : 0) - (mult - 1) * 45 - (1 - e.hp / e.maxHp) * 25 - (air && def.preferAir ? 400 : 0) - (e.kind === 'b' && def.preferB ? 280 : 0) - (src.kind === 'u' && e.kind === 'b' && g.sides[src.side] && (g.sides[src.side].bbOn || bbf6g(g, src)) ? bbFocus(e, g) : 0) - (src.n6f && e.kind === 'b' && bdOf(e).gun ? B6G4.focus : 0); // v2.69 (a) // the Hydra goes for aircraft first, the Leviathan for buildings
    if (sc < bs) { bs = sc; best = e; }
  }
  return { best, close };
}

