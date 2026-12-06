/* ---------- Batch 7c (v3.10, docs/MAPS.md "7c", docs/BALANCE_AUDIT.md section 23): Rift Canyon, rockslides, fairer meteors ----------
   One switch, REWORK.b7c (rwB7c), stored per game in g.rw, on by default, with a Test Range switch ("Batch 7c canyon"). Off: v3.09
   exactly (FP_V309): Rift Canyon is never listed and can't be played (newGame refuses it), meteors are 7b2's 50 + 8%, and nothing
   below runs (g.x7b of a rockslide map exists only on Rift Canyon, which only exists with b7c on).
   On:
   - Meteors (Classic's event, impact7b through meteorHit7b2): B7C.meteor.flat + B7C.meteor.pct of the unit's max health (40 + 12%),
     still past shields; the giant meteor the same over its bigger radius.
   - Rift Canyon (src/sim/maps-riftcanyon.js): two lanes, the Rim (index 0, long and wide) and the Floor (index 1, short, narrow, two
     chokes and a narrow middle), a canyon wall between them open at two burrow passages, each one navigation cell wide (single
     file). A ground unit inside a passage (pass7c) moves at B7C.pass.slow (half) speed, a burrowed one (a Gorebore or Ruinmaw
     underground, u.bur) at full speed; aircraft fly over. Moves need nothing new: a tap in the other lane plans a path (NAV) through
     the nearest open passage; Attack and the lane picker treat the lanes as on any lane map.
   - Its node layout (LAYOUT7A.riftcanyon): each side's Refinery, a Spring behind its Floor choke, a Relay at the Rim mouth of its
     passage and a Watchtower on the Rim above the Floor's middle; the shared Supply Cache in the Floor's narrowest spot. Shuffle
     works as on every map (7a's rules).
   - Rockslides (EV7B.T.riftcanyon, the 7b framework: banners, countdown, Stage 3 HQ damage, the 30:00 Draw): rockfalls at the
     chokes, the middle and the passages (rock7c), one every B7C.rock.every[stage] s, each with a ground marker warn s ahead and the
     meteor formula (rock7: past shields, units only). Slides (slide7c) drop rubble piles (X.rb) that close the ground under them
     (nav7c marks them on the navigation grid): Stage 2 a big pile in one passage (rolled) and a normal pile in one Floor choke
     (rolled), each announced B7C.ann s ahead; Stage 3 the other passage and a big pile on the Floor's middle (the Supply Cache's
     spot); in Stage 3 a cleared slide spot slides again B7C.pile.redrop s after it was cleared. A pile has health (B7C.pile.hp:
     about 15 s for ten Marines; a big one twice that); any unit with a ground weapon can hit it (rub7c): a player's units told to
     (a tap on the pile: the 'clear' order), units on Attack whose lane ahead it blocks (a player's always; an AI's when going
     around would cost more than B7C.ai.detour s), never units on Hold. A node under a pile is dormant (7b's n.dm7) until cleared.
     Rubble never lands on an HQ, a building, a pad, a base or a side's closest Refinery (rubOk7c).
   - The AI (ai7c, aiLanes): enemies placed by lane on true depth; the attack lane weighs the Rim (safe, slow) against the Floor
     (fast, chokes) by personality and army (pick7c); a flank group (Bloomhost burrowers first) takes the other lane through a
     passage once the army is past its own passage (flank7c); the existing reinforcement shift crosses through the passages; rubble
     cleared or gone around (the 20 s rule); units leave a passage that is about to be buried; rockfall markers dodged as meteors.
   Counters for the reports in g.x7b: cx (passage crossings per side, burrowed ones apart), clr (piles cleared), rbD (damage to
   rubble), use (unit-seconds on the Rim and the Floor), pick (attack lanes picked), fl (flank groups). */
REWORK.b7c = true; RW_KEYS.push('b7c');
const rwB7c = g => !!(g && g.rw && g.rw.b7c);
const B7C = {
  meteor: { flat: 40, pct: 0.12 },
  rock: { every: [8, 5, 3], warn: 2.5, r: 40, spread: 26 },
  ann: 30,
  pile: { hp: 675, big: 2, r: { pass: 75, choke: 45, mid: 80 }, redrop: 60, near: 260, reach: 16 },
  pass: { slow: 0.5, half: 22, pad: 12 },
  ai: { detour: 20, flank: { Hard: 0.25, Normal: 0.15, Easy: 0 }, flankBh: 0.1, flankMin: 1200, out: 12 },
};
EV7B.T.riftcanyon = { kind: 'rock', name: 'Rockslides', warn: 855, s1: 900, s2: 1140, s3: 1380 }; // Warning 14:15, Stage 1 15:00, Stage 2 19:00, Stage 3 23:00
LAYOUT7A.riftcanyon = { wr: 'ref', er: 'ref', c: 'cache', ws: 'spring', es: 'spring', wy: 'relay', ey: 'relay', wt: 'tower', et: 'tower' };
DMG.rock7 = { light: 1, heavy: 1, vehicle: 1, air: 1, building: 0 }; // a rockfall or a slide: units only (aircraft too), past shields (damage1)
const R7C = { on: false, slow: 0.5 }; // slow (v3.11): a passage's speed this game (b7d: 75%, two abreast) // this tick's game is a rockslide map (update; moveToward reads it)
const FLOOR7C = 1, RIM7C = 0;
const rock7c = g => !!(g && g.x7b && g.x7b.m === 'rock');
const rockHit7c = (g, e) => B7C.meteor.flat + B7C.meteor.pct * e.maxHp;
// The passage (index) a point stands in, or -1
function pass7c(u, v) {
  const C = MAP.canyon; if (!C) return -1;
  for (let k = 0; k < C.pass.length; k++) { const P = C.pass[k]; if (Math.abs(u - P.x) <= B7C.pass.half && v >= P.y0 - B7C.pass.pad && v <= P.y1 + B7C.pass.pad) return k; }
  return -1;
}
// The event's spots: the passages, the chokes and the middle (k: p0 p1 c0 c1 m)
function spots7c() {
  const C = MAP.canyon; if (!C) return [];
  return [...C.pass.map((P, k) => ({ k: 'p' + k, kind: 'pass', u: P.x, v: (P.y0 + P.y1) / 2 })), ...C.chokes.map((p, k) => ({ k: 'c' + k, kind: 'choke', u: p[0], v: p[1] })), { k: 'm', kind: 'mid', u: C.mid[0], v: C.mid[1] }];
}
const spot7c = k => spots7c().find(p => p.k === k);
// At setup7b on a rockslide map: the event's own state
function setup7c(g) {
  const X = g.x7b;
  if (rwB7d(g)) X.flR = [0, 0]; // v3.11 (b7d): flank units that crossed into the other lane
  Object.assign(X, { rb: [], sl: {}, ann: [], pn: 0, cx: [{ n: 0, b: 0 }, { n: 0, b: 0 }], clr: [0, 0], rbD: [0, 0], use: [[0, 0], [0, 0]], pick: [[0, 0], [0, 0]], fl: [0, 0], aiR: [{}, {}], ut: 0 });
}
// Rubble may land here: never on an HQ, a building, a pad, inside a base (an HQ's cover) or on a side's closest Refinery
function rubOk7c(g, u, v, r) {
  for (let s = 0; s < 2; s++) {
    const B = MAP.bases[s];
    if (Math.hypot(u - B.hq[0], v - B.hq[1]) < EV7B.meteor.cover + r) return false;
    for (const p of [...B.pads, B.sigPad]) if (Math.hypot(u - p[0], v - p[1]) < r + 40) return false;
    const n = homeRef7b(g, s); if (n && Math.hypot(u - n.u, v - (n.v || 0)) < (n.r || NODE_R) + EV7B.keep + r) return false;
  }
  for (const e of g.ents) if (e.kind === 'b' && Math.hypot(u - e.u, v - e.v) < r + e.half) return false;
  for (const n of g.nodes) if (n.pads && n.pads.some(p => Math.hypot(u - p[0], v - p[1]) < r + 40)) return false;
  return true;
}
// Once a tick on a rockslide map (update7b): the navigation grid, announcements, slides, re-slides, rockfalls, crossings, use
function rock7cTick(g, T, t, st, dt) {
  const X = g.x7b;
  nav7c(g);
  if (!X.a2 && t >= T.s2 - B7C.ann) { X.a2 = 1; X.p1 = rnd7b(X) < 0.5 ? 0 : 1; X.c1 = rnd7b(X) < 0.5 ? 0 : 1; ann7c(g, ['p' + X.p1, 'c' + X.c1], T.s2, 2); }
  if (!X.d2 && t >= T.s2) { X.d2 = 1; slide7c(g, 'p' + X.p1, true); slide7c(g, 'c' + X.c1, false); }
  if (!X.a3 && t >= T.s3 - B7C.ann) { X.a3 = 1; ann7c(g, ['p' + (1 - X.p1), 'm'], T.s3, 3); }
  if (!X.d3 && t >= T.s3) { X.d3 = 1; slide7c(g, 'p' + (1 - X.p1), true); slide7c(g, 'm', true); }
  if (st >= 4) for (const k in X.sl) { const S = X.sl[k]; if (S.c != null && !X.rb.some(p => p.k === k) && t >= Math.max(S.c, T.s3) + B7C.pile.redrop) slide7c(g, k, S.big); }
  X.ann = X.ann.filter(a => a.at > t);
  if (st >= 2) {
    if (X.nm === undefined) X.nm = Math.max(T.s1, t);
    while (t >= X.nm) { rockfall7c(g, t); X.nm += B7C.rock.every[Math.min(2, Math.max(0, st7b(T, X.nm) - 2))]; }
  }
  if (X.mt.length && X.mt.some(m => t >= m.t)) { const hit = X.mt.filter(m => t >= m.t); X.mt = X.mt.filter(m => t < m.t); for (const m of hit) impact7c(g, m); }
  if (X.dg.length) dodge7b(g);
  // crossings (a ground unit that enters a passage on one side of the wall and leaves on the other) and Rim/Floor use (each second)
  const C = MAP.canyon, sec = Math.floor(g.t) !== Math.floor(g.t - dt);
  for (const e of g.ents) {
    if (e.kind !== 'u' || e.hp <= 0 || e.side > 1 || UDEF[e.type].air) continue;
    const k = pass7c(e.u, e.v);
    if (k >= 0) { if (!e.ps7) { const P = C.pass[k]; e.ps7 = [k, e.v < (P.y0 + P.y1) / 2 ? -1 : 1]; } }
    else if (e.ps7) { const P = C.pass[e.ps7[0]], sg = e.v < (P.y0 + P.y1) / 2 ? -1 : 1; if (sg !== e.ps7[1]) { X.cx[e.side].n++; if (e.bur) X.cx[e.side].b++; if (e.fl7 !== undefined && X.flR) X.flR[e.side]++; /* v3.11 (b7d): a flank unit that reached the other lane */ } e.ps7 = undefined; }
    if (sec && e.u > 620 && e.u < L - 620 && MAP_LANED) X.use[e.side][laneOfPt(e.u, e.v)]++;
  }
}
// An announcement: the spots that slide at time at (the banner says where; the AI reads it)
function ann7c(g, ks, at, stage) {
  const X = g.x7b; X.ann.push({ ks, at });
  ev(g, { type: 'ev7cAnn', ks, at, stage, left: at - te7b(g) });
}
// A slide: a rubble pile at spot k (big: twice the health); units under it are hit (the rockfall formula) and pushed out (navEject)
function slide7c(g, k, big) {
  const X = g.x7b, S = spot7c(k); if (!S || X.rb.some(p => p.k === k)) return null;
  const r = B7C.pile.r[S.kind];
  if (!rubOk7c(g, S.u, S.v, r)) return null;
  const hp = B7C.pile.hp * (big ? B7C.pile.big : 1);
  const p = { i: ++X.pn, k, kind: S.kind, u: S.u, v: S.v, r, hp, max: hp, big: big ? 1 : 0, t: g.t, dm: [0, 0] };
  X.rb.push(p); X.sl[k] = { big: p.big, c: null, n: ((X.sl[k] && X.sl[k].n) || 0) + 1 };
  const w = P(p.u, p.v, 0); fxBoom(g, w.x, w.y, big ? 90 : 60); g.shake = Math.max(g.shake || 0, big ? 7 : 4);
  for (const e of g.ents.slice()) if (e.kind === 'u' && e.hp > 0 && e.side <= 1 && !e.gone && Math.hypot(e.u - p.u, e.v - p.v) <= r) hurt7b(g, e, rwB7d(g) ? met7d(g, false) : rockHit7c(g, e), 'rock7'); // v3.11 (b7d): 35% of each pool
  nav7c(g);
  ev(g, { type: 'ev7cPile', k, kind: S.kind, big: !!big, u: p.u, v: p.v });
  return p;
}
// A pile's health falls: by a unit of side s (or a test). Cleared: gone, the spot remembers when (Stage 3's re-slide)
function hitPile7c(g, p, amt, s) {
  const X = g.x7b; if (p.hp <= 0) return;
  const a = Math.min(p.hp, amt); p.hp -= a; if (s === 0 || s === 1) { p.dm[s] += a; X.rbD[s] += a; } p.hT = g.t;
  if (p.hp > 0) return;
  X.rb = X.rb.filter(q => q !== p);
  if (X.sl[p.k]) X.sl[p.k].c = g.t;
  const by = p.dm[0] === p.dm[1] ? -1 : p.dm[0] > p.dm[1] ? 0 : 1; if (by >= 0) X.clr[by]++;
  for (const e of g.ents) if (e.rb7 === p.i) e.rb7 = 0;
  nav7c(g);
  const w = P(p.u, p.v, 0); fxBoom(g, w.x, w.y, 40);
  ev(g, { type: 'ev7cClear', k: p.k, kind: p.kind, side: by, u: p.u, v: p.v });
}
// The navigation grid follows the piles: the map's own grid (kept once per map) plus every pile's cells; paths re-planned
function nav7c(g) {
  if (!NAV.on || !NAV.b) return;
  if (NAV.b0m !== MAP || !NAV.b0 || NAV.b0.length !== NAV.b.length) { NAV.b0 = NAV.b.slice(); NAV.b0m = MAP; NAV.rk = ''; }
  const X = g.x7b, key = X.rb.map(p => p.k + ':' + p.r).join();
  if (key === NAV.rk) return;
  NAV.rk = key; NAV.b.set(NAV.b0);
  const C = NAV.cell;
  for (const p of X.rb) for (let j = 0; j < NAV.ny; j++) for (let i = 0; i < NAV.nx; i++) { const x = (i + 0.5) * C, y = NAV.y0 + (j + 0.5) * C; if (Math.hypot(x - p.u, y - p.v) <= p.r) NAV.b[j * NAV.nx + i] = 1; }
  for (const e of g.ents) if (e.nav) e.nav = undefined;
  nodes7c(g);
}
// A node under a pile is dormant (7b's n.dm7; its holder kept) until the pile is cleared
function nodes7c(g) {
  for (const n of g.nodes) {
    const h = g.x7b.rb.some(p => Math.hypot(n.u - p.u, (n.v || 0) - p.v) <= p.r);
    if (h && !n.dm7) { n.dm7 = 1; n.dmO = n.owner; n.owner = null; ev(g, { type: 'ev7bNode', n: n.id, on: 0 }); }
    else if (!h && n.dm7) { n.owner = n.dmO === undefined ? null : n.dmO; delete n.dm7; delete n.dmO; ev(g, { type: 'ev7bNode', n: n.id, on: 1 }); }
  }
}
// A node that is buried, or will be within the announcement's lead (the AI drops it)
function doom7c(g, n) {
  const X = g.x7b; if (n.dm7) return true;
  for (const a of X.ann) for (const k of a.ks) { const S = spot7c(k); if (S && Math.hypot(n.u - S.u, (n.v || 0) - S.v) <= B7C.pile.r[S.kind]) return true; }
  return false;
}
// A rockfall: a marker on one of the spots (a little off its centre), then the hit
function rockfall7c(g, t) {
  const X = g.x7b, R = B7C.rock, S = spots7c(), sp = S[Math.min(S.length - 1, Math.floor(rnd7b(X) * S.length))];
  const u = sp.u + (rnd7b(X) * 2 - 1) * R.spread, v = sp.v + (rnd7b(X) * 2 - 1) * R.spread;
  X.nmet = (X.nmet || 0) + 1;
  const m = { i: X.nmet, u, v, r: R.r, t: t + R.warn, w: R.warn, rk: 1 };
  X.mt.push(m);
  ev(g, { type: 'ev7cRock', u, v, r: R.r });
  for (let s = 0; s < 2; s++) if (!playerSide(g, s) && g.sides[s].persona) { // an AI sees the marker and decides (by difficulty) whether its group moves off it
    const D = aiDiff(g, s).label, A = EV7B.ai;
    if (rnd7b(X, 'ra') < (A.dodge[D] ?? 1)) X.dg.push({ s, i: m.i, at: g.t + (A.delay[D] ?? 1) });
  }
}
function impact7c(g, m) {
  const w = P(m.u, m.v, 0);
  fxBoom(g, w.x, w.y, 40); g.shake = Math.max(g.shake || 0, 3);
  for (const e of g.ents.slice()) {
    if (e.kind !== 'u' || e.hp <= 0 || e.side > 1 || e.gone) continue;
    if (Math.hypot(e.u - m.u, e.v - m.v) > m.r) continue;
    hurt7b(g, e, rwB7d(g) ? met7d(g, false) : rockHit7c(g, e), 'rock7'); // v3.11 (b7d): 35% of each pool
  }
  ev(g, { type: 'ev7cImpact', u: m.u, v: m.v, r: m.r });
}
// A pile that blocks a unit's lane ahead (the Floor's chokes and middle; the passages block no lane): within B7C.pile.near ahead
function block7c(g, u) {
  if (u.lane !== FLOOR7C) return null;
  const dir = dirOf(u.side);
  for (const p of g.x7b.rb) {
    if (p.kind === 'pass') continue;
    const a = (p.u - u.u) * dir; if (a < -p.r || a > p.r + B7C.pile.near) continue;
    if (Math.abs(u.v - p.v) > 110) continue;
    return p;
  }
  return null;
}
// The unit's tick (updateUnit, after the event's group moves): clearing rubble. A 'clear' order (the player's tap on a pile) or a
// unit on Attack whose lane ahead is blocked (an AI's only where its side chose to clear, ai7c); never on Hold. Returns true when
// it handled the tick (walking to the pile or hitting it).
function rub7c(g, u, d, st, best, side, dt, sp) {
  const X = g.x7b; let p = null;
  const ord = u.po && u.po.o === 'clear';
  if (ord) { p = X.rb.find(q => q.i === u.po.id); if (!p) { ctlHold(u, u.u, u.v); return false; } }
  else {
    if (st !== 'attack' || best) { if (u.rb7) u.rb7 = 0; return false; }
    p = u.rb7 ? X.rb.find(q => q.i === u.rb7) : null;
    if (!p) { p = block7c(g, u); if (p && !side.direct && X.aiR[u.side][p.i] !== 'clear') p = null; }
    if (!p) { u.rb7 = 0; return false; }
    u.rb7 = p.i;
  }
  if (!d.weapon || d.hitsGround === false || !(d.dmg > 0)) return false;
  const dx = u.u - p.u, dv = u.v - p.v, dd = Math.hypot(dx, dv) || 1, reach = Math.max(d.range || 0, B7C.pile.reach);
  u.tgt = 0; u.chT = 0;
  if (dd - p.r > reach) { // to the near side of the pile
    const k = p.r + Math.min(reach * 0.8, 70);
    moveToward(u, d, p.u + dx / dd * k, p.v + dv / dd * k, dt, sp);
    return true;
  }
  u.moving = false; if (Math.abs(dx) > 1) u.face = dx < 0 ? 1 : -1;
  if (u.cd <= 0) {
    const m = (DMG[d.weapon] && DMG[d.weapon].building) || 0.5;
    hitPile7c(g, p, d.dmg * Math.max(0.25, m) * outMul(g, u), u.side); u.cd = d.cd; u.rbF = g.t; u.recoil = 1;
  }
  return true;
}
// The player's 'clear' order (command): the selection walks to the pile and hits it until it is gone, then holds
function clear7c(g, s, us, id) {
  const X = g.x7b, p = X && X.rb ? X.rb.find(q => q.i === id) : null;
  if (!p) return { ok: false, msg: 'No rubble there' };
  for (const e of us) { e.po = { o: 'clear', id: p.i, u: p.u, v: p.v }; e.holdU = undefined; e.holdV = undefined; }
  const n = us.length;
  return { ok: true, n, msg: `${n} unit${n === 1 ? '' : 's'}: clearing the rubble` };
}
// The pile at a point (the UI's tap), or null
const pileAt7c = (g, u, v, pad = 0) => rock7c(g) ? g.x7b.rb.find(p => Math.hypot(u - p.u, v - p.v) <= p.r + pad) || null : null;
// The lane picker (laneState7b; the UI only): 0 clear, 1 a warning (a slide announced on the Floor), 2 closed (a pile across the
// Floor). The Rim never gets rubble; a buried passage closes neither lane
function laneState7c(g, k) {
  const X = g.x7b; if (k !== FLOOR7C) return 0;
  if (X.rb.some(p => p.kind !== 'pass')) return 2;
  if (X.ann.some(a => a.ks.some(q => q[0] !== 'p'))) return 1;
  return 0;
}
// What the banners say
function ev7cText(g, st) {
  const hq = 'Both HQs now take 25% more damage', T = EV7B.T[MAP.id];
  return ['', `Rockslides in ${T.s1 - T.warn} s: rocks will fall at the chokes and the passages`, `Rockslides: rocks fall at the chokes and passages every ${B7C.rock.every[0]} s. Watch the ground markers`, `The slides grow: a rock every ${B7C.rock.every[1]} s. Clear rubble by attacking it`, `Final stage: rocks every ${B7C.rock.every[2]} s, cleared rubble slides again. ${hq}`][st] || '';
}
const spotName7c = k => k === 'm' ? 'the middle of the Floor' : k[0] === 'p' ? `the ${k === 'p0' ? 'west' : 'east'} passage` : `the ${k === 'c0' ? 'west' : 'east'} Floor choke`;
function ann7cText(e) { return `Rockslide in ${Math.round(e.left)} s: ${e.ks.map(spotName7c).join(' and ')} will be buried`; }
/* ---- The AI on Rift Canyon (aiLanes calls these; nothing runs on any other map) ---- */
// The lane a base attack takes: where the enemy army is when it is clearly in one lane; else the Floor (fast, chokes) for a Boomer
// or a small army, the Rim (safe, slow) for a Turtle or Economist, a big army or a siege-heavy one; the Rim while the side
// chose to go around its rubble, the Floor while it chose to clear it
function pick7c(g, s, army, en) {
  const X = g.x7b, side = g.sides[s];
  let k;
  if (Math.max(en[0], en[1]) > 0 && Math.abs(en[0] - en[1]) > 250) k = en[0] > en[1] ? RIM7C : FLOOR7C;
  else {
    const P = (side.persona && side.persona.kind) || '', myV = armyValue(army);
    let f = { boomer: 1, aggressor: 1, turtle: -1, economist: -0.5 }[P] || 0;
    if (myV < 1500) f += 0.5; else if (myV > 3000) f -= 1;
    const sg = armyValue(army.filter(u => { const d = UDEF[u.type]; return d.minRange || d.siege || d.range >= 200; }));
    if (myV > 0 && sg / myV > 0.25) f -= 0.5;
    k = f > 0 ? FLOOR7C : RIM7C;
  }
  const R = Object.values(X.aiR[s]);
  if (R.includes('go')) k = RIM7C; else if (R.includes('clear')) k = FLOOR7C; // going around: the Rim; clearing: the Floor, where the rubble is
  return k;
}
// A flank group: once the army has passed its own passage, a share of it (Bloomhost burrowers first, then the fastest) takes the
// other lane through a passage. Its units keep that lane for this attack (u.fl7: the attack's start)
function flank7c(g, s, D, army, k) {
  const X = g.x7b, side = g.sides[s], LA = side.la, sh = (B7C.ai.flank[D.label] || 0) + (facOf(side.faction) === 'bloomhost' ? B7C.ai.flankBh : 0);
  const j = 1 - k, fl = army.filter(u => u.fl7 === side.stanceAt && u.hp > 0);
  for (const u of fl) u.lane = j;
  if (LA.fl7 === side.stanceAt || !(sh > 0) || D.label === 'Easy') return;
  const myV = armyValue(army); if (myV < B7C.ai.flankMin) return;
  const C = MAP.canyon, own = C.pass[s === 0 ? 0 : 1], dir = dirOf(s);
  const open = C.pass.filter((P, q) => !X.rb.some(p => p.k === 'p' + q) && !X.ann.some(a => a.ks.includes('p' + q)));
  if (!open.length) return;
  const ground = army.filter(u => !UDEF[u.type].air), xs = ground.map(u => u.u).sort((a, b) => a - b);
  if (!xs.length || dir * (xs[xs.length >> 1] - own.x) < 40) return;
  const bur = u => { const d = UDEF[u.type]; return d.bore || d.tunnel; };
  const pool = ground.filter(u => !UDEF[u.type].siege && !UDEF[u.type].support).sort((a, b) => (facOf(side.faction) === 'bloomhost' ? (bur(b) ? 1 : 0) - (bur(a) ? 1 : 0) : 0) || rwD(g, b.type).speed - rwD(g, a.type).speed || a.id - b.id);
  let v = 0; const want = myV * sh;
  for (const u of pool) { if (v >= want) break; u.fl7 = side.stanceAt; u.lane = j; v += armyValue([u]); }
  LA.fl7 = side.stanceAt; X.fl[s]++;
}
// Every lane decision (aiLanes, every LANE_AI.every s): rubble across the Floor ahead of its army (clear it when going around costs
// more than B7C.ai.detour s, else take the Rim), units leaving a passage about to be buried
function ai7c(g, s, D, army) {
  const X = g.x7b, side = g.sides[s], dir = dirOf(s), R = X.aiR[s];
  for (const id in R) if (!X.rb.some(p => p.i === +id)) delete R[id];
  for (const p of X.rb) {
    if (p.kind === 'pass' || R[p.i]) continue;
    const grp = army.filter(u => !UDEF[u.type].air && u.lane === FLOOR7C && (p.u - u.u) * dir > 0 && (p.u - u.u) * dir < 700);
    if (grp.length < 2) continue;
    let cu = 0, cv = 0; for (const u of grp) { cu += u.u; cv += u.v; } cu /= grp.length; cv /= grp.length;
    const tu = p.u + dir * (p.r + 80), tv = p.v, path = NAV.on ? navPath(cu, cv, tu, tv) : null;
    const spd = rwB7d(g) ? B7D.ai.spd : grp.map(u => rwD(g, u.type).speed).sort((a, b) => a - b)[grp.length >> 1] || 30; // v3.11 (b7d): the way around priced at one speed for every faction
    let len = 0, slow = 0; if (path) { let a = [cu, cv]; for (const q of path) { const l = Math.hypot(q[0] - a[0], q[1] - a[1]); len += l; if (pass7c(q[0], q[1]) >= 0) slow += l; a = q; } }
    const extra = path ? (len + slow * (1 / R7C.slow - 1) - Math.hypot(tu - cu, tv - cv)) / spd : 1e9;
    R[p.i] = extra > B7C.ai.detour ? 'clear' : 'go';
    if (R[p.i] === 'go') for (const u of grp) u.lane = RIM7C;
  }
  // a passage about to be buried: its units walk out to the nearer mouth (after the reaction time)
  if (X.ann.length) {
    const dl = EV7B.ai.delay[D.label] ?? 1;
    for (const a of X.ann) for (const k of a.ks) {
      if (k[0] !== 'p') continue;
      const P = MAP.canyon.pass[+k[1]], mid = (P.y0 + P.y1) / 2;
      for (const u of army) if (!u.ex7 && pass7c(u.u, u.v) === +k[1]) { u.ex7 = { u: P.x, v: u.v < mid ? P.y0 - 30 : P.y1 + 30, t: g.t + B7C.ai.out, at: g.t + dl }; (side.x7 || (side.x7 = { dodge: 0, out: 0 })).out++; }
    }
  }
}
