/* ---------- Batch 7b (v3.08, docs/MAPS.md "7b", docs/BALANCE_AUDIT.md section 21): per-map extinction events and the 30-minute limit ----------
   v3.09 (batch 7b2): permanent. The switch, its old code paths and its Test Range toggle are gone; "Off" below is history.
   One switch, REWORK.b7b (rwB7b), stored per game in g.rw, on by default, with a Test Range switch ("Batch 7b events"). Off: v3.07
   exactly (the storm of src/sim/storm-combat.js at 20:00 and the 27:00 limit on every map; nothing below runs, no key is written
   or saved: g.x7b exists only with b7b on).
   On: the building storm is gone. Every map ends at EV7B.limit (30:00) in a Draw for both sides; before that a fallen HQ ends the
   match at once. Each map runs its own event on one timeline (EV7B.T, one row per map, seconds of match time): Warning, Stage 1,
   Stage 2, Stage 3 (until the end). Stage 1 starts at about the map's v3.07 median match length, Stage 2 four minutes later,
   Stage 3 four minutes after that; the Warning 45 s before Stage 1. In Stage 3 both HQs take EV7B.hqMul (25%) more damage.
     Classic, meteor storm: meteors fall on random spots of the field (both sides, aircraft too), never inside either HQ's cover
       (EV7B.meteor.cover from each HQ) and never on a side's closest Refinery; a ground marker shows each one warn s before impact.
       An impact deals flat + pct × max health to every unit within r (a Marine dies, a Tank loses about 15%). One every
       every[stage] s; in Stage 3 also a big one every big.every s (big.mul × the radius, big.warn s of warning).
     Two-Lane, lava flows: at the Warning one lane is rolled (its own seeded stream) and announced. From Stage 1 lava spreads from
       the middle of that lane toward both bases (lava.v px/s per stage of half-width), and stops at each side's closest-Refinery
       zone (that Refinery's edge + EV7B.keep). A band shows where it will be lava.ahead s from now. Ground units in lava lose
       lava.dps of their max health a second; aircraft are unaffected.
     Three-Lane, rising flood: water over the lanes' open stretch (x from the middle ± flood.third: the middle third of the stretch
       between the lanes' forks), each rise taking flood.rise s with a ripple line B7E.ahead s ahead. Stage 1: shallow on both
       outer lanes' middle third. Stage 2: those deep, shallow out to the closest-Refinery zones. Stage 3: the outer lanes deep to
       the closest-Refinery zones, the centre lane's middle third shallow. Ground units in shallow or deep water move flood.slow
       slower; in deep water they lose flood.dps of their max health a second. Aircraft are unaffected.
   Hazards damage units only: never an HQ, building or pad. A node under lava or deep water is dormant (n.dm7, its holder kept in
   n.dmO and n.owner null while dormant): no income, no effect, no capture; it comes back when the water leaves. Drop pods, warp-ins
   and Bloomhost tunnel exits never land in lava or deep water. Nothing moves a player's units: a unit in a hazard stays unless
   ordered; Retreat plans its path around lava and deep water when it can (NAV.x7, moveNav). The AI (ai7b): reads the warnings
   (consumed lanes to the dry lane or the centre, nodes that will flood dropped), pulls its units out of lava and deep water and off
   meteor markers as groups after a reaction delay by difficulty, spreads its army on Classic on Hard, and in Stage 3 pushes when
   its army is the stronger. Counters for the reports in g.x7b (loss, lossN, reach). */
const EV7B = {
  limit: 1800, warnLead: 45, stage: 240, hqMul: 1.25, keep: 40, band: 20, tick: 0.25,
  // the timeline, one row per map (seconds): Warning, Stage 1, Stage 2, Stage 3 (Stage 3 runs to the end, EV7B.limit)
  T: {
    classic:   { kind: 'meteor', name: 'Meteor storm', warn: 540,  s1: 585,  s2: 825,  s3: 1065 }, // Stage 1 9:45
    twolane:   { kind: 'lava',   name: 'Lava flows',   warn: 1035, s1: 1080, s2: 1320, s3: 1560 }, // 18:00
    threelane: { kind: 'flood',  name: 'Rising flood', warn: 1095, s1: 1140, s2: 1380, s3: 1620 }, // 19:00
  },
  meteor: { every: [6, 3, 1.5], warn: 2.5, r: 40, cover: 390, flat: 70, pct: 0.03, big: { every: 20, warn: 4, mul: 3 } },
  lava: { dps: 0.10, h0: 40, v: [0.4, 0.55, 0.55], ahead: 4 },
  flood: { slow: 0.4, dps: 0.08, rise: 10, third: 183 },
  ai: { delay: { Hard: 1, Normal: 1.5, Easy: 3 }, dodge: { Hard: 1, Normal: 0.6, Easy: 0.15 }, spread: 24 },
};
DMG.meteor7 = { light: 1, heavy: 1, vehicle: 1, air: 1, building: 0 }; // a meteor: units only (aircraft too)
DMG.haz7 = { light: 1, heavy: 1, vehicle: 1, air: 0, building: 0 };    // lava and deep water: ground units only
const STAGE7B = ['', 'Warning', 'Stage 1', 'Stage 2', 'Stage 3'];
const te7b = g => g.t + (g.x7b.sh || 0); // the event's clock (the Test Range's "Start at" shifts it; 0 in a match)
// The stage at event time t: 0 none yet, 1 Warning, 2 Stage 1, 3 Stage 2, 4 Stage 3
const st7b = (T, t) => !T ? 0 : t >= T.s3 ? 4 : t >= T.s2 ? 3 : t >= T.s1 ? 2 : t >= T.warn ? 1 : 0;
// The 30:00 end applies with b7b on (the Test Range preview's shift moves it with the event)
const end7b = g => g.x7b && te7b(g) >= EV7B.limit;
// Stage 3: both HQs take more damage (damage1)
const hq7b = g => g.x7b && g.x7b.st >= 4 ? hqMul9e(g) : 1; // v3.28 (b9e): Frontier's own (src/sim/rework-9e.js)
// Each side's closest Refinery (b7a: a Refinery node; else the nearest income node) and where the hazard must stop short of it
function homeRef7b(g, s) {
  const [hx, hy] = MAP.bases[s].hq; let best = null, bd = 1e9;
  for (const n of g.nodes) { if (n.type || (n.t7 && n.t7 !== 'ref')) continue; const d = Math.hypot(n.u - hx, (n.v || 0) - (hy || 0)); if (d < bd - 1e-9) { bd = d; best = n; } }
  return best;
}
// A fresh mulberry32 step on a stored integer state (so a save carries the stream)
const rnd7b = (X, k = 'rs') => { let a = X[k] = (X[k] + 0x6D2B79F5) | 0, t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
// At newGame (after the node types): the event for this map. opts.ev7b ('warn' | 's1' | 's2' | 's3'): the Test Range's preview
function setup7b(g, opts) {
  if (g.noStorm) return;
  const T = EV7B.T[MAP.id] || null, X = g.x7b = { m: T ? T.kind : '', st: 0, reach: 0, lane: -1, rs: ((g.seed >>> 0) ^ 0x7B7B0001) | 0, ra: ((g.seed >>> 0) ^ 0x7B7B0002) | 0, mt: [], z: [], za: [], loss: [0, 0], lossN: [0, 0], lossK: [{}, {}], dg: [], hz: 0 };
  const at = opts && opts.ev7b; if (T && at && T[at] !== undefined) X.sh = T[at] - 1; // the preview: one second before the stage
  if (T) {
    X.mid = MAP.size.w / 2;
    let hw = 1e9; for (let s = 0; s < 2; s++) { const n = homeRef7b(g, s); if (n) hw = Math.min(hw, Math.abs(X.mid - n.u) - (n.r || NODE_R) - EV7B.keep); }
    X.hw = Math.max(0, Math.round(hw)); // the half-width a hazard never passes (each side's closest Refinery and everything behind it stay dry)
    if (T.kind === 'rock') setup7c(g); // v3.10 (b7c): Rift Canyon's rockslides (src/sim/rework-7c.js)
    if (T.kind === 'sea') setup7d(g); // v3.11 (b7d): Shattered Isles' rising sea (src/sim/rework-7d.js)
  }
}
// The lanes the event takes, and how far (half-width about the middle) at event time t: [{ k: lane, s: shallow, d: deep or lava }]
function zones7b(g, t) {
  const X = g.x7b, T = EV7B.T[MAP.id]; if (!T || t < T.s1) return [];
  if (X.m === 'fl7g') return zones7g(t, T); // v3.17 (b7g): Frontier's flood levels (src/sim/rework-7g.js)
  if (X.m === 'lava') {
    if (X.lane < 0) return [];
    const V = EV7B.lava.v, h = EV7B.lava.h0 + V[0] * (Math.min(t, T.s2) - T.s1) + V[1] * Math.max(0, Math.min(t, T.s3) - T.s2) + V[2] * Math.max(0, t - T.s3);
    return [{ k: X.lane, s: 0, d: Math.min(X.hw, h) }];
  }
  if (X.m === 'flood') {
    const F = EV7B.flood, a = Math.min(F.third, X.hw), at = [T.s1, T.s2, T.s3];
    const rise = vals => { let v = 0; for (let j = 0; j < 3; j++) if (t >= at[j]) v += (vals[j] - (j ? vals[j - 1] : 0)) * clamp((t - at[j]) / F.rise, 0, 1); return v; };
    const out = rise([a, X.hw, X.hw]), outD = rise([0, a, X.hw]), cen = rise([0, 0, a]);
    const z = [];
    for (let k = 0; k < MAP.lanes.length; k++) { const c = MAP.lanes.length > 2 && k === 1; if (c ? cen > 0 : out > 0) z.push({ k, s: c ? cen : out, d: c ? 0 : outD }); }
    return z;
  }
  return [];
}
// The hazard at (u, v) in zones z: 0 dry, 1 shallow, 2 deep water, 3 lava
function hazZ7b(g, z, u, v) {
  if (!z.length) return 0;
  if (g.x7b.m === 'fl7g') return hz7g(z, u, v); // v3.17 (b7g)
  const X = g.x7b, dx = Math.abs(u - X.mid); let out = 0;
  for (const Z of z) {
    if (dx > Math.max(Z.s, Z.d)) continue;
    const ln = MAP.lanes[Z.k]; if (Math.abs(v - laneY(ln, u)) > ln.width / 2 + EV7B.band) continue;
    const h = Z.d > 0 && dx <= Z.d ? (X.m === 'lava' ? 3 : 2) : 1; if (h > out) out = h;
  }
  return out;
}
const haz7b = (g, u, v) => g.x7b ? hazZ7b(g, g.x7b.z, u, v) : 0; // now
// The lanes the event will close (deep water or lava at the end), once it is announced: the AI keeps out of them
function shut7b(g) {
  const X = g.x7b; if (!X || X.st < 1) return [];
  if (X.m === 'sea') return shut7d(g); // v3.11 (b7d): the south lane while its bridges go deep
  if (X.m === 'lava') return X.lane >= 0 ? [X.lane] : [];
  if (X.m === 'flood') return MAP.lanes.map((_, k) => k).filter(k => !(MAP.lanes.length > 2 && k === 1));
  return [];
}
// A node that is dormant now, or will be by the end (once announced)
function doom7b(g, n) {
  const X = g.x7b; if (!X || !n) return false;
  if (n.dm7) return true;
  if (X.m === 'rock') return doom7c(g, n); // v3.10 (b7c): buried, or announced to be
  if (X.m === 'sea') return !!n.air7 || doom7d(g, n); // v3.11 (b7d): a cliff island (no ground group gets there), or under deep water within 20 s
  if (X.st < 1 || !X.zEnd) return false;
  return hazZ7b(g, X.zEnd, n.u, n.v || 0) >= 2;
}
// Once a tick, before the nodes: the stage, announcements, zones, dormant nodes, the hazards on units, meteors
function update7b(g, dt) {
  const X = g.x7b, T = EV7B.T[MAP.id], t = te7b(g);
  NAV.x7 = null;
  if (!T) return;
  const st = st7b(T, t);
  if (st !== X.st) {
    if (st >= 1 && X.m === 'lava' && X.lane < 0) X.lane = Math.floor(rnd7b(X) * MAP.lanes.length); // the lava lane, rolled at the Warning
    for (let k = X.st + 1; k <= st; k++) ev(g, { type: 'ev7b', st: k, kind: X.m, lane: X.lane, next: k < 4 ? [T.s1, T.s2, T.s3][k - 1] - t : 0 });
    X.st = st; X.reach = Math.max(X.reach, st);
    if (st >= 1) X.zEnd = zones7b(g, EV7B.limit + 60);
    if (st >= 4) ev(g, { type: 'ev7bHq' });
  }
  if (X.m === 'rock') rock7cTick(g, T, t, st, dt); // v3.10 (b7c): rockfalls, slides and rubble (src/sim/rework-7c.js)
  else if (X.m === 'sea') sea7dTick(g, T, t, st, dt); // v3.11 (b7d): the rising sea and its tides (src/sim/rework-7d.js)
  else if (X.m === 'meteor') { if (st >= 2) meteors7b(g, T, t); }
  else if (st >= 2 || X.z.length) { // (the clock can only go back in a preview; then the water leaves and the nodes come back)
    const had = X.z.length; X.z = st >= 2 ? zones7b(g, t) : []; X.za = st >= 2 ? zones7b(g, t + (X.m === 'lava' ? EV7B.lava.ahead : B7E.ahead)) : []; /* v3.13 (b7e): the flood's ripple line 10 s ahead */
    if (Math.floor(t / EV7B.tick) !== Math.floor((t - dt) / EV7B.tick) || (had && !X.z.length)) { nodes7b(g); units7b(g, EV7B.tick); }
    if (X.z.some(Z => Z.d > 0)) { navHaz7b(g); NAV.x7 = X; NAV.x7d = [!!g.sides[0].direct, !!g.sides[1].direct]; }
  }
  if (X.dg.length) dodge7b(g);
}
// Dormant nodes: under lava or deep water (the holder is kept and comes back when the water leaves)
function nodes7b(g) {
  for (const n of g.nodes) {
    const h = hazZ7b(g, g.x7b.z, n.u, n.v || 0) >= 2;
    if (h && !n.dm7) { n.dm7 = 1; n.dmO = n.owner; n.owner = null; ev(g, { type: 'ev7bNode', n: n.id, on: 0 }); }
    else if (!h && n.dm7) { n.owner = n.dmO === undefined ? null : n.dmO; delete n.dm7; delete n.dmO; ev(g, { type: 'ev7bNode', n: n.id, on: 1 }); }
  }
}
// Ground units in water or lava: wt7 (1 shallow: slower; 2 deep: slower and hurt; 3 lava: hurt), every EV7B.tick s
function units7b(g, dt) {
  const X = g.x7b, lava = X.m === 'lava', dps = lava ? EV7B.lava.dps : EV7B.flood.dps;
  for (const e of g.ents.slice()) {
    if (e.kind !== 'u' || e.hp <= 0 || e.side > 1) continue;
    if (UDEF[e.type].air || e.gone) { if (e.wt7) delete e.wt7; continue; }
    const h = hazZ7b(g, X.z, e.u, e.v);
    if (!h) { if (e.wt7) delete e.wt7; continue; }
    e.wt7 = h;
    if (h >= 2) hurt7b(g, e, e.maxHp * dps * dt, 'haz7');
  }
}
// One hazard hit, counted (the reports: value lost to hazards per side)
function hurt7b(g, e, amt, w) {
  const X = g.x7b, h0 = e.hp;
  if (w === 'meteor7' || w === 'rock7') pct7d(g, e, amt); else damage(g, e, amt, w, -1); // v3.11 (b7d): a meteor or rockfall: amt is the share of each pool (src/sim/rework-7d.js)
  if (e.hp <= 0 && h0 > 0 && !e.temp) { const c = rwD(g, e.type).cost, s = e.side; X.loss[s] += c.c + c.e; X.lossN[s]++; X.lossK[s][w] = (X.lossK[s][w] || 0) + c.c + c.e; }
}
// The navigation overlay for paths planned around lava and deep water (NAV.h: 1 on a closed cell; the zones a moment ahead)
function navHaz7b(g) {
  const X = g.x7b; if (!NAV.on) return;
  const key = X.za.map(Z => Z.k + ':' + Math.round(Z.d / 10)).join();
  if (NAV.h && X.hk === key && NAV.hm === MAP.id) return;
  X.hk = key; NAV.hm = MAP.id;
  const N = NAV.nx * NAV.ny; if (!NAV.h || NAV.h.length !== N) NAV.h = new Uint8Array(N); else NAV.h.fill(0);
  const C = NAV.cell, dz = X.m === 'fl7g' ? X.za.filter(Z => Z.d > 0).map(Z => ({ k: -1, s: 0, d: Z.d })) : X.za.filter(Z => Z.d > 0).map(Z => ({ k: Z.k, s: 0, d: Z.d + C })); // v3.17 (b7g): Frontier's zones are level masks
  const H = C * 0.75; // a cell counts when any part of it (and a little beyond) is in lava or deep water, so a dry path keeps clear of the edge
  for (let j = 0; j < NAV.ny; j++) for (let i = 0; i < NAV.nx; i++) { const x = (i + 0.5) * C, y = NAV.y0 + (j + 0.5) * C; if ([[0, 0], [-H, -H], [H, -H], [-H, H], [H, H]].some(([a, b]) => hazZ7b(g, dz, x + a, y + b) >= 2)) NAV.h[j * NAV.nx + i] = 1; }
}
// Does a unit plan its path around lava and deep water (moveNav)? An AI's units always; a player's on Retreat
const navDry7b = u => !!NAV.x7 && !!NAV.h && (u.po ? u.po.o === 'retreat' : u.side <= 1 && !NAV.x7d[u.side]);
// Meteors (Classic): a marker, then the impact
function meteors7b(g, T, t) {
  const X = g.x7b, M = EV7B.meteor, si = X.st - 2;
  if (X.nm === undefined) { X.nm = Math.max(T.s1, t); X.nb = Math.max(T.s3, t); } // (the Test Range preview starts mid-event: no backlog)
  while (t >= X.nm) { meteor7b(g, t, false); X.nm += M.every[Math.min(2, Math.max(0, st7b(T, X.nm) - 2))]; }
  if (si >= 2) while (t >= X.nb) { meteor7b(g, t, true); X.nb += M.big.every; }
  if (X.mt.length && X.mt.some(m => t >= m.t)) {
    const hit = X.mt.filter(m => t >= m.t); X.mt = X.mt.filter(m => t < m.t);
    for (const m of hit) impact7b(g, m);
  }
}
function meteor7b(g, t, big) {
  const X = g.x7b, M = EV7B.meteor, r = M.r * (big ? M.big.mul : 1), lo = hqU(0) + M.cover, hi = hqU(1) - M.cover, H = MAP_2D ? MAP.size.h / 2 - 20 : LANE_V;
  const refs = [homeRef7b(g, 0), homeRef7b(g, 1)].filter(Boolean);
  let u = 0, v = 0;
  for (let k = 0; k < 12; k++) {
    u = lo + (hi - lo) * rnd7b(X); v = (rnd7b(X) * 2 - 1) * H;
    if (!refs.some(n => Math.hypot(n.u - u, (n.v || 0) - v) < EV7B.keep + r)) break;
    if (k === 11) { u = (lo + hi) / 2; v = (rnd7b(X) < 0.5 ? -1 : 1) * H; } // no room found: the middle of the field, at the edge of the band
  }
  X.nmet = (X.nmet || 0) + 1;
  const m = { i: X.nmet, u, v, r, t: t + (big ? M.big.warn : M.warn), w: big ? M.big.warn : M.warn, ...(big ? { big: 1 } : {}) };
  X.mt.push(m);
  ev(g, { type: 'ev7bMeteor', u, v, r, big: !!big });
  for (let s = 0; s < 2; s++) if (!playerSide(g, s) && g.sides[s].persona) { // an AI sees the marker and decides (by difficulty) whether its group moves off it, after its reaction time
    const D = aiDiff(g, s).label, A = EV7B.ai;
    if (rnd7b(X, 'ra') < (A.dodge[D] ?? 1)) X.dg.push({ s, i: m.i, at: g.t + (A.delay[D] ?? 1) });
  }
}
function impact7b(g, m) {
  const M = EV7B.meteor, w = P(m.u, m.v, 0);
  fxBoom(g, w.x, w.y, m.big ? 90 : 46); g.shake = Math.max(g.shake || 0, m.big ? 7 : 3);
  for (const e of g.ents.slice()) {
    if (e.kind !== 'u' || e.hp <= 0 || e.side > 1 || e.gone) continue;
    if (Math.hypot(e.u - m.u, e.v - m.v) > m.r) continue;
    hurt7b(g, e, met7d(g, m.big), 'meteor7'); // v3.09 (b7b2): 50 + 8%, past shields (src/sim/rework-7b2.js); v3.11 (b7d): 35% of each pool, a giant 70%
  }
  if (m.brk7) breach7e(g, m); // v3.13 (b7e): The Citadel's Stage 2 meteor breaks its wall (src/sim/rework-7e.js)
  ev(g, { type: 'ev7bImpact', u: m.u, v: m.v, r: m.r, big: !!m.big });
}
// The AI's group move off a marker (decided at the marker, made after its reaction time): its units inside move together
function dodge7b(g) {
  const X = g.x7b, due = X.dg.filter(d => g.t >= d.at); if (!due.length) return;
  X.dg = X.dg.filter(d => g.t < d.at);
  for (const D of due) {
    const m = X.mt.find(q => q.i === D.i); if (!m) continue;
    const grp = g.ents.filter(e => e.kind === 'u' && e.side === D.s && e.hp > 0 && !e.gone && !e.siege && !e.dep && !e.bur && Math.hypot(e.u - m.u, e.v - m.v) <= m.r + 12);
    if (!grp.length) continue;
    let cu = 0, cv = 0; for (const e of grp) { cu += e.u; cv += e.v; } cu /= grp.length; cv /= grp.length;
    // the way off: straight away from the marker's centre (on Classic along the field: across it is slow), far enough that every unit of the group clears it
    let du = cu - m.u, dv = MAP_2D ? cv - m.v : 0, dd = Math.hypot(du, dv);
    if (dd < 1) { du = -dirOf(D.s); dv = 0; dd = 1; }
    du /= dd; dv /= dd;
    let go = 0; for (const e of grp) go = Math.max(go, m.r + 14 - ((e.u - m.u) * du + (e.v - m.v) * dv));
    const H = MAP_2D ? MAP.size.h / 2 - 16 : LANE_V;
    for (const e of grp) e.ex7 = { u: clamp(e.u + du * go, 0, L), v: clamp(e.v + dv * go, -H, H), t: m.t + 0.6 };
    (g.sides[D.s].x7 || (g.sides[D.s].x7 = { dodge: 0, out: 0 })).dodge++;
  }
}
// A unit with a group move (an AI's: off a marker, or out of lava or deep water): it walks there, nothing else (updateUnit)
function ex7b(g, u, d, dt, sp) {
  const E = u.ex7;
  if (g.t > E.t || Math.hypot(E.u - u.u, E.v - u.v) < 6 || (E.dry && !(u.wt7 >= 2))) { u.ex7 = undefined; return false; }
  if (E.at && g.t < E.at) return false; // the reaction time
  u.tgt = 0; u.chT = 0;
  if (d.air || !MAP_LANED || u.lane == null) moveToward(u, d, E.u, E.v, dt, sp); else moveStraight(u, d, E.u, E.v, dt, sp);
  return true;
}
// Where a unit standing in lava or deep water walks to get out: the nearer end of the hazard along its lane
function out7b(g, e) {
  const X = g.x7b; let best = null;
  if (X.m === 'fl7g') return out7g(g, e); // v3.17 (b7g): the Frontier flood (src/sim/rework-7g.js)
  for (const Z of X.za) {
    if (Z.d <= 0) continue;
    const ln = MAP.lanes[Z.k]; if (Math.abs(e.v - laneY(ln, e.u)) > ln.width / 2 + EV7B.band) continue;
    // the nearest dry ground: the end of the hazard along the lane, or out of its side (not into a wall or the ridge)
    const sg = e.u >= X.mid ? 1 : -1, u = clamp(X.mid + sg * (Z.d + 40), 0, L), y = laneY(ln, e.u), w = ln.width / 2 + EV7B.band + 24, H = MAP.size.h / 2 - 16;
    for (const [cu, cv] of [[u, laneY(ln, u)], [e.u, y - w], [e.u, y + w]]) {
      if (Math.abs(cv) > H || (NAV.on && navShut(cu, cv)) || hazZ7b(g, X.za, cu, cv) >= 2) continue;
      if (!best || Math.hypot(cu - e.u, cv - e.v) < Math.hypot(best[0] - e.u, best[1] - e.v)) best = [cu, cv];
    }
  }
  return best;
}
// The AI (aiUpdate, every decision): read the event
function ai7b(g, s, D, mine, theirs, threat, myV, thV) {
  const X = g.x7b, side = g.sides[s], T = EV7B.T[MAP.id]; if (!T || X.st < 1) return;
  const C = side.x7 || (side.x7 = { dodge: 0, out: 0 });
  // nodes that will flood: no capture group goes there
  for (const k of ['capT', 'capT2', 'cap7']) if (side[k] && doom7b(g, g.nodes[side[k].node])) { side[k] = null; C.drop = (C.drop || 0) + 1; }
  // lanes being consumed: the army moves to the dry lane (Two-Lane) or the centre (Three-Lane)
  if (X.m === 'sea') ai7d(g, s, D, mine, theirs); // v3.11 (b7d): off ground about to go deep (src/sim/rework-7d.js)
  const shut = shut7b(g);
  if (MAP_LANED && shut.length) {
    const dry = MAP.lanes.map((_, k) => k).filter(k => !shut.includes(k));
    if (dry.length) {
      const pick = k => dry.slice().sort((a, b) => Math.abs(a - k) - Math.abs(b - k) || a - b)[0];
      for (const u of mine) if (u.lane != null && shut.includes(u.lane)) u.lane = pick(u.lane);
      if (side.atkLane != null && shut.includes(side.atkLane)) side.atkLane = pick(side.atkLane);
      if (side.laneNew != null && shut.includes(side.laneNew)) side.laneNew = pick(side.laneNew);
      if (side.la && side.la.fc != null && shut.includes(side.la.fc)) side.la.fc = pick(side.la.fc);
    }
  }
  // its units in lava or deep water: out, after its reaction time
  if (X.m !== 'meteor' && X.st >= 2) {
    const dl = EV7B.ai.delay[D.label] ?? 1;
    for (const u of mine) if (u.wt7 >= 2 && !u.ex7) { const p = X.m === 'sea' ? out7d(g, u) : out7b(g, u); /* v3.11 (b7d) */ if (p) { u.ex7 = { u: p[0], v: p[1], t: g.t + 12, at: g.t + dl, dry: 1 }; C.out++; } }
  }
  // Classic on Hard: the army spreads across the lane's depth while meteors fall
  if (X.m === 'meteor' && D.label === 'Hard') for (const u of mine) if (!u.sp7 && !UDEF[u.type].air) { u.sp7 = 1; u.laneV = clamp(((u.id * 47) % 9 - 4) * EV7B.ai.spread, -LANE_V + 8, LANE_V - 8); }
  // Stage 3: the final push when its army is the stronger
  if (X.st >= 4 && side.stance !== 'attack' && !threat && myV >= 300 && myV >= thV) {
    side.stance = 'attack'; side.pushTo = null; side.pushMode = 'all'; side.stanceAt = g.t; side.launchV = myV; C.push = (C.push || 0) + 1;
    ev(g, { type: 'aiAttack', side: s, mode: 'all' }); lg(g, s, 'G', 'all', 0);
  }
}
// A spot a pod, warp-in or tunnel exit may use: not in lava or deep water
const dry7b = (g, u, v) => !g.x7b || (g.x7b.m === 'sea' ? seaAt7d(g, u, v) : haz7b(g, u, v)) < 2; // v3.11 (b7d): the rising sea
// The note on an order into a lane (laneNote7b; before v3.19 the Attack lane picker): 0 dry, 1 being consumed (announced), 2 closed (deep water or lava across it)
function laneState7b(g, k) {
  const X = g.x7b; if (X && X.m === 'rock') return laneState7c(g, k); // v3.10 (b7c): rubble on Rift Canyon
  if (X && X.m === 'sea') return laneState7d(g, k); // v3.11 (b7d): the south lane at high tide
  if (!X || X.st < 1) return 0;
  if (!shut7b(g).includes(k)) return 0;
  const Z = X.z.find(z => z.k === k), H = X.hw;
  return Z && Z.d > 0 && Z.d >= Math.min(H, 120) ? 2 : 1;
}
// What the banner says at each stage (the UI reads it; "where" and "when" from the data)
function ev7bText(g, st) {
  const X = g.x7b, T = EV7B.T[MAP.id]; if (!X || !T) return '';
  const ln = X.lane >= 0 && MAP.lanes[X.lane] ? MAP.lanes[X.lane].id : '', lead = T.s1 - T.warn, gap = Math.round((T.s2 - T.s1) / 60);
  const hq = hqTxt9e(g);
  if (X.m === 'rock') return ev7cText(g, st); // v3.10 (b7c)
  if (X.m === 'sea') return ev7dText(g, st); // v3.11 (b7d)
  if (g.x7e) return ev7eText(g, st); // v3.13 (b7e): The Citadel
  if (X.m === 'meteor') return ['', `Meteor storm in ${lead} s: meteors will fall across the battlefield. Keep moving`, 'Meteor storm: a meteor every 6 s. Watch the ground markers', 'The meteor storm grows: a meteor every 3 s', `Final stage: meteors every 1.5 s, a giant one every 20 s. ${hq}`][st] || '';
  if (X.m === 'lava') return ['', `Lava will flood the ${ln} lane in ${lead} s`, `Lava flows: the ${ln} lane is burning from the middle`, `The lava spreads faster along the ${ln} lane`, `Final stage: the ${ln} lane is lava up to the Refineries. ${hq}`][st] || '';
  if (X.m === 'fl7g') return ['', `The flood comes in ${lead} s: the basin in the middle fills first. High ground stays dry`, 'Rising flood: shallow water in the basin', 'Deep water in the basin; the contested sites are shallow', `Final stage: deep water around the contested sites and their approaches. ${hq}`][st] || ''; // v3.17 (b7g): Frontier
  if (X.m === 'flood') return ['', `The sea rises in ${lead} s: the north and south lanes will flood`, 'Rising flood: shallow water slows the north and south lanes', 'Deep water in the north and south lanes; the shallows spread', `Final stage: the outer lanes are under deep water, the centre floods. ${hq}`][st] || '';
  return '';
}
// The next stage: its name and the seconds to it (the countdown), or null
function next7b(g) {
  const X = g.x7b, T = EV7B.T[MAP.id]; if (!X || !T) return null;
  const t = te7b(g), list = [['Warning', T.warn], ['Stage 1', T.s1], ['Stage 2', T.s2], ['Stage 3', T.s3], ['Extinction', EV7B.limit]];
  for (const [n, at] of list) if (t < at) return { name: n, left: at - t };
  return null;
}
