/* ---------- The Mars rebels (v3.33): campaign mission 2's enemy ----------
   Farmers and miners who picked up guns last month: thin and badly protected, but many. Five units of their own fac ('rebels', never in
   FACTIONS, UGROUPS, the AI, the Codex or a menu of a normal match; no switch: no normal match can hold one). They are ordinary units of a
   side (g.ents), placed by the Test Range today and by the mission later. Every hook in the shared files looks at a unit's own rb flag or at
   g.rbq, so a match without rebels plays exactly as before. All their state is plain data on the unit or the pool, so it saves.
     rbhand  Farmhand: a pipe or a shovel.            rbrifle Rifleman: one aimed shot, then the bolt.
     rbflame Bottle Thrower: a burning patch (RBF).   rbtruck Gun Truck: fires while it drives (rbTruck).
     rbtractor Tractor: the blade's strip (rbStrip), two rifles on top (rbRiders), who jump off when it is destroyed (rbJump). */
const RBU = ['rbhand', 'rbrifle', 'rbflame', 'rbtruck', 'rbtractor'];
const RBF = { r: 38, life: 6, dps: 5, max: 2 }; // the burning patch: radius, seconds, damage a second to enemy ground units in it, at most this many a thrower (the oldest goes out)
const RBT = { near: 0.72, sway: 26, side: 24, back: 8 }; // a Gun Truck fighting drives back and forth around this share of its range from its target; its gun stands this far behind its middle
const RBR = { range: 150, n: 2, at: [[-9, 35], [4, 27]], strip: 46, wide: 24, half: 0.5 }; // the Tractor: its riders' range and where their rifles are ([behind, up] in art units); the blade's strip ahead, half as wide, its share of the damage
Object.assign(DMG, {
  rbpipe: { ...DMG.claw }, rbrifle: { ...DMG.rifle }, rbmg: { ...DMG.rifle }, rbram: { ...DMG.slam },
  rbbottle: { light: 1.0, heavy: 1.0, vehicle: 1.0, air: 0, building: 1.0 },
});
Object.assign(PSPEED, { rbrifle: 1100, rbmg: 1200 });
Object.assign(UDEF, {
  rbhand: { name: 'Farmhand', desc: 'A farmer with a pipe or a shovel. Runs straight in. Weak alone.', fac: 'rebels', tier: 1, cost: { c: 25, e: 0 }, pop: 0, hp: 45, dmg: 4, cd: 0.9, range: 20, speed: 46, hitsAir: false, armor: 'light', weapon: 'rbpipe', time: 0, h: 19, melee: true, chase: 150, noTrain: true, noCap: true, rb: 'hand' },
  rbrifle: { name: 'Rifleman', desc: 'A hunting rifle: one slow, aimed shot, then the bolt. Hits aircraft.', fac: 'rebels', tier: 1, cost: { c: 40, e: 0 }, pop: 0, hp: 40, dmg: 6, cd: 1.9, range: 185, speed: 34, hitsAir: true, armor: 'light', weapon: 'rbrifle', time: 0, h: 19, noTrain: true, noCap: true, rb: 'rifle' },
  rbflame: { name: 'Bottle Thrower', desc: 'Throws a burning bottle. Where it lands, the ground burns for a while and hurts enemy ground units standing in it.', fac: 'rebels', tier: 1, cost: { c: 65, e: 0 }, pop: 0, hp: 40, dmg: 6, cd: 3.0, range: 130, speed: 36, hitsAir: false, armor: 'light', weapon: 'rbbottle', time: 0, h: 19, lob: true, precise: true, splash: 18, firePatch: true, noTrain: true, noCap: true, rb: 'flame' },
  rbtruck: { name: 'Gun Truck', desc: 'A pickup with a machine gun bolted on the back. Fast and fragile. Fires while it drives. Hits aircraft.', fac: 'rebels', tier: 2, cost: { c: 130, e: 0 }, pop: 0, hp: 150, dmg: 3, cd: 0.3, range: 150, speed: 62, hitsAir: true, armor: 'vehicle', weapon: 'rbmg', time: 0, h: 26, noTrain: true, noCap: true, rb: 'truck' },
  rbtractor: { name: 'Tractor', desc: 'An old farm tractor with welded plates and a plow for a blade. It rams the first enemy it reaches and hurts everyone just behind. Two people on top shoot while it drives, and jump off when it is destroyed.', fac: 'rebels', tier: 3, cost: { c: 260, e: 0 }, pop: 0, hp: 550, dmg: 24, cd: 1.8, range: 26, speed: 30, hitsAir: false, armor: 'vehicle', weapon: 'rbram', time: 0, h: 34, melee: true, chase: 150, noTrain: true, noCap: true, rb: 'tractor' },
});
Object.assign(MUZ, { rbhand: [11, 11], rbrifle: [15, 12], rbflame: [4, 20], rbtruck: [5, 20], rbtractor: [24, 6] });
Object.assign(PLURAL, { rbhand: 'Farmhands', rbrifle: 'Riflemen', rbflame: 'Bottle Throwers', rbtruck: 'Gun Trucks', rbtractor: 'Tractors' });
Object.assign(SIGHT, { rbhand: 170, rbrifle: 200, rbflame: 180, rbtruck: 230, rbtractor: 200 });
Object.assign(GROUP_OF, { rbhand: 'inf', rbrifle: 'inf', rbflame: 'inf', rbtruck: 'arm', rbtractor: 'arm' });
Object.assign(BODY6H, { rbhand: 'small', rbrifle: 'small', rbflame: 'small', rbtruck: 'large', rbtractor: 'huge' });

// One shot from a given spot on a vehicle (at: [forward, up] in art units, forward along dir), with the damage rules of fire()
function rbShot(g, u, t, dmg, weapon, at, dir) {
  const a = { u: u.u + dir * at[0] * US, v: u.v, z: at[1] * US };
  g.projs.push({ u: a.u, v: a.v, z: a.z, pu: a.u, pv: a.v, pz: a.z, tu: t.u, tv: t.v, tz: aimZ(t), target: t, side: u.side, weapon, dmg: dmg * (sideBuff(g, u.side) ? NANO.dmg : 1) * outMul(g, u), splash: 0, t: 0, speed: PSPEED[weapon], by: u.id });
  const w = P(a.u, a.v, a.z); g.fx.push({ k: 'rbgun', side: u.side, u: u.u, x: w.x, y: w.y, d: dir, w: weapon, rd: weapon === 'rbrifle' ? 1 : 0, t: 0, life: 0.07 });
  u.lastAct = g.t;
}
// From updateUnit, once its target (best) is settled: a Gun Truck's driving and firing (true: done for this tick), a Tractor's riders
function rbStep(g, u, d, st, cs, best, A, foes, h8, dt, sp) {
  if (st === 'retreat') return false; // it holds its fire
  if (d.rb === 'tractor' || d.rb === 'post' || d.rb === 'barn') { rbRiders(g, u, foes); return false; } // v3.36: a watch post of mission 2; v3.41: the two on its barn
  if (d.rb !== 'truck') return false;
  const t = best || (A.best && A.best.hp > 0 ? A.best : null); // on its way past others it still shoots at them
  u.tgt = t ? t.id : 0;
  if (!t) { u.rbA = 1; return false; }
  const to = t.u >= u.u ? 1 : -1;
  if (u.cd <= 0) { rbShot(g, u, t, d.dmg, d.weapon, [-RBT.back * u.face * to + 13, MUZ.rbtruck[1]], to); u.cd = d.cd * rand(0.9, 1.1); u.recoil = 1; }
  if (h8) { u.moving = false; u.face = to; }
  else if (cs && cs.go && !cs.atk && !cs.want) { if (!moveToward(u, d, cs.go[0], cs.go[1], dt, sp)) u.moving = false; } // heading somewhere: it never stops
  else if (st === 'attack' || (cs && (cs.want || cs.atk))) { // fighting: back and forth, never standing still
    if (!u.rbw || u.rbw[0] !== t.id) u.rbw = [t.id, u.v];
    const s = -to, a = g.t * 1.5 + u.id * 1.7, gu = t.u + s * ((t.half || 0) + d.range * RBT.near + RBT.sway * Math.sin(a));
    let gv = u.rbw[1] + RBT.side * Math.cos(a * 0.7); if (!MAP_2D) gv = clamp(gv, -LANE_V, LANE_V);
    moveToward(u, d, gu, gv, dt, sp); u.face = to;
  } else { u.moving = false; u.face = to; }
  u.rbA = to * u.face; // the gun's side on the truck: 1 over the cab, -1 over the tail
  return true;
}
// The two on top: a Rifleman's shot each, at RBR.range, moving or not
function rbRiders(g, u, foes) {
  const R = UDEF.rbrifle, d = UDEF[u.type];
  if (!u.rd) u.rd = [g.t + 0.4, g.t + 1.2];
  for (let i = 0; i < RBR.n; i++) {
    if (g.t < u.rd[i]) continue;
    const t = acquire(g, { ...u, id: u.id, tgt: 0 }, { ...R, range: d.rb !== 'tractor' ? R.range + M2.postR : RBR.range }, foes).best;
    if (!t) { u.rd[i] = g.t + 0.2; continue; }
    const to = t.u >= u.u ? 1 : -1;
    rbShot(g, u, t, R.dmg, R.weapon, d.rb === 'barn' ? [M2.roof[i][0] * to / US, M2.roof[i][1] / US] : [RBR.at[i][0] * u.face * to + 11, RBR.at[i][1]], to); u.rd[i] = g.t + R.cd * rand(0.9, 1.1);
  }
}
// The blade: everyone else in a short strip ahead takes half (from fire(), after the blow on its target)
function rbStrip(g, u, t, d) {
  const dir = t.u >= u.u ? 1 : -1;
  AREA6H.on++; try {
    for (const e of g.ents.slice()) {
      if (e === t || e.side === u.side || e.hp <= 0 || (e.kind === 'u' && UDEF[e.type].air && !(e.lnd >= 2))) continue;
      const a = (e.u - u.u) * dir - (e.kind === 'b' ? e.half : 0);
      if (a > -6 && a <= RBR.strip && Math.abs(e.v - t.v) * 0.6 <= RBR.wide) damage(g, e, d.dmg * RBR.half * (sideBuff(g, u.side) ? NANO.dmg : 1) * outMul(g, u), d.weapon, u.side);
    }
  } finally { AREA6H.on--; }
  const w = P(u.u, u.v, 0); g.fx.push({ k: 'rbram', side: u.side, u: u.u, x: w.x, y: w.y, d: dir, t: 0, life: 0.35 });
}
// A bottle breaks (impact1): its own damage where it lands, then the burning patch (the acid pools' list, kind 'rbfire')
function rbBottle(g, p) {
  splashHit(g, p, null, 1, 0.5);
  const mine = g.acid.filter(a => a.kind === 'rbfire' && a.own === p.own);
  if (mine.length >= RBF.max) g.acid.splice(g.acid.indexOf(mine[0]), 1);
  g.acid.push({ side: p.side, u: p.u, v: p.v, end: g.t + RBF.life, kind: 'rbfire', own: p.own, t0: g.t });
  const w = P(p.u, p.v, 0); g.fx.push({ k: 'rbglass', side: p.side, u: p.u, x: w.x, y: w.y, t: 0, life: 0.4 });
}
// A Tractor destroyed (kill()): its riders land beside it at the end of the same tick, as Riflemen with its order
function rbJump(g, e) { (g.rbq || (g.rbq = [])).push({ s: e.side, u: e.u, v: e.v, f: e.face, po: e.po && (e.po.o === 'target' || e.po.o === 'attack') ? { ...e.po } : null, ...(e.type === 'rbpost' ? { h: 1 } : {}) }); } // h: v3.39 (mission 2): the crew of a watch post stays with the farm
function rbLand(g) {
  const Q = g.rbq; g.rbq = undefined;
  if (g.over) return;
  for (const q of Q) for (let i = 0; i < RBR.n; i++) {
    const e = spawnUnit(g, q.s, 'rbrifle', clamp(q.u - q.f * (4 + i * 14), 0, L), q.v + (i ? 14 : -14));
    e.face = q.f; e.cd = 0.5 + i * 0.4;
    if (q.h && g.m2) m2Stay(g, e);
    else if (q.po) { e.po = { ...q.po }; e.holdU = undefined; e.holdV = undefined; }
  }
}
