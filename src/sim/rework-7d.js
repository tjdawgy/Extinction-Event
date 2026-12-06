/* ---------- Batch 7d (v3.11, docs/MAPS.md "7d", docs/BALANCE_AUDIT.md section 24): Shattered Isles, the rising sea, fair meteors ----------
   One switch, REWORK.b7d (rwB7d), stored per game in g.rw, on by default, with a Test Range switch ("Batch 7d isles"). Off: v3.10
   exactly (FP_V310): Shattered Isles is never listed and can't be played (newGame refuses it), meteors and rockfalls are 7c's
   40 + 12%, Rift Canyon is its v1 map, and nothing below runs.
   On:
   - Meteors and rockfalls (impact7b, impact7c, slide7c through hurt7b and pct7d): each hit takes B7D.met.pct (35%) of the unit's max
     health off its health and the same share of its max shields off its shields, each from its own pool, nothing else counted
     (no armour, cover, brace or corrosion); a giant meteor B7D.met.big (70%) of each.
   - Rift Canyon v2 (RC7D below, chosen per game: rcVar7d): both Floor chokes 20 px wider (open y 20 to 125), and each burrow passage
     two navigation cells wide (two abreast) at B7D.rift.slow (75%) speed (R7C.slow); everything else is v1's.
   - The Rift Canyon AI's rubble rule (ai7c) prices the way around at one speed for every faction (B7D.ai.spd), so a swarm of fast
     units clears a pile exactly when a slow army would; the flank count (X.flR) counts units that crossed into the other lane.
   - Shattered Isles (src/sim/maps-isles.js): islands and bridges; the cliff islands only aircraft reach, their nodes captured by
     aircraft (n.air7 in updateNodes; enemy aircraft on the island pause it). Its layout LAYOUT7A.isles; Shuffle never puts a Relay
     or a Gun Emplacement on a cliff island (shuffle7a).
   - The rising sea (EV7B.T.isles, kind 'sea', 7b's framework: banners, countdown, Stage 3 HQ damage, the 30:00 Draw): every spot has
     a height (height7d: home and cliff islands never flood; a small island low at its edge, high in its middle; the bridges higher
     still, the south ones lower than the north). The sea level (level7d) rises one step at each stage, and a tide every
     B7D.sea.tide s adds one more step for its second half (low tide first), each change taking B7D.sea.ramp s. Water deeper than 0
     slows ground units 40% (Three-Lane's flood), deeper than B7D.sea.deep hurts them 8% of max health a second; a node under deep
     water is dormant until the water drops; aircraft are untouched. Stage 1 high tide: the small islands' low edges; Stage 2 high
     tide: the outer (second) small islands' nodes under deep water, uncovered at low tide; Stage 3 high tide: the south bridges deep
     (the south lane closed until low tide), the first islands' nodes too.
   - The AI (ai7d, from ai7b): aircraft take and hold the cliff islands by personality and contest the enemy's it can see; nodes about
     to flood dropped (doom7d), units pulled off ground about to go deep (out7d), the south lane left while it closes (shut7d). */
REWORK.b7d = true; RW_KEYS.push('b7d');
const rwB7d = g => !!(g && g.rw && g.rw.b7d);
const B7D = {
  met: { pct: 0.35, big: 0.70 },
  rift: { slow: 0.75 },
  sea: { tide: 90, half: 45, ramp: 10, deep: 0.5, ahead: 5, doom: 20 },
  ai: { spd: 35, air: { boomer: 1, economist: 2, turtle: 2 }, cut: 0.7, every: 3, hold: 40, flee: 1.6 },
};
EV7B.T.isles = { kind: 'sea', name: 'Rising sea', warn: 855, s1: 900, s2: 1140, s3: 1380 }; // Warning 14:15, Stage 1 15:00, Stage 2 19:00, Stage 3 23:00
LAYOUT7A.isles = { wr: 'ref', er: 'ref', c: 'cache', wf: 'forge', ef: 'forge', ws: 'spring', es: 'spring', wy: 'relay', ey: 'relay', wt: 'tower', et: 'tower', wk: 'ref', ek: 'ref' };
// One meteor or rockfall hit under b7d: frac of max health off health, frac of max shields off shields (damage()'s guards kept)
function pct7d(g, e, frac) {
  if (e.shielded || e.gone || e.phT > g.t || !(e.hp > 0)) return;
  const sh0 = e.shp || 0;
  if (e.maxShp && e.shp > 0) { e.shp = Math.max(0, e.shp - frac * e.maxShp); e.shpT = g.t; e.shpHit = g.t; if (e.rsH && e.shp <= 0) e.rsBrk = 1; }
  const hit = frac * e.maxHp;
  statsDamage(g, e, sh0 - (e.shp || 0) + Math.min(hit, Math.max(0, e.hp)), -1);
  e.hp -= hit; e.hitT = 0.12; e.lastHurt = g.t;
  if (e.hp <= 0) kill(g, e, -1, 'meteor7');
}
const met7d = (g, big) => big ? B7D.met.big : B7D.met.pct;
/* ---- Rift Canyon v2 (b7d): wider chokes, two-abreast passages ---- */
const RC7D = (() => {
  const m = JSON.parse(JSON.stringify(MAPS.riftcanyon)), W = m.size.w, mx = p => [W - p[0], p[1]];
  m.v = 2;
  const wallW = m.blockers.find(b => b.id === 'wallW').poly.map(([x, y]) => [x === 750 ? 730 : x, y]); // the passage two cells wide (open x 740 to 780)
  m.blockers.find(b => b.id === 'wallW').poly = wallW;
  m.blockers.find(b => b.id === 'wallE').poly = wallW.map(mx).reverse();
  const S = m.blockers.find(b => b.id === 'south'); S.poly = S.poly.map(([x, y]) => [x, y === 105 ? 125 : y]); // both chokes open to y 125
  m.canyon.pass = [{ x: 760, y0: -130, y1: 20, w: 40 }, { x: W - 760, y0: -130, y1: 20, w: 40 }];
  return m;
})();
const RC_VAR = { 1: MAPS.riftcanyon, 2: RC7D };
// The Rift Canyon a game plays: v2 with b7d on, v1 off (newGame; a save's map version, deserialize)
function rcVar7d(v) { const m = RC_VAR[v]; if (m) MAPS.riftcanyon = m; return !!m; }
/* ---- The rising sea ---- */
const sea7d = g => !!(g && g.x7b && g.x7b.m === 'sea');
// The sea level at event time t, in steps: 0 before Stage 1; one more step at each stage; the tide one more for the second half of
// each B7D.sea.tide s cycle from Stage 1 (low first); every change over B7D.sea.ramp s
function level7d(T, t) {
  if (!T || t < T.s1) return 0;
  const S = B7D.sea, r = S.ramp;
  let b = 0; for (const a of [T.s1, T.s2, T.s3]) b += clamp((t - a) / r, 0, 1);
  const c = t - T.s1, k = Math.floor(c / S.half), p = c - k * S.half;
  return b + (k % 2 ? Math.min(1, p / r) : k > 0 ? Math.max(0, 1 - p / r) : 0);
}
// The tide at event time t: hi (high now), and the seconds to the next high and the next low tide (null before the Warning)
function tide7d(T, t) {
  const S = B7D.sea;
  if (t < T.s1) return { hi: false, toHi: T.s1 + S.half - t, toLo: T.s1 - t, pre: true };
  const c = t - T.s1, k = Math.floor(c / S.half), nb = T.s1 + (k + 1) * S.half - t, hi = k % 2 === 1;
  return { hi, toHi: hi ? nb + S.half : nb, toLo: hi ? nb : nb + S.half, k };
}
// Every spot's height (steps): home and cliff islands never flood (99); a small island he at its edge to hc in its middle (falling
// with the square of the distance); a bridge (the causeway along each lane) its lane's height; the open sea -9
function height7d(u, v) {
  const I = MAP.isles; if (!I) return 99;
  for (const C of I.cliff) if (Math.hypot(u - C.c[0], v - C.c[1]) <= C.R) return 99;
  for (const H of I.home) { const a = (u - H.c[0]) / H.rx, b = (v - H.c[1]) / H.ry; if (a * a + b * b <= 1) return 99; }
  let h = -9;
  for (const S of I.small) { const d = Math.hypot(u - S.c[0], v - S.c[1]); if (d <= S.R) { const q = d / S.R; h = Math.max(h, S.he + (S.hc - S.he) * (1 - q * q)); } }
  if (u >= I.x0 - 40 && u <= I.x1 + 40) for (let k = 0; k < MAP.lanes.length; k++) if (Math.abs(v - laneY(MAP.lanes[k], u)) <= I.cw / 2) h = Math.max(h, I.h[k]);
  return h;
}
const wet7d = (Lv, h) => Lv - h > B7D.sea.deep ? 2 : Lv - h > 0 ? 1 : 0; // 0 dry, 1 shallow, 2 deep
const seaAt7d = (g, u, v, Lv = g.x7b.L) => Lv > 0 ? wet7d(Lv, height7d(u, v)) : 0;
// The heights of the navigation grid's cells, once per map (NAV.hg)
function navHg7d() {
  if (NAV.hgM === MAP && NAV.hg) return NAV.hg;
  const C = NAV.cell, hg = new Float32Array(NAV.nx * NAV.ny);
  for (let j = 0; j < NAV.ny; j++) for (let i = 0; i < NAV.nx; i++) hg[j * NAV.nx + i] = height7d((i + 0.5) * C, NAV.y0 + (j + 0.5) * C);
  NAV.hg = hg; NAV.hgM = MAP; return hg;
}
// At setup7b on a sea map: the event's own state
function setup7d(g) {
  Object.assign(g.x7b, { L: 0, La: 0, Lt: 0, tp: -1, cc: [0, 0], ccK: [{}, {}], air: [0, 0], low: [0, 0], ex: [0, 0] });
}
// Once a tick on a sea map (update7b): the level, the tide's events, dormant nodes and units in the water (every EV7B.tick s),
// the navigation overlay for AI paths around deep water
function sea7dTick(g, T, t, st, dt) {
  const X = g.x7b, S = B7D.sea;
  X.L = level7d(T, t); X.La = level7d(T, t + sea7e(g)); // v3.13 (b7e): 10 s ahead
  const lr = level7d(T, t + S.ramp);
  if (Math.abs(lr - X.L) > 0.005) X.Lt = lr; else { const td = tide7d(T, t); X.Lt = level7d(T, t + Math.min(td.toHi, td.toLo) + S.ramp); }
  if (rwB7e(g)) sea7eTick(g, T, t); // v3.13 (b7e): the ripple line 10 s ahead, high tide announced 10 s before (src/sim/rework-7e.js)
  if (t >= T.s1) { const k = Math.floor((t - T.s1) / S.half); if (k !== X.tp) { const was = X.tp; X.tp = k; if (was >= 0 || k > 0) { const td = tide7d(T, t); ev(g, { type: 'ev7dTide', hi: td.hi, st, toHi: td.toHi, toLo: td.toLo }); } } }
  if (Math.floor(t / EV7B.tick) !== Math.floor((t - dt) / EV7B.tick)) { nodes7d(g); units7d(g, EV7B.tick); }
  if (X.La > 0 && NAV.on) { navSea7d(g); NAV.x7 = X; NAV.x7d = [!!g.sides[0].direct, !!g.sides[1].direct]; }
}
function nodes7d(g) {
  const X = g.x7b;
  for (const n of g.nodes) {
    const h = !n.air7 && seaAt7d(g, n.u, n.v || 0) >= 2;
    if (h && !n.dm7) { n.dm7 = 1; n.dmO = n.owner; n.owner = null; ev(g, { type: 'ev7bNode', n: n.id, on: 0 }); }
    else if (!h && n.dm7) { n.owner = n.dmO === undefined ? null : n.dmO; delete n.dm7; delete n.dmO; ev(g, { type: 'ev7bNode', n: n.id, on: 1 }); }
  }
}
function units7d(g, dt) {
  const X = g.x7b;
  for (const e of g.ents.slice()) {
    if (e.kind !== 'u' || e.hp <= 0 || e.side > 1) continue;
    if (UDEF[e.type].air || e.gone) { if (e.wt7) delete e.wt7; continue; }
    const h = seaAt7d(g, e.u, e.v);
    if (!h) { if (e.wt7) delete e.wt7; continue; }
    e.wt7 = h;
    if (h >= 2) hurt7b(g, e, e.maxHp * EV7B.flood.dps * dt, 'haz7');
  }
}
// NAV.h: the cells under deep water a moment ahead (AI paths plan around them; a player's on Retreat)
function navSea7d(g) {
  const X = g.x7b, key = Math.round(X.La * 40);
  if (NAV.h && NAV.hk7 === key && NAV.hm === MAP.id + ':sea') return;
  NAV.hk7 = key; NAV.hm = MAP.id + ':sea';
  const N = NAV.nx * NAV.ny, hg = navHg7d(); if (!NAV.h || NAV.h.length !== N) NAV.h = new Uint8Array(N);
  const lim = X.La - B7D.sea.deep; for (let q = 0; q < N; q++) NAV.h[q] = hg[q] < lim ? 1 : 0;
}
// Where a ground unit about to be (or already) in deep water walks: the nearest open cell that stays out of deep water at level Lv
function out7d(g, e, Lv) {
  if (!NAV.on) return null;
  const hg = navHg7d(), [i0, j0] = navCell(e.u, e.v), C = NAV.cell, lim = (Lv === undefined ? Math.max(g.x7b.L, g.x7b.La) : Lv) - B7D.sea.deep;
  for (let r = 1; r < 16; r++) {
    let best = null, bd = 1e9;
    for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) {
      if (Math.max(Math.abs(di), Math.abs(dj)) !== r) continue;
      const i = i0 + di, j = j0 + dj; if (i < 0 || j < 0 || i >= NAV.nx || j >= NAV.ny) continue;
      const q = j * NAV.nx + i; if (NAV.b[q] || hg[q] < lim + 0.05) continue;
      const x = (i + 0.5) * C, y = NAV.y0 + (j + 0.5) * C, dd = Math.hypot(x - e.u, y - e.v); if (dd < bd) { bd = dd; best = [x, y]; }
    }
    if (best) return best;
  }
  return null;
}
// A node dormant now, or under deep water within B7D.sea.doom s (a capture group won't start for it)
function doom7d(g, n) {
  if (n.dm7) return true; if (n.air7) return false;
  const T = EV7B.T[MAP.id]; return wet7d(level7d(T, te7b(g) + B7D.sea.doom), height7d(n.u, n.v || 0)) >= 2;
}
// The south lane is deep across its bridges now or within 15 s (the AI keeps out of it)
function shut7d(g) {
  const T = EV7B.T[MAP.id], I = MAP.isles, t = te7b(g), out = [];
  for (let k = 0; k < MAP.lanes.length; k++) if (Math.max(g.x7b.L, level7d(T, t + 15)) - I.h[k] > B7D.sea.deep) out.push(k);
  return out;
}
// The lane picker (laneState7b): 2 closed now (the lane's bridges deep), 1 it closes at the next high tide, 0 open
function laneState7d(g, k) {
  const X = g.x7b, I = MAP.isles, T = EV7B.T[MAP.id]; if (!I || X.st < 1) return 0;
  const lim = I.h[k] + B7D.sea.deep, t = te7b(g);
  if (X.L > lim) return 2;
  const td = tide7d(T, t);
  return level7d(T, t + td.toHi + B7D.sea.ramp) > lim ? 1 : 0;
}
// What the banners say (the tide's own line from ev7dTide: tideText7d)
function ev7dText(g, st) {
  const T = EV7B.T[MAP.id], hq = 'Both HQs now take 25% more damage', S = B7D.sea;
  return ['', `The sea rises in ${T.s1 - T.warn} s: tides every ${S.tide} s will flood the islands' low ground`, `Rising sea: at high tide the small islands' edges flood. High tide in ${S.half} s`, `The sea rises: at high tide the outer islands' nodes go under deep water`, `Final stage: at high tide the south bridges flood deep and the south lane closes. ${hq}`][st] || '';
}
function tideText7d(e) {
  const m = s => { const c = Math.max(0, Math.ceil(s)); return Math.floor(c / 60) + ':' + String(c % 60).padStart(2, '0'); };
  if (e.hi) return `High tide${e.st >= 4 ? ': the south bridges are flooding' : e.st >= 3 ? ': the outer islands\' nodes go under' : ': the island edges flood'}. Low tide in ${m(e.toLo)}, high again in ${m(e.toHi)}`;
  return `Low tide: the water falls. High tide in ${m(e.toHi)}, low again in ${m(e.toLo)}`;
}
/* ---- The AI on Shattered Isles (ai7b calls ai7d; nothing runs on any other map) ---- */
// Its aircraft: a cliff group (side.cl7: node id, unit ids) takes a neutral or enemy cliff node it can see the way to, by personality
// how many aircraft (B7D.ai.air), its own first, then the centre, then the enemy's; called off when enemy aircraft there are much
// stronger. Its ground units: off ground going deep within B7D.sea.ahead s (after its reaction time).
function ai7d(g, s, D, mine, theirs) {
  const X = g.x7b, side = g.sides[s], C = side.x7 || (side.x7 = { dodge: 0, out: 0 });
  // ground units about to stand in deep water: out, after the reaction time
  if (X.st >= 1 && X.La > X.L + 0.01) {
    const dl = EV7B.ai.delay[D.label] ?? 1;
    for (const u of mine) if (!u.ex7 && !UDEF[u.type].air && !u.gone && seaAt7d(g, u.u, u.v, X.La) >= 2) { const p = out7d(g, u, X.La); if (p) { u.ex7 = { u: p[0], v: p[1], t: g.t + 12, at: g.t + dl, dry: 1 }; C.out++; X.ex[s]++; } }
  }
}
// The cliff groups (aiUpdate on an islands map, every decision): only aircraft. One group at a time (side.cl7: node, unit ids)
// takes the nearest cliff island it doesn't hold (its own first, then the centre, then the enemy's) when the enemy aircraft it can see
// there are weaker than B7D.ai.cut of its own; it is called off when they are B7D.ai.flee × stronger. Once the node is held for
// B7D.ai.hold s one aircraft stays on as its guard (side.cg7) and the rest are free again. How many aircraft: by personality
// (B7D.ai.air), one more on Hard, one on Easy.
const want7d = (side, D) => D.label === 'Easy' ? 1 : (B7D.ai.air[(side.persona && side.persona.kind) || 'economist'] || 1) + (D.label === 'Hard' ? 1 : 0);
function aiCliff7d(g, s, D, mine, theirs) {
  const side = g.sides[s], A = B7D.ai, cl = g.nodes.filter(n => n.air7 && !n.dp7);
  if (!cl.length) return;
  const air = mine.filter(u => UDEF[u.type].air && !UDEF[u.type].noCap && !u.noCap && u.hp > 0);
  const foeAir = n => theirs.filter(e => UDEF[e.type].air && visibleTo(g, s, e) && Math.hypot(e.u - n.u, e.v - n.v) <= (n.r || NODE_R) + 60);
  const G = side.cg7 || (side.cg7 = {});
  for (const k in G) if (!air.some(u => u.id === G[k])) delete G[k]; // a guard lost
  const T = side.cl7;
  if (T) {
    const n = g.nodes[T.node], live = air.filter(u => T.ids.includes(u.id));
    const held = n.owner === s && Math.abs(n.prog) >= 100;
    if (held && T.hT === undefined) T.hT = g.t;
    const lose = !live.length || armyValue(foeAir(n)) > Math.max(armyValue(live), 1) * A.flee;
    if (lose || (held && g.t - T.hT >= A.hold)) {
      const keep = !lose && !G[n.id] ? live[0] : null; if (keep) G[n.id] = keep.id;
      for (const u of live) if (u !== keep) u.cl7 = undefined;
      side.cl7 = null; side.cl7At = g.t;
    } else { T.ids = live.map(u => u.id); return; }
  }
  if (g.t - (side.cl7At ?? -99) < A.every || !air.length) return;
  const home = MAP.bases[s].hq, own = n => Math.hypot(n.u - home[0], n.v - home[1]);
  const free = air.filter(u => u.cl7 === undefined && !(side.raid && side.raid.ids.includes(u.id)) && !(side.rz6 && side.rz6.ids && side.rz6.ids.includes(u.id)));
  if (!free.length) return;
  const pick = cl.slice().sort((a, b) => own(a) - own(b)).find(n => (n.owner !== s || n.c[1 - s] > 0) && armyValue(foeAir(n)) <= armyValue(free) * A.cut);
  if (!pick) return;
  // the nearest free aircraft: at least its personality's number, more while the enemy aircraft seen there outweigh them
  const need = armyValue(foeAir(pick)) / A.cut, grp = [];
  for (const u of free.sort((a, b) => Math.hypot(a.u - pick.u, a.v - pick.v) - Math.hypot(b.u - pick.u, b.v - pick.v) || a.id - b.id)) { if (grp.length >= want7d(side, D) && armyValue(grp) >= need) break; grp.push(u); }
  side.cl7 = { node: pick.id, ids: grp.map(u => u.id) }; side.cl7At = g.t;
  for (const u of grp) u.cl7 = pick.id;
  g.x7b && g.x7b.air && g.x7b.air[s]++;
}
// A unit in a cliff group or a guard flies to its island and stays over it (updateUnit, before its normal orders); over the island it
// fights what it can reach from there and otherwise holds
function cliffMove7d(g, u, d, best, dt, sp) {
  const n = g.nodes[u.cl7]; if (!n || !d.air) { u.cl7 = undefined; return false; }
  const a = (u.id % 7) * 0.9, r = (n.r || NODE_R) * 0.45, tu = n.u + Math.cos(a) * r, tv = n.v + Math.sin(a) * r;
  if (Math.hypot(tu - u.u, tv - u.v) > 12) { moveToward(u, d, tu, tv, dt, sp); return true; }
  if (best && Math.hypot(best.u - u.u, best.v - u.v) <= (d.range || 0) + (best.half || 0) + 10) return false; // in reach: its normal tick fires
  u.moving = false; u.tgt = 0; u.chT = 0; return true;
}
// The plan on Shattered Isles: an air building (the 'techlab' role of every faction) after its first production buildings
function plan7d(g, p) {
  if (!MAP.isles || !rwB7d(g) || !p || p.includes('techlab')) return p;
  const k = Math.min(p.length, Math.max(3, p.indexOf('factory') + 1));
  return p.slice(0, k).concat('techlab', p.slice(k));
}
// Aircraft for the cliff islands: while it has fewer than its cliff group and guards need, the cheapest aircraft it can train
function air7d(g, s, D, types, mine) {
  const side = g.sides[s], have = mine.filter(u => UDEF[u.type].air && !UDEF[u.type].noCap && !u.noCap).length;
  if (have >= want7d(side, D) + 1) return null;
  const c = types.filter(t => UDEF[t].air && !UDEF[t].noCap && !UDEF[t].support && UDEF[t].weapon).sort((a, b) => (UDEF[a].cost.c + UDEF[a].cost.e) - (UDEF[b].cost.c + UDEF[b].cost.e) || (a < b ? -1 : 1));
  return c[0] || null;
}
