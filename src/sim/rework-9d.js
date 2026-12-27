/* ---------- Batch 9d (v3.27, docs/BALANCE_AUDIT.md section 32): the blinding Gnatcloud, varied openings, the balance follow-up ----------
   One switch, REWORK.b9d (rwB9d), stored per game in g.rw, on by default, with a Test Range switch ("Batch 9d"). Off: v3.26 exactly.
   B9D holds every number, the old value beside it, in B9C's shape (src/sim/rework-9c.js): what stands here goes on top of B9C.

   The Gnatcloud (the owner's approved redesign): a blinding cloud instead of an eating one. It flies to a spot and settles there for
   gnat.set s: enemy units, Turrets and bunkers within gnat.r see and shoot only gnat.blind as far (melee reach and the HQ's gun are not
   changed), and it bites a little. Clouds don't stack: an enemy is bitten by one cloud and blinded once however many cover it. Then it
   rests for gnat.rest s: it can't settle, and single shots, which barely thin it otherwise, hit it in full. Blasts always do.
   u.gc9: absent = ready; { m: 1, t } settled until t; { m: 2, t } resting until t (ru, rv: where an AI's cloud rests).
   u.gs9: the spot a ready cloud is heading for [u, v]. e.gb9: an enemy is blinded until then; e.gz9: since when; e.gc: the cloud's middle. */
const B9D = {
  gnat: { r: 75, set: 10, rest: 15, blind: 0.5, dps: 3, cut: 0.7, hold: 0.25, near: 8, look: 260, out: [4, 2, 0.8] }, // r 40 before, dps 3.075; cut: a single shot's loss while it flies or is settled, 0.5 before; out: how long an Easy, Normal and Hard AI's unit takes to start walking out
  unit: {
    // Bloomhost, mostly for the big maps: its slow units reached a fight one after another behind the fast ones (audit/sim/maps9d.js)
    bulwark: { hp: 900, speed: 28 },    // 760, 24 (round 1: 840, 28); the Chitin Warden
    broodback: { speed: 28, dmg: 37 },  // 22; round 2: 32
    bilecaster: { dmg: 34, speed: 32 }, // 27, 28
    queen: { speed: 30 },               // 26
    gorebore: { speed: 27 },            // 22
    skitterling: { hp: 72, dmg: 8 },    // 56, 6 (round 1: 66, 7)
    spitter: { hp: 125 },               // round 2: 110
    leaper: { hp: 190 },                // 150 (round 1: 175)
    // one change each for the flagged units
    lancer: { dmg: 7.5, focus: { per: 0.5, max: 8 } }, // 0.15, 4: at an equal price a Titan won 20-0; round 2, the one Axiarch change: 10 a hit, 0.35 (weaker on swarms, as strong on a big target)
    wraithwing: { cost: { c: 190, e: 80 } }, // 230, 100
    leviathan: { dmg: 115 },            // 90
    gnatcloud: { hp: 320, speed: 80, /* 220, 55: it died on the way in (audit/sim/cloud9d.js) */ get desc() { const K = B9D.gnat; return `A blinding cloud of insects. Send it at a spot and it settles there for ${K.set} seconds: enemy units, Turrets and bunkers inside it see and shoot only half as far, and are bitten a little. Clouds do not stack. Then it rests for ${K.rest} seconds, when every shot hurts it in full; blasts and splash always do.`; } },
  },
  ai: { isles: { at: 420, e: 150 } }, // a Bloomhost AI's late Bloomspire on Shattered Isles: from this time, with this much energy to spare (elsewhere 8:00 and 300, as the other factions); round 1: 270 and 0, too dear for its army
  vsB: { rifle: 1.5, claw: 1.5, blade: 1.5 }, // round 2: 0.9 each, the basic units against buildings: early rushes on the lane maps
  hqGun: [0, 2, 48, 54],              // round 2: 7 at tier 1
  turretGun: {}, bTime: {}, bHp: {}, sig: {},
};
REWORK.b9d = true; RW_KEYS.push('b9d');
const rwB9d = g => !!(g && g.rw && g.rw.b9d);
const rw9dUnit = (g, t) => rwB9e(g) && B9E.unit[t] ? unit9e(t) : rwB9d(g) && B9D.unit[t] || null; // v3.28: batch 9e's on top (src/sim/rework-9e.js)
function rw9dSpawn(g, u) { const o = rw9dUnit(g, u.type); if (!o) return; if (o.hp !== undefined) u.hp = u.maxHp = o.hp; if (o.shp !== undefined) u.shp = u.maxShp = o.shp; }

/* ---- what a blinded enemy can do ---- */
const blind9d = (g, e) => e.gb9 > g.t; // never set with b9d off
const BLIND9D = new WeakMap(); // a definition's blinded copy, made once
function dim9d(d) { // a unit's definition or a building's gun with half the reach
  if (!d || d.melee || !d.range) return d;
  let o = BLIND9D.get(d); if (!o) { const k = B9D.gnat.blind; o = Object.assign({}, d, { range: d.range * k }); if (d.airRange) o.airRange = d.airRange * k; if (d.siege) o.siege = Object.assign({}, d.siege, { reach: d.siege.reach * k }); BLIND9D.set(d, o); }
  return o;
}
const see9d = (g, e) => blind9d(g, e) ? B9D.gnat.blind : 1;

/* ---- the clouds' tick (from update6i, before the units move) ---- */
const gn9 = (g, s) => g.sides[s].gn9 || (g.sides[s].gn9 = { set: 0, blind: 0, bite: 0 }); // counters: settles, enemy-seconds blinded, damage bitten
function clouds9d(g, G, dt) {
  const K = B9D.gnat;
  for (const c of G) {
    const S = c.gc9; if (!S) continue;
    if (g.t >= S.t) { if (S.m === 1) rest9d(g, c); else c.gc9 = undefined; continue; }
    if (S.m !== 1 || g.sides[c.side].hush) continue;
    const C = gn9(g, c.side); let n = 0;
    for (const e of g.ents) {
      if (e.side === c.side || e.side === NEUTRAL || e.hp <= 0 || e.gone || Math.abs(e.u - c.u) > K.r + (e.half || 0)) continue;
      if (Math.hypot(e.u - c.u, e.v - c.v) - (e.kind === 'b' ? e.half : 0) > K.r) continue;
      if (e.type !== 'hq') { if (!blind9d(g, e)) e.gz9 = g.t; e.gb9 = g.t + K.hold; e.gc = [c.u, c.v]; }
      if (e.gt9 === g.t || e.shielded) continue; // one cloud's bite at a time
      e.gt9 = g.t; damage(g, e, K.dps * dt * (sideBuff(g, c.side) ? NANO.dmg : 1) * outMul(g, c), 'gnat6', c.side, null); n++;
    }
    if (n) { c.lastAct = g.t; c.gnT6 = g.t; C.blind += dt * n; C.bite += K.dps * dt * n; sw6i(g, c.side).gnat += K.dps * dt * n; }
  }
  if (Math.floor(g.t * 4) !== Math.floor((g.t - dt) * 4)) walk9d(g);
}
function rest9d(g, c) { c.gc9 = { m: 2, t: g.t + B9D.gnat.rest }; c.gs9 = undefined; }
function settle9d(g, u) { u.gc9 = { m: 1, t: g.t + B9D.gnat.set }; u.gs9 = undefined; u.moving = false; gn9(g, u.side).set++; }
// A new order from the player lifts a settled cloud at once (and it rests); a resting one keeps resting (command)
function order9d(g, e) { if (e.gc9 && e.gc9.m === 1) rest9d(g, e); e.gs9 = undefined; }

// What blinding e is worth: its price, mostly for long guns; nothing for what fights hand to hand
function worth9d(g, e) {
  if (e.kind === 'b') { const G = bdOf(e).gun; return e.built && e.type !== 'hq' && G && G[e.tier] ? 3 : 0; }
  const d = UDEF[e.type]; if (!d.weapon) return 0.2;
  return (d.cost.c + d.cost.e) / 100 * (d.melee || d.range < 60 ? 0.12 : d.minRange ? 2 : d.range >= 200 ? 1.5 : 1);
}
// The best spot for cloud u within R of (cu, cv): centred on the visible enemy whose neighbourhood is worth most, leaving out what
// another cloud of its side covers or is on its way to. null: nothing worth min
function spot9d(g, u, cu, cv, R, min) {
  const r = B9D.gnat.r, own = g.ents.filter(e => e.kind === 'u' && e.type === 'gnatcloud' && e.side === u.side && e !== u && e.hp > 0).map(e => e.gc9 && e.gc9.m === 1 ? [e.u, e.v] : e.gs9).filter(Boolean);
  const F = [];
  for (const e of g.ents) {
    if (e.side === u.side || e.side === NEUTRAL || e.hp <= 0 || e.gone || Math.abs(e.u - cu) > R || Math.hypot(e.u - cu, e.v - cv) > R || !visibleTo(g, u.side, e)) continue;
    if (own.some(p => Math.hypot(p[0] - e.u, p[1] - e.v) <= r)) continue;
    const w = worth9d(g, e); if (w) F.push([e, w]);
  }
  let best = null, bs = min, bi = 0;
  for (const [c] of F) {
    let n = 0; for (const [e, w] of F) if (Math.hypot(e.u - c.u, e.v - c.v) <= r + (e.kind === 'b' ? e.half : 0)) n += w;
    n -= Math.hypot(c.u - u.u, c.v - u.v) / 400;
    if (n > bs || (n === bs && best && c.id < bi)) { bs = n; bi = c.id; best = [c.u, c.v]; }
  }
  return best;
}
const covered9d = (g, u, p) => g.ents.some(e => e.kind === 'u' && e.type === 'gnatcloud' && e.side === u.side && e !== u && e.hp > 0 && e.gc9 && e.gc9.m === 1 && Math.hypot(e.u - p[0], e.v - p[1]) <= B9D.gnat.r * 0.8);
/* Its part of a tick (updateUnit). true: done. false: it moves on as any unit of its side would, with nothing to attack.
   A player's cloud: Attack at a spot = it flies straight there and settles; a tapped enemy = it settles over it; guarding, it settles by
   itself on enemies worth it within its leash; Hold = only where it stands; Move and Retreat never settle. An AI's cloud goes for the
   best spot near its own troops, and rests behind them. */
function gnat9d(g, u, d, side, st, cs, po, h8, home, dt, sp) {
  const K = B9D.gnat, S = u.gc9; u.tgt = 0; u.chT = 0;
  if (side.hush) { u.moving = false; return true; }
  if (S && S.m === 1) { u.moving = false; return true; } // settled: it stays
  if (S) { // resting
    if (po || g.range) return false;
    if (!S.ru && g.t > S.t - K.rest + 0.1) { S.ru = clamp(u.u - dirOf(u.side) * 170, 20, L - 20); S.rv = u.v; }
    if (S.ru && !u.p7 && st !== 'retreat' && (side.persona ? (u.u - home) * dirOf(u.side) > 60 : false)) { if (Math.hypot(S.ru - u.u, S.rv - u.v) > 8) moveToward(u, d, S.ru, S.rv, dt, sp); else u.moving = false; return true; }
    return false;
  }
  if (h8) { if (!(u.gnP6 > g.t)) { u.gnP6 = g.t + 0.5; if (spot9d(g, u, u.u, u.v, K.r, 0.3) && !covered9d(g, u, [u.u, u.v])) settle9d(g, u); } u.moving = false; return true; }
  if (cs && cs.chase) { // a tapped enemy
    const T = cs.chase, dd = Math.hypot(T.u - u.u, T.v - u.v) - (T.kind === 'b' ? T.half : 0);
    if (dd > K.near) { moveToward(u, d, T.u, T.v, dt, sp); return true; }
    if (!covered9d(g, u, [u.u, u.v])) settle9d(g, u); u.moving = false; return true;
  }
  if (cs && cs.go && cs.atk) { // an attack-move: straight to the spot, then it settles
    if (Math.hypot(cs.go[0] - u.u, cs.go[1] - u.v) > 14) { moveToward(u, d, cs.go[0], cs.go[1], dt, sp); return true; }
    if (!covered9d(g, u, [u.u, u.v])) { ctlStay(g, u, u.u, u.v); settle9d(g, u); return true; } return false;
  }
  if (cs && (cs.run || cs.go) || st === 'move' || st === 'retreat' && Math.abs(home - u.u) > 160) return false;
  if (!(u.gnP6 > g.t)) {
    u.gnP6 = g.t + 0.5;
    const guard = po && po.g; let p = guard ? spot9d(g, u, u.holdU, u.holdV, B8A.leash + K.r, 0.8) : spot9d(g, u, u.u, u.v, K.look, side.persona ? 1.5 : 0.5);
    if (p && !po && side.persona && !g.ents.some(e => e.kind === 'u' && e.side === u.side && e.hp > 0 && e.type !== 'gnatcloud' && UDEF[e.type].weapon && Math.hypot(e.u - p[0], e.v - p[1]) <= 330)) p = null; // its army must be near enough to use it
    u.gs9 = p || undefined;
  }
  if (!u.gs9) return false;
  if (Math.hypot(u.gs9[0] - u.u, u.gs9[1] - u.v) <= K.near) { settle9d(g, u); return true; }
  moveToward(u, d, u.gs9[0], u.gs9[1], dt, sp); return true;
}
/* An AI's ranged units walk out of an enemy cloud, after its difficulty's reaction time, unless they have something in reach where they
   stand (a player's units are never moved: the player moves them). Artillery packs up first (ex7.gn, artDeploy). */
function walk9d(g) {
  for (const u of g.ents) {
    if (u.kind !== 'u' || !(u.gb9 > g.t) || u.hp <= 0 || u.side < 0 || u.side > 1 || u.ex7 || u.siege || u.lt || u.leaping || u.bur || u.gone) continue;
    const side = g.sides[u.side]; if (side.direct || side.bot || !side.persona) continue;
    const d = UDEF[u.type]; if (d.melee || !d.weapon) continue;
    const T = u.tgt ? ctlEnt(g, u.tgt) : null; if (T && T.hp > 0 && T.type !== 'gnatcloud') continue; // shooting at the cloud itself is no reason to stay
    const lab = aiDiff(g, u.side).label, wait = B9D.gnat.out[lab === 'Hard' ? 2 : lab === 'Easy' ? 0 : 1]; if (g.t - u.gz9 < wait) continue;
    const c = u.gc, R = B9D.gnat.r + 16, H = MAP_2D ? MAP.size.h / 2 - 16 : LANE_V; let best = null, bs = 1e9;
    for (let i = 0; i < 12; i++) { // the nearest way out over open ground, its own side of the cloud first
      const a = i * Math.PI / 6, x = c[0] + Math.cos(a) * R * dirOf(u.side), y = c[1] + Math.sin(a) * R; if (x < 8 || x > L - 8 || Math.abs(y) > H || (!d.air && NAV.on && navShut(x, y))) continue;
      const sc = Math.hypot(x - u.u, y - u.v) + (Math.cos(a) > 0.3 ? 40 : 0); if (sc < bs) { bs = sc; best = [x, y]; }
    }
    if (best) u.ex7 = { u: best[0], v: best[1], t: g.t + 6, gn: 1 };
  }
}
// The AI's wish for one (aiScores6i): long guns, Turrets and clumps to blind; three are enough to keep one always settled
function score9d(g, s, theirs, mine, fort) {
  let v = 0, r = 0; for (const u of theirs) { const d = UDEF[u.type], c = (d.cost.c + d.cost.e) * u.w; v += c; if (d.weapon && !d.melee && d.range >= 60) r += c * (d.minRange || d.range >= 200 ? 1.5 : 1); }
  const n = mine.filter(u => u.type === 'gnatcloud').length;
  return 0.8 + (v ? r / v : 0.4) * 1.4 + Math.min(3, fort) * 0.2 + aiPack(theirs) * 0.4 - (n >= 3 ? 1.6 : n * 0.35);
}
