/* ---------- Batch 7a (v3.07, docs/MAPS.md, docs/FACTION_REWORK.md "Batch 7a"): node types, the shuffle option, the swarm's second ring ----------
   v3.09 (batch 7b2): permanent. The switch, its old code paths and its Test Range toggle are gone; "Off" below is history.
   Two switches, stored per game in g.rw, on by default, with Test Range switches ("Batch 7a nodes", "Batch 7a swarm ring"). Both off:
   v3.06 exactly (nothing below runs, no new key is written or saved: g.n7 and every node's t7 exist only with b7a on).
   REWORK.b7a (rwB7a): every field node that paid income (and Classic's four new flank nodes, b7a only) is one of seven types (N7),
   laid out per map (LAYOUT7A, mirrored; each side's nearest node a Refinery) or, with "Shuffle nodes" at match setup (opts.shuffle7),
   rolled per match (shuffle7a). Capture works as before (contested: paused) at N7[t].cap × T (T: one unit takes a neutral node in
   12.5 s). A map's watchtowers are Watchtowers (their own sight, 0.75 T). Forward pads, repair depots and relics are unchanged.
     Refinery     income as before (NODE_INC × the node's yield); every other lasting type pays N7[t].inc of it (0.5: the one node-number
                  change after the self-play, docs/BALANCE_AUDIT.md section 20), a Supply Cache nothing
     Watchtower   its holder sees N7.tower.sight around it (fog of war)
     Forge        its holder's production (training queues) runs N7.forge.prod × as fast; two Forges don't stack
     Relay        a forward reinforcement point, by faction: Axiarch warp-ins at it (N7.relay.warp s longer), the Bloomhost Tunnel
                  order exits there (no eruption; held nodes already grow creep), Last Fist production drops there by pod after
                  N7.relay.pod s with a marker on the ground
     Spring       its holder's units within N7.spring.r heal N7.spring.heal of their health a second (the larger of it and any other heal)
     Gun          a cannon that fires for its holder (N7.gun: range, damage, every cd s; ground units only); never destroyed
     Supply Cache pays N7.cache.c credits and N7.cache.e energy (× the scarce condition) once, to whoever takes it first; then depleted
   The AI (ai7a, src/sim/ai.js calls it): node values by personality (VAL7), a capture group (side.cap7), Relays by faction, defending
   its long captures and punishing an enemy standing on a Supply Cache; its signature building rolled per personality, map and match
   (sig7a, every difficulty). Per-side counters for the reports: side.n7s.
   REWORK.b7ring (rwB7ring, acts only with 6k's contact spots): Skitterlings and Mites attacking a large or huge ground unit also strike
   from the second ring of contact spots (ring 1), as a swarm climbing over the first; 6k's settling and spacing are kept. */
const N7 = {
  ref: { name: 'Refinery', cap: 1, inc: 1, icon: '◆' },
  tower: { name: 'Watchtower', cap: 0.75, inc: 0.5, sight: 350, icon: '👁' },
  forge: { name: 'Forge', cap: 1.5, inc: 0.5, prod: 1.15, icon: '⚒' },
  relay: { name: 'Relay', cap: 1.5, inc: 0.5, warp: 2, pod: 4, icon: '⇣' },
  spring: { name: 'Spring', cap: 1, inc: 0.5, r: 100, heal: 0.02, icon: '✚' },
  gun: { name: 'Gun Emplacement', cap: 2, inc: 0.5, range: 200, dmg: 40, cd: 2, icon: '✛' },
  cache: { name: 'Supply Cache', cap: 3, inc: 0, c: 300, e: 100, icon: '▣' },
};
const N7_KEYS = ['ref', 'tower', 'forge', 'relay', 'spring', 'gun', 'cache'];
const CAP7_T = 100 / 8; // T: one unit takes a neutral node in 12.5 s (progress 100 at 8 a second, updateNodes)
DMG.gun7 = { light: 1, heavy: 1, vehicle: 1, air: 0, building: 0 }; // the Gun Emplacement's shell: its full damage to any ground unit
// Classic's flank nodes (b7a only): two mirrored pairs off the lane's centre line, taken on true distance (n.x7). Classic's three
// nodes cover the lane's whole depth (strips), so a mix of four types needs nodes beside the line.
const X7_CLASSIC = [
  { id: 'nw', name: 'north-west flank', at: [765, -85], r: 40 }, { id: 'ne', name: 'north-east flank', at: [935, -85], r: 40 },
  { id: 'sw', name: 'south-west flank', at: [765, 85], r: 40 }, { id: 'se', name: 'south-east flank', at: [935, 85], r: 40 },
];
// The hand-made layouts (map node id → type), mirrored; each side's nearest typed node a Refinery
const LAYOUT7A = {
  classic: { west: 'ref', east: 'ref', centre: 'spring', nw: 'forge', ne: 'forge', sw: 'cache', se: 'cache' },
  twolane: { wn: 'ref', en: 'ref', ws: 'relay', es: 'relay', c: 'gun', tn: 'tower', ts: 'tower' },
  threelane: { wn: 'ref', en: 'ref', wc: 'forge', ec: 'forge', ws: 'relay', es: 'relay', c: 'cache', tn: 'tower', ts: 'tower' },
};
// Shuffle: the weights a slot rolls from (one slot: a mirrored pair, or a node that is its own mirror image)
const SHUF7 = { w: { ref: 2, tower: 1, forge: 1, relay: 1, spring: 1, gun: 1, cache: 1 } };
const rng7 = seed => { let a = seed | 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }; // its own stream (mulberry32): the match's streams are untouched
const id7 = n => n.x7 ? X7_CLASSIC[n.x7 - 1].id : MAP.nodes[n.id].id; // a node's map id
const name7 = n => n.x7 ? X7_CLASSIC[n.x7 - 1].name : NODE_NAME[n.id] || '';
// The typed slots of this match's map: [[node, mirror image node], ...], the self-mirrored ones once
function slots7(g) {
  const pool = g.nodes.filter(n => n.t7 !== undefined && n.type !== 'watchtower'), W = MAP.size.w, out = [], seen = new Set();
  const at = n => [n.u, n.v || 0];
  for (const n of pool) {
    if (seen.has(n)) continue;
    const [x, y] = at(n), img = pool.find(o => Math.abs(o.u - (W - x)) < 1e-6 && Math.abs((o.v || 0) - y) < 1e-6) || n;
    seen.add(n); seen.add(img); out.push(img === n ? [n] : [n, img]);
  }
  return out;
}
// Each side's nearest typed node (to its HQ): always a Refinery
function home7(g) { const out = []; for (let s = 0; s < 2; s++) { const [hx, hy] = MAP.bases[s].hq; let best = null, bd = 1e9; for (const n of g.nodes) if (n.t7 !== undefined && n.type !== 'watchtower') { const d = Math.hypot(n.u - hx, (n.v || 0) - hy); if (d < bd - 1e-9) { bd = d; best = n; } } out.push(best); } return out; }
const centre7 = n => Math.abs(n.u - MAP.size.w / 2) < 1 && Math.abs(n.v || 0) < 1; // the map's centre node (richCenter keeps it a Refinery)
// At newGame (after the conditions): types for this match's nodes
function setup7a(g, opts) {
  
  if (MAP.id === 'classic') X7_CLASSIC.forEach((x, k) => g.nodes.push({ id: g.nodes.length, u: x.at[0], v: x.at[1], prog: 0, owner: null, c: [0, 0], r: x.r, x7: k + 1 }));
  for (const n of g.nodes) if (!n.type) n.t7 = 'ref'; else if (n.type === 'watchtower') n.t7 = 'tower';
  const sh = !!(opts && opts.shuffle7), L7 = LAYOUT7A[MAP.id];
  if (sh) shuffle7a(g);
  else if (L7) for (const n of g.nodes) if (n.t7 !== undefined && n.type !== 'watchtower') n.t7 = L7[id7(n)] || 'ref';
  if (hasCond(g, 'richCenter')) for (const n of g.nodes) if (n.t7 !== undefined && centre7(n)) n.t7 = 'ref'; // the rich centre stays a rich Refinery
  for (const n of g.nodes) if (n.t7 === 'tower') n.sight = Math.max(n.sight || 0, N7.tower.sight);
  g.n7 = { sh: sh ? 1 : 0 };
  for (const sd of g.sides) sd.n7s = { cap: {}, pods: 0, warps: 0, tunnels: 0, gun: 0, cache: 0 };
}
// Shuffle nodes: each slot (a mirrored pair or a self-mirrored node) rolls a type; each side's nearest stays a Refinery; at most one
// Supply Cache slot (one per side), at most one Gun Emplacement on the map (so only on a self-mirrored slot)
function shuffle7a(g) {
  const R = rng7(((g.seed >>> 0) ^ 0x7A7A0001) >>> 0), home = home7(g), S = slots7(g);
  let cache = 0, gun = 0;
  for (const sl of S) {
    if (sl.some(n => home.includes(n))) { for (const n of sl) n.t7 = 'ref'; continue; }
    if (sl.some(n => n.fx7)) { for (const n of sl) n.t7 = fixed7e(n); if (sl[0].t7 === 'gun') gun++; continue; } // v3.13 (b7e): The Citadel's Gun and Vault stay in the fortress
    const ok = N7_KEYS.filter(k => !(k === 'cache' && cache) && !(k === 'gun' && (gun || sl.length > 1)) && !((k === 'relay' || k === 'gun') && sl.some(n => n.air7))); // v3.11 (b7d): never a Relay or a Gun Emplacement on a cliff island
    let tot = 0; for (const k of ok) tot += SHUF7.w[k];
    let x = R() * tot, t = ok[ok.length - 1]; for (const k of ok) { x -= SHUF7.w[k]; if (x < 0) { t = k; break; } }
    if (t === 'cache') cache++; if (t === 'gun') gun++;
    for (const n of sl) n.t7 = t;
  }
}
const cap7 = n => N7[n.t7].cap;
const held7 = (g, s, t) => g.nodes.some(n => n.t7 === t && n.owner === s);
const forge7 = (g, s) => held7(g, s, 'forge') ? N7.forge.prod : 1; // two Forges don't stack
const rd7 = (n, e) => Math.hypot(e.u - n.u, e.v - n.v); // true distance (every typed effect)
// A node changed hands (updateNodes): the counts, the Supply Cache's payout
function took7(g, n, o) {
  if (o === null) return;
  const sd = g.sides[o], C = sd.n7s; if (C) C.cap[n.t7] = (C.cap[n.t7] || 0) + 1;
  if (n.t7 === 'gun') n.cd7 = 0;
  if (n.t7 === 'cache' && !n.dp7) {
    const k = payMul(g, 'node'), c = Math.round(N7.cache.c * k), e = Math.round(N7.cache.e * k);
    sd.res.c += c; sd.res.e += e; if (C) C.cache++;
    sd.stats.earned = (sd.stats.earned || 0) + c; if (g.log) { const E = g.log.tot[o].earn; E[0] += c; E[1] += e; } statsIncome(g, o, c, e); // counted as gathered, like income
    n.dp7 = 1; n.owner = null; n.prog = 0;
    if (g.log) lg(g, o, 'G', 'cache7', c);
    ev(g, { type: 'cache7', side: o, c, e, u: n.u, v: n.v });
  }
}
// Once a tick (after the creep): the Spring, the Gun Emplacement, drop pods, Relay tunnels
function update7a(g, dt) {
  for (const n of g.nodes) {
    if (n.owner === null || n.owner === undefined) continue;
    if (n.t7 === 'spring') spring7(g, n, dt);
    else if (n.t7 === 'gun') gun7(g, n, dt);
  }
  if (g.pods7 && g.pods7.length) pods7(g);
  for (const e of g.ents) if (e.tn7 && g.t >= e.tn7.at) tunnelOut7(g, e);
}
function spring7(g, n, dt) {
  const S = N7.spring;
  for (const e of g.ents) {
    if (e.kind !== 'u' || e.side !== n.owner || e.hp <= 0 || e.gone || e.hp >= e.maxHp || e.sp7 === g.t || rd7(n, e) > S.r) continue;
    e.sp7 = g.t;
    const other = Math.max(e.medAt === g.t ? UDEF.medic.heal : 0, e.creepAt === g.t ? creepRegen(g, e.side) : 0, e.bkAt === g.t ? BUNKER.heal : 0); // never stacks: the larger heal
    if (S.heal > other) e.hp = Math.min(e.maxHp, e.hp + e.maxHp * (S.heal - other) * dt);
  }
}
const GUN7_SRC = { kind: 'n', hp: 1 }; // the shell's source for damage(): not a unit (no thorns, no frenzy)
function gun7(g, n, dt) {
  const G = N7.gun; if ((n.cd7 = (n.cd7 || 0) - dt) > 0) return;
  const s = n.owner, R = gunR7(g); let T = null, bd = 1e9; // v3.16 (b7f2): The Citadel's Gun covers its courtyard only (gunR7, src/sim/rework-7f2.js)
  for (const e of g.ents) {
    if (e.kind !== 'u' || e.side !== 1 - s || e.hp <= 0 || e.gone || e.shielded || e.phT > g.t || (UDEF[e.type].air && !(e.lnd >= 2)) || !visibleTo(g, s, e)) continue;
    const d = rd7(n, e); if (d <= R && (d < bd || (d === bd && e.id < T.id))) { bd = d; T = e; }
  }
  if (!T) { n.cd7 = 0; return; }
  n.cd7 = G.cd; n.aim7 = [T.u, T.v];
  damage(g, T, G.dmg, 'gun7', s, GUN7_SRC);
  const C = g.sides[s].n7s; if (C) C.gun += G.dmg;
  const a = P(n.u, n.v, 30), b = P(T.u, T.v, aimZ(T));
  g.fx.push({ k: 'beam', x: a.x, y: a.y, x2: b.x, y2: b.y, t: 0, life: 0.18, w: 3 });
  fxBoom(g, b.x, b.y, 14);
}
/* ---- the Relay, by faction ---- */
const relay7 = (g, s, i) => { if (i >= EXR7) return exRelay7g(g, s, i); /* v3.17 (b7g): an Outpost or Hive Bud */ const n = g.nodes[i]; return n && n.t7 === 'relay' && n.owner === s ? n : null; };
// Last Fist: a trained unit drops by pod at the side's chosen held Relay (side.rl7) after N7.relay.pod s, a marker where it lands
function pod7(g, b, ut, vet) {
  const sd = g.sides[b.side]; if (sd.rl7 === undefined || sd.rl7 === null || facOf(b.fac) !== 'lastfist') return false;
  const n = relay7(g, b.side, sd.rl7); if (!n) return false;
  const k = sd.n7s.pods % 12, a = k * 2.39996, r = 14 + (k % 4) * 9, pu = clamp(n.u + Math.cos(a) * r, 0, L), pv = n.v + Math.sin(a) * r * 0.7;
  if (g.x7b && !dry7b(g, pu, pv)) return false; // v3.08 (b7b): a pod never lands in lava or deep water (the unit comes out at the base)
  sd.n7s.pods++;
  (g.pods7 || (g.pods7 = [])).push({ side: b.side, type: ut, u: pu, v: pv, at: g.t + N7.relay.pod, t0: g.t, ...(vet ? { vet: 1 } : {}) });
  return true;
}
function pods7(g) {
  const done = g.pods7.filter(p => g.t >= p.at); if (!done.length) return;
  g.pods7 = g.pods7.filter(p => g.t < p.at);
  for (const p of done) {
    let [u, v] = [p.u, p.v]; if (NAV.on && navShut(u, v)) [u, v] = navOpen(u, v);
    const nu = spawnUnit(g, p.side, p.type, u, v);
    if (p.vet) { nu.vet = 1; nu.maxHp = nu.hp = UDEF.rifle.hp * DRILL.hp; }
    if (MAP_LANED) nu.lane = laneAt(nu.u, nu.v);
    arriveOrders(g, nu);
    if (g.log) { logAdd(g.log.tot[p.side].trained, p.type); lgUnit(g, p.side, 'T', p.type); }
    const w = P(u, v, 0); fxBoom(g, w.x, w.y, 16);
  }
}
// Axiarchs: a unit warps in at the side's chosen held Relay (side.wr7), N7.relay.warp s longer; not while enemies stand on it
function warp7(g, s, type, extra) {
  const sd = g.sides[s]; if (sd.wr7 === undefined || sd.wr7 === null) return false;
  const n = relay7(g, s, sd.wr7); if (!n || n.c[1 - s] > 0) return false;
  let p = null; const T9 = turn9a(g, s); // v3.20 (b9a)
  for (let i = 0; i <= WARP.rings && !p; i++) { const m = i ? 8 * i : 1; for (let j = 0; j < m; j++) { const a = j / m * Math.PI * 2, pu = n.u + T9[0] * Math.cos(a) * i * WARP.step, pv = n.v + T9[1] * Math.sin(a) * i * WARP.step * 0.8; if (warp7Ok(g, s, pu, pv)) { p = { u: pu, v: pv }; break; } } }
  if (!p) return false;
  g.warps.push(Object.assign({ side: s, type, u: p.u, v: p.v, t0: g.t, end: g.t + WARP.ch + N7.relay.warp, r7: 1 }, extra));
  sd.n7s.warps++;
  return true;
}
function warp7Ok(g, s, u, v) {
  if (u < 0 || u > L || (MAP_2D ? Math.abs(v) > MAP.size.h / 2 - 12 || (NAV.on && navShut(u, v)) : Math.abs(v) > LANE_V)) return false;
  if (g.x7b && !dry7b(g, u, v)) return false; // v3.08 (b7b): never in lava or deep water
  for (const e of g.ents) { if (e.hp <= 0) continue; if (e.kind === 'b') { if (Math.hypot(e.u - u, e.v - v) < e.half + 12) return false; } else if (e.side !== s && Math.hypot(e.u - u, e.v - v) < WARP.clear) return false; }
  for (const w of g.warps) if (Math.hypot(w.u - u, w.v - v) < WARP.step) return false;
  return true;
}
// Bloomhost: the Tunnel order exits at a held Relay (side.tr7, else the held Relay nearest the enemy when no Ruinmaw is surfaced)
function tunnelRelay7(g, s) {
  const sd = g.sides[s]; if (facOf(sd.faction) !== 'bloomhost') return null;
  if (sd.tr7 !== undefined && sd.tr7 !== null) { const n = relay7(g, s, sd.tr7); if (n) return n; }
  if (tunnelGate(g, s)) return null; // a surfaced Ruinmaw: the Tunnel order uses it, as before
  let best = null; for (const n of g.nodes) if (n.t7 === 'relay' && n.owner === s && (!best || Math.abs(n.u - hqU(1 - s)) < Math.abs(best.u - hqU(1 - s)))) best = n;
  return best;
}
const tunnelT7 = (e, n) => Math.max(B6H.ruin.min, Math.hypot(n.u - e.u, n.v - e.v) / B6H.ruin.speed);
function tunnelIn7(g, e, n) {
  e.tn7 = { n: n.id, at: g.t + tunnelT7(e, n), eu: e.u, ev: e.v };
  e.gone = 3; e.moving = false; e.tgt = 0; e.holdU = undefined; e.holdV = undefined;
  g.sides[e.side].n7s.tunnels++;
  const w = P(e.u, e.v, 0); g.fx.push({ k: 'emerge', side: e.side, u: e.u, x: w.x, y: w.y, t: 0, life: 0.45, inn: 1 });
}
function tunnel7(g, s, us) {
  const n = tunnelRelay7(g, s); if (!n) return null;
  const ok = us.filter(tunnelOk); if (!ok.length) return { ok: false, msg: 'Only Bloomhost ground units can use the tunnel' };
  const go = ok.filter(e => onCreep(g, s, e.u, e.v) && !e.tn && !e.tn7 && !e.gone), off = ok.length - go.length;
  if (!go.length) return { ok: false, msg: 'Units must stand on your creep to tunnel' };
  for (const e of go) tunnelIn7(g, e, n);
  lg(g, s, 'O', 'sel', go.length, 'tunnel');
  return { ok: true, n: go.length, msg: `${go.length} unit${go.length === 1 ? '' : 's'}: tunnelling to the Relay${off ? ` (${off} not on creep stayed)` : ''}` };
}
function tunnelOut7(g, e) {
  const T = e.tn7, n = T.n >= EXR7 ? exRelay7g(g, e.side, T.n) : g.nodes[T.n]; e.tn7 = undefined; e.gone = 0; // v3.17 (b7g): out at a Hive Bud
  if (n && n.owner === e.side && !(g.x7b && !dry7b(g, n.u, n.v))) { const k = e.id % 9, a = k * 2.39996, r = 10 + (k % 3) * 10; e.u = clamp(n.u + Math.cos(a) * r, 0, L); e.v = n.v + Math.sin(a) * r * 0.7; } // v3.08 (b7b): never out into lava or deep water
  else { e.u = T.eu; e.v = T.ev; } // the Relay was lost on the way: back up where it went down
  if (NAV.on && navShut(e.u, e.v)) [e.u, e.v] = navOpen(e.u, e.v);
  if (MAP_LANED && !UDEF[e.type].air) e.lane = laneAt(e.u, e.v);
  e.nav = undefined;
  arriveOrders(g, e);
  const w = P(e.u, e.v, 0); g.fx.push({ k: 'emerge', side: e.side, u: e.u, x: w.x, y: w.y, t: 0, life: 0.6 });
}
// The player's Relay choices (the node's info card): Last Fist drop pods, Axiarch warp-ins, the Bloomhost tunnel exit; again: off
function setRelay7(g, s, i) {
  const n = relay7(g, s, i); if (!g.n7 || !n) return { ok: false, msg: 'Hold the Relay first' };
  const sd = g.sides[s], f = facOf(sd.faction), key = f === 'lastfist' ? 'rl7' : f === 'axiarchs' ? 'wr7' : 'tr7';
  if (sd[key] === i) { sd[key] = null; return { ok: true, msg: f === 'lastfist' ? 'New units: back to the base' : f === 'axiarchs' ? 'Warp-ins: back to the warp point' : 'Tunnel: back to the Ruinmaw' }; }
  sd[key] = i;
  return { ok: true, msg: f === 'lastfist' ? `New units drop by pod at the Relay (${N7.relay.pod} s)` : f === 'axiarchs' ? `Warp-ins at the Relay (+${N7.relay.warp} s)` : 'The Tunnel order exits at the Relay' };
}

/* ---- the swarm's second ring (b7ring) ---- */
const RING7 = { types: { skitterling: 1, mite: 1 }, big: { large: 1, huge: 1 }, slack: 3 };
const ring7ok = (e, T) => !!RING7.types[e.type] && !!T && T.kind === 'u' && !!RING7.big[bodyClass6h(T.type)] && !UDEF[T.type].air;
// A ring-1 attacker's reach onto its target: ring 1's radius (as slotR6k gives it) plus a little
const ring7R = (g, e, d, T) => slotR6k(g, e, d, T, 1) + RING7.slack;
// slots6k: an attacker in reach of T on ring 1 (a swarm unit on a big target) claims ring 1 where it stands
function ring7k(g, e, T) {
  if (!ring7ok(e, T)) return 0;
  const d = rwD(g, e.type), dd = Math.hypot(e.u - T.u, (e.v - T.v) * DY);
  return dd > slotR6k(g, e, d, T, 0) + rOut6k(g, e.type) ? 1 : 0;
}
// updateUnit: a swarm unit on ring 1 of a big target strikes it from there
function ring7best(g, u, d) {
  const S = u.k6s; if (!S || S[2] !== 1) return null;
  const T = ctlEnt(g, S[0]); if (!T || T.hp <= 0 || T.gone || T.side === u.side || !ring7ok(u, T) || !visibleTo(g, u.side, T)) return null;
  return Math.hypot(T.u - u.u, (T.v - u.v) * DY) <= ring7R(g, u, d, T) ? T : null;
}

/* ---- the AI (b7a) ---- */
// What each node type is worth to an AI, by personality (multiplies VAL7.base); Easy fields fewer groups and never punishes
const VAL7 = {
  base: { ref: 1, tower: 0.55, forge: 0.85, relay: 0.6, spring: 0.6, gun: 0.8, cache: 1 },
  boomer: { cache: 1.7, forge: 1.5, ref: 1.15, gun: 0.7, spring: 0.7 },
  economist: { ref: 1.6, forge: 1.5, cache: 1.1, tower: 0.8, gun: 0.7 },
  turtle: { gun: 1.7, spring: 1.6, tower: 1.1, cache: 0.6, relay: 0.6 },
  aggressor: { relay: 1.5, gun: 1.2, forge: 1.1, spring: 0.8 },
  trickster: { tower: 1.5, relay: 1.4, cache: 1.3 },
};
const AI7 = { gap: 12, gapEasy: 40, n: 6, nMax: 10, minArmy: 250, odds: 0.6, far: 900, punish: 1.4, relayNear: 700, tunnelEvery: 6, tunnelN: 6, from: 60 };
const val7 = (P, t, Z) => VAL7.base[t] * (Z ? Z.nodes[t] ?? 1 : (VAL7[P && P.kind] || {})[t] || 1); // v3.20: Z, the side's dials
const cap7Busy = (side, id) => !!(side.cap7 && side.cap7.ids.includes(id));
function ai7a(g, s, D, P, mine, theirs, threat, myV) {
  const side = g.sides[s], easy = D.label === 'Easy', Z = dial9(g, s); // v3.20: Z, the side's dials
  relayAi7(g, s, side, mine, theirs);
  const near = n => armyValue(theirs.filter(e => e.fresh && e.v !== undefined && Math.hypot(e.u - n.u, (e.v - n.v) * (MAP_2D || n.x7 ? 1 : 0)) < 260));
  const free = u => !UDEF[u.type].air && !UDEF[u.type].support && !UDEF[u.type].noCap && !u.noCap && !UDEF[u.type].siege && !u.tn7 && !u.tn && !u.gone && u.id !== side.scoutId && !(side.raid && side.raid.ids.includes(u.id)) && !capBusy(side, u.id) && u.hp >= u.maxHp * 0.7;
  if (side.cap7) { // a group out: done, called off, reinforced (a long capture under threat), or kept
    const T = side.cap7, n = g.nodes[T.node], live = mine.filter(u => T.ids.includes(u.id) && u.hp > 0);
    const hurt = live.reduce((a, u) => a + u.hp, 0) < live.reduce((a, u) => a + u.maxHp, 0) * 0.5, nv = near(n), lv = armyValue(live);
    const done = n.dp7 || (n.owner === s && Math.abs(n.prog) >= 100 && !(T.why === 'punish' && nv > 0));
    if (!live.length || hurt || done || g.t > T.end || (side.stance === 'attack' && side.pushMode === 'all') || nv > Math.max(lv, 1) * 2.5) { side.cap7 = null; side.cap7At = g.t; return; }
    T.ids = live.map(u => u.id);
    if (!easy && nv > lv * 0.8 && cap7(n) >= 1.5 && T.ids.length < AI7.nMax) { // defending a long capture: more from the army, nearest first
      const add = mine.filter(free).sort((a, b) => Math.hypot(a.u - n.u, a.v - n.v) - Math.hypot(b.u - n.u, b.v - n.v) || a.id - b.id);
      let v = lv; for (const u of add) { if (T.ids.length >= AI7.nMax || v >= nv * 1.3 + 100) break; T.ids.push(u.id); v += armyValue([u]); }
      if (v > lv) { T.def = (T.def || 0) + 1; T.end = Math.max(T.end, g.t + 20); }
    }
    return;
  }
  if (g.t < AI7.from || g.t - (side.cap7At ?? -99) < (easy ? AI7.gapEasy : AI7.gap) || (side.stance === 'attack' && side.pushMode === 'all') || threat && myV < AI7.minArmy * 2) return;
  if (myV < AI7.minArmy) return;
  const taken = new Set([side.capT, side.capT2, side.capN, side.relicG].filter(Boolean).map(T => T.node));
  const pool = mine.filter(free);
  // punish: an enemy standing on a Supply Cache it could take, when the group can beat them there
  if (!easy) for (const n of g.nodes) {
    if (n.t7 !== 'cache' || n.dp7 || taken.has(n.id) || fer7Node(g, n)) continue; // v3.18 (b7h): Ferals guard it
    const nv = armyValue(theirs.filter(e => e.fresh && e.v !== undefined && Math.hypot(e.u - n.u, (e.v - n.v) * (MAP_2D || n.x7 ? 1 : 0)) < (n.r || NODE_R) + 40));
    if (nv <= 0) continue;
    const grp = group7(pool, n, nv * AI7.punish + 100, AI7.nMax);
    if (grp) { side.cap7 = { node: n.id, ids: grp, end: g.t + 45, u: n.u, v: n.v, why: 'punish' }; side.cap7At = g.t; side.n7s.punish = (side.n7s.punish || 0) + 1; return; }
  }
  let best = null, bs = 0;
  for (const n of g.nodes) {
    if (!n.t7 || n.dp7 || n.owner === s || taken.has(n.id) || (n.type === 'relic') || fer7Node(g, n) /* v3.18 (b7h): Ferals guard it */ || (g.x7b && doom7b(g, n))) continue; // v3.08 (b7b): a node that will flood
    const nv = near(n) + (g.x7e ? gunNear7e(g, s, n) : 0); if (nv > myV * AI7.odds) continue; // v3.13 (b7e): an enemy Gun covering it counts (src/sim/rework-7e.js)
    const dh = MAP.open ? pathLen7f(s, n) : Math.hypot(n.u - hqU(s), n.v - (MAP.bases[s].hq[1] || 0)), sc = val7e(g, P, n.t7, Z) * (g.x7e ? rush7e(g, s, n) : 1) / (1 + dh / AI7.far) / (1 + nv / 400); // v3.13 (b7e): the Vault by personality, a breach's rush
    if (sc > bs + 1e-9) { bs = sc; best = n; }
  }
  if (!best) return;
  const grp = group7(pool, best, (near(best) + (g.x7e ? gunNear7e(g, s, best) : 0)) * 1.3 + 120 + cap7(best) * 60, AI7.n);
  if (!grp) { side.cap7At = g.t; return; }
  side.cap7 = { node: best.id, ids: grp, end: g.t + 25 + cap7(best) * CAP7_T * 2.5, u: best.u, v: best.v, why: 'take' }; side.cap7At = g.t;
}
function group7(pool, n, need, max) {
  const P0 = pool.slice().sort((a, b) => Math.hypot(a.u - n.u, a.v - n.v) - Math.hypot(b.u - n.u, b.v - n.v) || a.id - b.id), ids = []; let v = 0;
  for (const u of P0) { if (ids.length >= max || v >= need) break; ids.push(u.id); v += armyValue([u]); }
  return ids.length && v >= need * 0.6 ? ids : null;
}
// Relays by faction: Last Fist production drops there and Axiarch warp-ins arrive there while the AI attacks; the Bloomhost
// army on its creep near home tunnels there in batches while it attacks
function relayAi7(g, s, side, mine, theirs) {
  const f = facOf(side.faction), opp = hqU(1 - s), att = side.stance === 'attack';
  let R = null; for (const n of g.nodes) if (n.t7 === 'relay' && n.owner === s && !n.c[1 - s] && (!R || Math.abs(n.u - opp) < Math.abs(R.u - opp))) R = n;
  if (g.ex7 && f !== 'axiarchs') R = exRelayPick7g(g, s, R, opp); // v3.17 (b7g): an Outpost (pods) or a Hive Bud (tunnel exit)
  if (f === 'lastfist') side.rl7 = att && R ? R.id : null;
  else if (f === 'axiarchs') side.wr7 = att && R ? R.id : null;
  else if (f === 'bloomhost') {
    side.tr7 = R ? R.id : null;
    if (!att || !R || g.t - (side.tn7At ?? -99) < AI7.tunnelEvery || theirs.some(e => e.fresh && Math.hypot(e.u - R.u, e.v - R.v) < 200)) return;
    const go = mine.filter(u => tunnelOk(u) && !u.tn && !u.tn7 && !u.gone && !u.temp && !capBusy(side, u.id) && u.id !== side.scoutId && Math.abs(u.u - hqU(s)) < AI7.relayNear && Math.abs(u.u - hqU(s)) < Math.abs(R.u - hqU(s)) - 150 && onCreep(g, s, u.u, u.v)).sort((a, b) => a.id - b.id).slice(0, AI7.tunnelN);
    if (!go.length) return;
    side.tn7At = g.t; for (const u of go) tunnelIn7(g, u, R);
  }
}
// The AI's signature building, rolled once per match (every difficulty): by faction, personality and map (SIG7: the chance of
// the first one, sigA), from its own seeded stream
const SIG7 = {
  lastfist: { base: 0.5, boomer: 0.65, economist: 0.6, turtle: 0.25, aggressor: 0.7, trickster: 0.5, lanes: -0.15 }, // Salvage Yard / Fortification Depot (bunkers on nodes: more nodes on lane maps)
  bloomhost: { base: 0.45, boomer: 0.5, economist: 0.3, turtle: 0.25, aggressor: 0.6, trickster: 0.55, lanes: -0.3 }, // Brood Mound / Rootheart (lanes: the AI's Brood Mound did worse there; always the Rootheart on the lane maps: Bloomhost 28% → 36%, audit/logs-p1/b7a/abl/sigB)
  axiarchs: { base: 0.5, boomer: 0.45, economist: 0.35, turtle: 0.3, aggressor: 0.65, trickster: 0.6, lanes: 0.15 }, // Phase Beacon (a forward bubble) / Echo Reliquary
};
function sig7a(g, s, P) {
  const side = g.sides[s]; if (side.sig7) return side.sig7;
  const f = facOf(side.faction), W = SIG7[f] || SIG7.lastfist;
  const own = dial9(g, s).sig[f] ?? W.base, p = own === 0 || own === 1 ? own : clamp(own + (MAP_LANED ? W.lanes : 0), 0.1, 0.9); // v3.20: a dial (0 or 1: always that one)
  const r = rng7(((g.seed >>> 0) ^ (0x51A70000 + s * 7919 + f.length * 131)) >>> 0)();
  side.sig7 = r < p ? 'sigA' : 'sigB';
  return side.sig7;
}
