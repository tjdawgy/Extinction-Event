/* ---------- Batch 7e (v3.13, docs/MAPS.md "7e", docs/BALANCE_AUDIT.md section 25): The Citadel, longer water warnings ----------
   One switch, REWORK.b7e (rwB7e), stored per game in g.rw, on by default, with a Test Range switch ("Batch 7e citadel"). Off: v3.11
   exactly (FP_V311): The Citadel is never listed and can't be played (newGame refuses it), the water warnings are 7b's and 7d's 5 s,
   and nothing below runs (g.x7e exists only on The Citadel, which exists only with b7e on).
   On:
   - Longer water warnings: the ripple line on Three-Lane's flood (X.za) and on Shattered Isles (X.Lt), and the AI's look-ahead there
     (X.za, X.La), show the water B7E.ahead (10) s ahead; on Shattered Isles the banner and the tide pill announce each high tide
     B7E.ahead s before it starts (ev7eTide).
   - The Citadel (src/sim/maps-citadel.js): three lanes, the centre one through a walled fortress. Walls close the ground (the
     navigation grid, nav7e: the map's blockers in NAV.w7, the walls standing added to NAV.b) for ground units; a burrowed unit (u.bur:
     a Gorebore or Ruinmaw underground) moves on NAV.w7, under the walls (fog-update swaps the grid for its tick); aircraft fly over.
     Walls can't be attacked. Inside: the Gun Emplacement (covering both gates) and the Vault (N7.vault: 2 × a Refinery's income,
     2 T to capture). Shuffle keeps both in place (their nodes are fixed: n.fx7).
   - Its meteor storm (EV7B.T.citadel, kind 'meteor': Classic's meteors, banners, the Stage 3 HQ damage and the 30:00 Draw; Warning
     14:15, Stage 1 15:00, Stage 2 19:00, Stage 3 23:00): B7E.ann (30) s before Stage 2 the banner names the wall that breaks (the north
     or south one, rolled); at Stage 2 a giant meteor (its marker B7E.brkWarn s ahead, 70% of each pool to units under it) breaks that
     wall's middle on each side's half (mirrored: a second way in for each side). B7E.ann s before Stage 3 the banner warns, and at
     Stage 3 every wall falls. The Gun and the Vault keep working. Nothing breaks an HQ, a building or a pad.
   - The AI (ai7e from aiLanes3; val7e in ai7a): the Vault and the Gun valued by personality (VAL7E), an enemy-held Gun counted
     against a capture group headed inside (gunNear7e); the attack lane weighs the short centre through the fortress against the outer
     lanes (pick7e: who holds the Gun, the walls, personality, siege units, where the enemy army is); an attack down the centre into an
     enemy Gun masses outside its reach first (the gate siege: u.c7e 'sg') until gathered and strong enough; aircraft and Gorebores go
     inside over or under the walls to clear an enemy Vault or Gun (u.c7e 'in'); a breach or the collapse sends a capture group for the
     Vault through it (X.rush). It sees only what a player could: units in its sight, node owners (shown to everyone), the banners.
   Counters for the reports in g.x7e: ent (units that entered the fortress per side: gate, breach, air, burrow, other), vf / gf (who
   first took the Vault / the Gun, and when), vc (Vault captures), br (the breach), col (collapsed). */
REWORK.b7e = true; RW_KEYS.push('b7e');
const rwB7e = g => !!(g && g.rw && g.rw.b7e);
const B7E = {
  ahead: 10, ann: 30, brkWarn: 4, tick: 0.25,
  ai: { gunV: 350, siegeGather: 0.7, siegeR: 200, siegeMax: 30, siegeEdge: 1.3, inEvery: 20, inDur: 45, inAir: { boomer: 2, economist: 2, turtle: 3 }, rush: 40, pickEvery: 0 },
};
N7.vault = { name: 'Vault', cap: 2, inc: 2, icon: '⛁' }; // not in N7_KEYS: never rolled by Shuffle, only placed by a map (The Citadel)
EV7B.T.citadel = { kind: 'meteor', name: 'Meteor storm', warn: 855, s1: 900, s2: 1140, s3: 1380 }; // Warning 14:15, Stage 1 15:00, Stage 2 19:00, Stage 3 23:00
LAYOUT7A.citadel = { wr: 'ref', er: 'ref', c: 'vault', g: 'gun', wf: 'forge', ef: 'forge', wt: 'tower', et: 'tower', wy: 'relay', ey: 'relay', ws: 'spring', es: 'spring' };
// What the Vault and the Gun are worth to an AI on The Citadel, by personality (VAL7's other types unchanged)
const VAL7E = { base: { vault: 1.6, gun: 1.2 }, boomer: { vault: 1.3, gun: 0.9 }, economist: { vault: 1.6, gun: 1.0 }, turtle: { vault: 1.0, gun: 1.6 }, aggressor: { vault: 1.2, gun: 1.3 }, trickster: { vault: 1.3, gun: 1.0 } };
const val7e = (g, P, t) => t === 'vault' || (t === 'gun' && g.x7e) ? VAL7E.base[t] * ((VAL7E[P && P.kind] || {})[t] || 1) : val7(P, t);
/* ---- the water warnings ---- */
const flood7e = g => rwB7e(g) ? B7E.ahead : EV7B.flood.ahead; // Three-Lane's ripple line and the AI's look-ahead
const sea7e = g => rwB7e(g) ? B7E.ahead : B7D.sea.ahead;       // Shattered Isles' AI look-ahead (X.La)
// Shattered Isles, once a tick (sea7dTick): the ripple line 10 s ahead, the high tide announced 10 s before it starts
function sea7eTick(g, T, t) {
  const X = g.x7b; X.Lt = level7d(T, t + B7E.ahead);
  if (t < T.warn) return;
  const td = tide7d(T, t), k = td.pre ? -1 : td.k;
  if (!td.hi && td.toHi <= B7E.ahead && X.hw7 !== k) { X.hw7 = k; ev(g, { type: 'ev7eTide', toHi: td.toHi, st: st7b(T, t + td.toHi), first: !!td.pre }); }
}
function tideWarn7e(e) {
  const where = e.st >= 4 ? 'the south bridges flood and the south lane closes' : e.st >= 3 ? 'the outer islands\' nodes go under deep water' : 'the small islands\' edges flood';
  return `High tide in ${Math.max(1, Math.round(e.toHi))} s: ${where}. Get slow units off low ground now`;
}
/* ---- The Citadel: walls, breaches, the collapse ---- */
const cit7e = g => !!(g && g.x7e);
// The wall rectangles standing in game g (each section minus its breach), or every section when g has no state (a fresh map)
function wallsUp7e(g) {
  const X = g && g.x7e; if (X && X.col) return [];
  const out = [];
  for (const w of walls7e(MAP)) {
    const b = X && X.br && X.br.includes(w.id) ? brk7e(MAP, w.id) : null;
    if (!b) { out.push(w.r); continue; }
    const [a, y0, c, y1] = w.r;
    if (c - a > y1 - y0) { out.push([a, y0, b[0], y1], [b[2], y0, c, y1]); } else { out.push([a, y0, c, b[1]], [a, b[3], c, y1]); }
  }
  return out;
}
const WALL7E = { pad: 10 };
// The navigation grid follows the walls: NAV.w7 is the map's own grid (the rocks, kept once per map), NAV.b that plus every wall cell
// standing. Called at newGame, each tick on The Citadel (cheap: only when the state changes) and on a load.
function nav7e(g) {
  if (!NAV.on || !NAV.b || !MAP.citadel) return;
  if (NAV.w7m !== MAP || !NAV.w7 || NAV.w7.length !== NAV.b.length) { NAV.w7 = NAV.b.slice(); NAV.w7m = MAP; NAV.wk = null; } // the map's grid as mapNav built it (walls are never in it)
  const X = g && g.x7e, key = X ? (X.col ? 'c' : (X.br || []).join()) : '';
  if (key === NAV.wk) return;
  NAV.wk = key; NAV.b.set(NAV.w7);
  const C = NAV.cell, p = WALL7E.pad;
  for (const [a, b, c, d] of wallsUp7e(g)) {
    const i0 = Math.max(0, Math.floor((a - p) / C)), i1 = Math.min(NAV.nx - 1, Math.floor((c + p) / C)), j0 = Math.max(0, Math.floor((b - p - NAV.y0) / C)), j1 = Math.min(NAV.ny - 1, Math.floor((d + p - NAV.y0) / C));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const x = (i + 0.5) * C, y = NAV.y0 + (j + 0.5) * C; if (x >= a - p && x <= c + p && y >= b - p && y <= d + p) NAV.b[j * NAV.nx + i] = 1; }
  }
  if (g) for (const e of g.ents) if (e.nav) e.nav = undefined;
}
// At newGame (after setup7b), on The Citadel with b7e: the fortress's own state
function setup7e(g) {
  if (!MAP.citadel || !rwB7e(g)) return;
  g.x7e = { br: [], col: 0, bk: '', ent: [{ gate: 0, breach: 0, air: 0, bur: 0, other: 0 }, { gate: 0, breach: 0, air: 0, bur: 0, other: 0 }], vf: null, gf: null, vc: 0, gc: 0, rush: [0, 0], sg: [0, 0], inG: [0, 0], pick: [[0, 0, 0], [0, 0, 0]], a2: 0, a3: 0 };
  nav7e(g);
}
// Once a tick on The Citadel (fog-update, before the nodes): the grid, the announcements, the breach meteor, the collapse, entries
function update7e(g, dt) {
  const X = g.x7e; nav7e(g);
  if (Math.floor(g.t / B7E.tick) !== Math.floor((g.t - dt) / B7E.tick)) enter7e(g);
  if (!g.x7b || g.noStorm) return;
  const T = EV7B.T[MAP.id], t = te7b(g);
  if (!X.a2 && t >= T.s2 - B7E.ann) { X.a2 = 1; X.bk = rnd7b(g.x7b) < 0.5 ? 'n' : 's'; ev(g, { type: 'ev7eAnn', k: 'breach', w: X.bk, left: T.s2 - t }); }
  if (!X.m2 && X.a2 && t >= T.s2 - B7E.brkWarn) { // the giant meteor's marker on each side's half of the rolled wall
    X.m2 = 1; const Y = g.x7b;
    for (const id of brkIds7e(X.bk)) { const r = brk7e(MAP, id); Y.nmet = (Y.nmet || 0) + 1; Y.mt.push({ i: Y.nmet, u: (r[0] + r[2]) / 2, v: (r[1] + r[3]) / 2, r: EV7B.meteor.r * EV7B.meteor.big.mul, t: T.s2, w: B7E.brkWarn, big: 1, brk7: id }); }
  }
  if (!X.a3 && t >= T.s3 - B7E.ann) { X.a3 = 1; ev(g, { type: 'ev7eAnn', k: 'collapse', left: T.s3 - t }); }
  if (!X.col && t >= T.s3) collapse7e(g);
}
const brkIds7e = k => k === 's' ? ['sW', 'sE'] : ['nW', 'nE'];
// A Stage 2 meteor lands (impact7b): its wall section breaks
function breach7e(g, m) {
  const X = g.x7e; if (!X || X.col || X.br.includes(m.brk7)) return;
  X.br.push(m.brk7); X.brT = g.t; nav7e(g);
  g.shake = Math.max(g.shake || 0, 8);
  if (X.br.length === 2) { ev(g, { type: 'ev7eBreak', w: X.bk }); rushAll7e(g); }
}
// Stage 3: every wall falls (the rubble is flat; nothing is hurt by it)
function collapse7e(g) {
  const X = g.x7e; if (X.col) return;
  X.col = 1; X.colT = g.t; nav7e(g);
  for (const w of walls7e(MAP)) { const [a, b, c, d] = w.r, p = P((a + c) / 2, (b + d) / 2, 0); fxBoom(g, p.x, p.y, 36); }
  g.shake = Math.max(g.shake || 0, 9);
  ev(g, { type: 'ev7eCollapse' }); rushAll7e(g);
}
// Who walks into the fortress, and how (every B7E.tick s): through a gate, a breach (or over the fallen walls), by air, underground
function enter7e(g) {
  const X = g.x7e, F = MAP.citadel, gx = [F.c[0] - F.hx, F.c[0] + F.hx];
  for (const e of g.ents) {
    if (e.kind !== 'u' || e.hp <= 0 || e.side > 1) continue;
    const ins = inFort7e(MAP, e.u, e.v);
    if (e.in7 === undefined) { e.in7 = ins ? 1 : 0; if (ins) X.ent[e.side].other++; continue; } // made inside (a warp-in): counted apart
    if (ins && !e.in7) {
      const k = UDEF[e.type].air ? 'air' : e.bur || e.gone ? 'bur' : !X.col && gx.some(x => Math.abs(e.u - x) <= F.t + 30) && Math.abs(e.v - F.c[1]) <= F.gate + 25 ? 'gate' : 'breach';
      X.ent[e.side][k]++;
    }
    e.in7 = ins ? 1 : 0;
  }
}
// A node changed hands (updateNodes): the Vault's and the Gun's counts
function took7e(g, n, o) {
  const X = g.x7e; if (o === null) return;
  if (n.t7 === 'vault') { X.vc++; if (X.vf === null) X.vf = [o, Math.round(g.t)]; }
  if (n.t7 === 'gun' && n.fx7) { X.gc++; if (X.gf === null) X.gf = [o, Math.round(g.t)]; }
}
// Shuffle on The Citadel: a fixed node (the Gun, the Vault) keeps the layout's type
const fixed7e = n => n.fx7 ? (LAYOUT7A[MAP.id] || {})[id7(n)] || 'ref' : null;
// What the banners say (ev7bText on The Citadel)
function ev7eText(g, st) {
  const T = EV7B.T[MAP.id], X = g.x7e, M = EV7B.meteor, hq = 'Both HQs now take 25% more damage', side = X && X.bk === 's' ? 'south' : 'north';
  return ['', `Meteor storm in ${T.s1 - T.warn} s: meteors will fall across the battlefield, and later on the citadel's walls`, `Meteor storm: a meteor every ${M.every[0]} s. Watch the ground markers`, `The storm grows: a meteor every ${M.every[1]} s. The citadel's ${side} wall is broken: a second way in`, `Final stage: the citadel's walls have fallen. Meteors every ${M.every[2]} s, a giant one every ${M.big.every} s. ${hq}`][st] || '';
}
function ann7eText(e) {
  if (e.k === 'collapse') return `In ${Math.round(e.left)} s the citadel's walls collapse: the fortress opens on every side`;
  return `In ${Math.round(e.left)} s a giant meteor breaks the citadel's ${e.w === 's' ? 'south' : 'north'} wall: a second way in`;
}
/* ---- The AI on The Citadel ---- */
const gunN7e = g => g.nodes.find(n => n.fx7 && n.t7 === 'gun') || null;
const vaultN7e = g => g.nodes.find(n => n.t7 === 'vault') || null;
const open7e = g => !!(g.x7e && (g.x7e.col || g.x7e.br.length));
// An enemy-held Gun covering node n: the value a capture group there must add (ai7a)
function gunNear7e(g, s, n) {
  const G = gunN7e(g); if (!G || G.owner !== 1 - s || G.dm7) return 0;
  return Math.hypot(n.u - G.u, (n.v || 0) - G.v) <= gunR7(g) + 30 ? B7E.ai.gunV : 0; // v3.16 (b7f2): its range (gunR7)
}
// The attack lane (aiLanes3, a new base attack): the centre through the fortress or an outer lane. For the centre: holding the Gun,
// the walls broken, an aggressive personality, siege units (they outrange the Gun), an enemy Vault to take. Against: an enemy Gun
// behind standing walls, a cautious personality, a much stronger enemy army seen in the centre. An outer lane: the one with less of
// the enemy army in it (the default rule's pick when it is an outer lane).
function pick7e(g, s, army, en, k0) {
  const side = g.sides[s], G = gunN7e(g), V = vaultN7e(g), P = (side.persona && side.persona.kind) || '', myV = armyValue(army);
  let f = { aggressor: 1, boomer: 0.5, trickster: 0.5, economist: -0.5, turtle: -0.5 }[P] || 0;
  if (G && G.owner === s) f += 1.5; else if (G && G.owner === 1 - s) f -= open7e(g) ? 0.5 : 1.5;
  if (open7e(g)) f += 0.75;
  if (V && V.owner === 1 - s) f += 0.5;
  const sg = armyValue(army.filter(u => { const d = UDEF[u.type]; return d.minRange || d.siege || (d.range || 0) > gunR7(g); })); // v3.16 (b7f2): gunR7
  if (myV > 0 && sg / myV > 0.2) f += 0.75;
  if (en[1] > Math.max(myV, 1) * 1.3) f -= 1;
  const k = f > 0 ? 1 : k0 !== 1 ? k0 : en[0] <= en[2] ? 0 : 2;
  g.x7e.pick[s][k]++;
  return k;
}
// The gate siege: an attack down the centre into an enemy Gun behind standing walls masses outside the Gun's reach (u.c7e 'sg'), the
// ground army gathered, then goes in when it is gathered and stronger than the defenders it can see (or after B7E.ai.siegeMax s)
function siege7e(g, s, army, k) {
  const X = g.x7e, side = g.sides[s], G = gunN7e(g), F = MAP.citadel, dir = dirOf(s), S = side.sg7e;
  const on = k === 1 && G && G.owner === 1 - s && !open7e(g);
  const clear = () => { for (const u of army) if (u.c7e && u.c7e.k === 'sg') u.c7e = undefined; };
  if (!on) { if (S) side.sg7e = null; clear(); return; }
  if (S && S.at === side.stanceAt && S.go) { clear(); return; }
  const gx = F.c[0] - dir * F.hx, su = gx - dir * (gunR7(g) + 70); // v3.16 (b7f2): gunR7
  if (!S || S.at !== side.stanceAt) { side.sg7e = { at: side.stanceAt, t0: g.t, go: 0 }; X.sg[s]++; }
  const T = side.sg7e, ground = army.filter(u => !UDEF[u.type].air && !(u.c7e && u.c7e.k === 'in') && u.lane === 1 && (gx - u.u) * dir > 0);
  const near = ground.filter(u => Math.abs(u.u - su) <= B7E.ai.siegeR), v = armyValue(ground);
  const foes = armyValue(g.ents.filter(e => e.kind === 'u' && e.side === 1 - s && e.hp > 0 && inFort7e(MAP, e.u, e.v) && visibleTo(g, s, e)));
  if ((v > 0 && armyValue(near) >= v * B7E.ai.siegeGather && armyValue(near) >= foes * B7E.ai.siegeEdge + B7E.ai.gunV * 0.5) || g.t - T.t0 > B7E.ai.siegeMax) { T.go = 1; clear(); return; }
  for (const u of ground) u.c7e = { k: 'sg', u: su - dir * ((u.id % 5) * 14), v: ((u.id * 37) % 9 - 4) * 16 };
}
// Aircraft and Gorebores into the fortress (u.c7e 'in'): every B7E.ai.inEvery s while the enemy holds the Vault or the Gun behind
// standing walls (or stands on the Vault), a few of them (by personality) go to the Vault, over or under the walls, and fight there
function in7e(g, s, D, mine, theirs) {
  const side = g.sides[s], V = vaultN7e(g), G = gunN7e(g); if (!V) return;
  const live = mine.filter(u => u.c7e && u.c7e.k === 'in');
  const want = !open7e(g) && (V.owner === 1 - s || (G && G.owner === 1 - s) || V.c[1 - s] > 0);
  if (live.length && (!want || g.t > (side.in7e || 0) + B7E.ai.inDur)) { for (const u of live) u.c7e = undefined; return; }
  if (live.length || !want || D.label === 'Easy' || g.t - (side.in7e || -99) < B7E.ai.inEvery) return;
  const n = (B7E.ai.inAir[(side.persona && side.persona.kind) || 'economist'] || 2) + (D.label === 'Hard' ? 1 : 0);
  const busy = u => u.cl7 !== undefined || (side.raid && side.raid.ids.includes(u.id)) || capBusy(side, u.id) || u.id === side.scoutId;
  const air = mine.filter(u => UDEF[u.type].air && UDEF[u.type].weapon && !UDEF[u.type].support && !busy(u));
  const bur = mine.filter(u => UDEF[u.type].bore && !busy(u));
  const d0 = u => Math.hypot(u.u - V.u, u.v - V.v);
  const grp = [...air.sort((a, b) => d0(a) - d0(b) || a.id - b.id).slice(0, n), ...bur.sort((a, b) => d0(a) - d0(b) || a.id - b.id).slice(0, n)];
  if (!grp.length) return;
  side.in7e = g.t; g.x7e.inG[s]++;
  for (const u of grp) u.c7e = { k: 'in', u: V.u + ((u.id % 5) - 2) * 18, v: V.v + ((u.id % 3) - 1) * 20 };
}
// A breach or the collapse: each AI side sends a capture group for the Vault through it (ai7a's next pick, B7E.ai.rush s)
function rushAll7e(g) { for (let s = 0; s < 2; s++) if (!playerSide(g, s) && g.sides[s].persona) { g.x7e.rush[s]++; g.sides[s].rush7e = g.t + B7E.ai.rush; if (g.sides[s].cap7 && g.nodes[g.sides[s].cap7.node].t7 !== 'vault') { g.sides[s].cap7 = null; g.sides[s].cap7At = -99; } } }
const rush7e = (g, s, n) => g.x7e && g.sides[s].rush7e > g.t && (n.t7 === 'vault' || (n.t7 === 'gun' && n.fx7)) ? 2.5 : 1;
// Every lane decision on The Citadel (aiLanes3): the infiltration group
function ai7e(g, s, D, mine, theirs) { in7e(g, s, D, mine, theirs); }
// A unit with a Citadel move (an AI's: the gate siege, the infiltration): it goes there and fights what it can reach on the way
function move7e(g, u, d, best, dt, sp) {
  const C = u.c7e;
  if (C.k === 'sg' && g.sides[u.side].stance !== 'attack') { u.c7e = undefined; return false; } // the attack was called off
  if (C.k === 'in' && d.bore && !u.bur && g.t >= (u.surfT || 0) && g.t >= (u.burCd || 0) && Math.hypot(C.u - u.u, C.v - u.v) > 60) boreDig(g, u); // under the walls
  if (best && Math.hypot(best.u - u.u, best.v - u.v) <= (d.range || 0) + (best.half || 0) + 10 && !u.bur) return false; // in reach: its normal tick fires
  if (Math.hypot(C.u - u.u, C.v - u.v) > 10) { u.tgt = 0; u.chT = 0; if (d.air || u.bur) moveToward(u, d, C.u, C.v, dt, sp); else moveStraight(u, d, C.u, C.v, dt, sp); return true; }
  if (C.k === 'in' && u.bur) boreUp(u);
  if (C.k === 'in' && !best) { u.moving = false; return true; }
  if (C.k === 'sg') { u.moving = false; u.tgt = 0; u.chT = 0; return true; } // held at the siege spot until the push
  return false;
}
// The tick loop (fog-update): a burrowed unit on The Citadel moves on the grid without the walls (NAV.w7); its path is planned again
// whenever it goes down or comes up. Returns the grid to put back after its tick, or null
function bur7e(e) {
  if (!!e.bur !== !!e.nb7) { e.nav = undefined; e.nb7 = e.bur ? 1 : 0; }
  if (!e.bur || !NAV.w7 || !NAV.on) return null;
  const b = NAV.b; NAV.b = NAV.w7; return b;
}
