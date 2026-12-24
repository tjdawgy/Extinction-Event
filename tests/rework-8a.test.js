// v3.19 (batch 8a, docs/MAPS.md "8a", docs/CONTROLS.md), in the SIM: the StarCraft-style controls (Move ignores enemies on the way;
// an attack-move fights its way and stays at its spot, on a leash; Hold never moves; Retreat ignores enemies), sight × 1.5 and the
// Watchtowers, what the AI may know (Feral health included), the open-map AI (sieges led by long guns, the Turtle's committed attack
// and its half's packs, no swarm alone at Ferals), Frontier's cliff tip, the self-play seats. Off = v3.18: tests/determinism.test.js
// (FP_V318). The browser side: tests/rework-8a-ui.test.js.
const test = require('node:test');
const assert = require('node:assert');
const { loadSim, pin } = require('./load-sim');

const sim = loadSim();
test.afterEach(() => sim.useMap('classic'));
const { B8A, SIGHT, UDEF } = sim;
function quiet(map, fac) { // no AI, no countdown, only the HQs; side 0 under direct control
  const g = sim.newGame('normal', { seed: 5, map, factions: fac || ['lastfist', 'bloomhost'] });
  g.countdown = 0; for (const s of g.sides) { s.aiT = 1e9; s.stance = 'hold'; }
  g.ents = g.ents.filter(e => e.kind === 'b' && e.type === 'hq'); if (g.guards) g.guards = [];
  sim.directControl(g, 0); return g;
}
const step = (g, secs, each) => { for (let i = 0; i < Math.round(secs * 60); i++) { for (const s of g.sides) s.aiT = 1e9; if (each) each(); sim.update(g, sim.TICK); g.events.length = 0; } };
const put = (g, s, type, u, v, n = 1) => Array.from({ length: n }, (_, i) => { const e = sim.spawnUnit(g, s, type, u + (i % 4) * 14, v + Math.floor(i / 4) * 16); if (s) { e.holdU = e.u; e.holdV = e.v; } return e; });
const tough = e => { e.hp = e.maxHp = 1e6; return e; };
const ids = us => us.map(u => u.id), D = (e, x, y) => Math.hypot(e.u - x, e.v - y);
const MAPS = [['classic', 420, 0, 860, 0], ['twolane', 520, -190, 960, -190], ['dustbasin', 780, 290, 1180, 290]]; // from, to (a clear straight stretch)

for (const [map, x0, y0, x1, y1] of MAPS) {
  test(`8a: Move ignores enemies on the way (${map}); there the units guard the spot`, () => {
    const g = quiet(map), us = put(g, 0, 'rifle', x0, y0, 4).map(tough), E = put(g, 1, 'skitterling', (x0 + x1) / 2, y0 + 30, 3).map(tough);
    let shots = 0; assert.ok(sim.command(g, 0, ids(us), 'go', x1, y1).ok);
    const d0 = Math.min(...us.map(u => UDEF.rifle.speed));
    step(g, Math.hypot(x1 - x0, y1 - y0) / d0 + 4, () => { if (us.some(u => u.po.o === 'go' && u.tgt)) shots++; });
    assert.strictEqual(shots, 0, 'no unit took a target while moving');
    for (const u of us) { assert.ok(D(u, x1, y1) < 200, `there (${u.u | 0},${u.v | 0})`); assert.ok(u.po.o === 'hold' && u.po.g, 'guarding'); }
    assert.ok(E.length === 3);
  });
  test(`8a: Attack to a spot fights on the way, carries on and stays there, never back to the start (${map})`, () => {
    const g = quiet(map), us = put(g, 0, 'rifle', x0, y0, 6).map(tough), E = put(g, 1, 'skitterling', (x0 + x1) / 2, y0, 3);
    const r = sim.command(g, 0, ids(us), 'attack', x1, y1); assert.ok(r.ok, r.msg);
    let fought = 0; step(g, 24, () => { if (us.some(u => u.tgt)) fought++; });
    assert.ok(fought > 0 && E.every(e => e.hp <= 0), 'they stopped and killed what they met');
    for (const u of us) { assert.ok(D(u, x1, y1) < 70, `at the spot (${u.u | 0},${u.v | 0})`); assert.ok(u.po.o === 'hold' && u.po.g); }
    const at = us.map(u => [u.u, u.v]); step(g, 6); us.forEach((u, i) => assert.ok(D(u, ...at[i]) < 12, 'and stays'));
  });
}
test('8a: melee units on an attack-move close on what they meet; on a Move they walk past it', () => {
  for (const [o, hit] of [['attack', true], ['go', false]]) { const g = quiet('classic', ['bloomhost', 'lastfist']), [r] = put(g, 0, 'ravager', 450, 0).map(tough), [e] = put(g, 1, 'rifle', 620, 50).map(tough); let t = 0; sim.command(g, 0, [r.id], o, 900, -40); step(g, 6, () => { if (r.tgt === e.id) t++; }); assert.strictEqual(t > 0, hit, o); }
});
test('8a: Attack is refused nowhere for want of a lane: no lane index is ever needed, on any map', () => {
  for (const map of Object.keys(sim.MAPS)) {
    const g = quiet(map), B = sim.ctlBase(0), us = put(g, 0, 'rifle', B.u, B.v, 2), x = B.u + 200, r = sim.command(g, 0, ids(us), 'attack', x, B.v);
    assert.ok(r.ok, `${map}: ${r.msg}`); for (const u of us) assert.ok(u.po.o === 'attack' && Math.hypot(u.po.au - x, u.po.av - B.v) < 160, `${map}: to the spot`);
  }
});
for (const type of ['rifle', 'skitterling', 'tank']) test(`8a: the leash at the spot: a ${type} follows a fleeing enemy no further than about ${B8A.leash} px, then walks back`, () => {
  const g = quiet('dustbasin', [type === 'skitterling' ? 'bloomhost' : 'lastfist', 'bloomhost']), x = 860, y = 330, [u] = put(g, 0, type, 700, 330).map(tough);
  sim.command(g, 0, [u.id], 'attack', x, y); step(g, 14); assert.ok(D(u, x, y) < 14, 'arrived');
  const [e] = put(g, 1, 'rifle', x + 60, y).map(tough); let far = 0, moved = 0;
  step(g, 14, () => { e.u += 40 / 60; e.holdU = e.u; e.holdV = e.v; far = Math.max(far, D(u, x, y)); if (D(u, x, y) > 25) moved++; });
  assert.ok(moved > 0, 'it went after it'); assert.ok(far <= B8A.leash + 15, `furthest ${far | 0}`);
  step(g, 10); assert.ok(D(u, x, y) < 16, `back at its spot (${u.u | 0},${u.v | 0}), not at the start`);
});
test('8a: an enemy that never comes into range isn\'t chased', () => {
  const g = quiet('dustbasin'), [u] = put(g, 0, 'rifle', 860, 330), [e] = put(g, 1, 'medic', 860 + UDEF.rifle.range + 60, 330).map(tough); void e;
  sim.command(g, 0, [u.id], 'attack', 860, 330); step(g, 6); assert.ok(D(u, 860, 330) < 14);
});
test('8a: Hold: every unit type of every faction stays exactly where it is with enemies all around, and those with a gun in reach fire', () => {
  for (const fac of ['lastfist', 'bloomhost', 'axiarchs']) {
    for (const t of Object.keys(UDEF).filter(t => (UDEF[t].fac || 'lastfist') === fac && sim.rwShown(t))) {
      const g = quiet('dustbasin', [fac, 'lastfist']), [u] = put(g, 0, t, 860, 330).map(tough); if (!u || u.type !== t) continue;
      const E = [...put(g, 1, 'tank', 860 + 90, 330), ...put(g, 1, 'rifle', 860 - 100, 340, 2), ...put(g, 1, 'aircraft', 900, 300)].map(tough);
      assert.ok(sim.command(g, 0, [u.id], 'hold').ok); const a = [u.u, u.v]; let far = 0, tgt = 0;
      step(g, 9, () => { for (const e of E) { e.hp = 1e6; } if (!(u.sn6 || u.dr6)) far = Math.max(far, D(u, ...a)); if (u.tgt) tgt++; });
      assert.ok(far < 0.01, `${t} moved ${far.toFixed(2)}`); assert.ok(!u.bur, t + ' above ground');
      if (UDEF[t].weapon && !sim.rwD(g, t).melee && (sim.rwD(g, t).range || 0) >= 110 && UDEF[t].hitsGround !== false && !UDEF[t].minRange) assert.ok(tgt > 0, `${t} fires at what is in range`);
    }
  }
});
test('8a: a unit on Hold isn\'t pushed aside, and a friend on the move gets past it', () => {
  const g = quiet('dustbasin'), H = put(g, 0, 'tank', 860, 330, 1), [m] = put(g, 0, 'tank', 700, 330);
  sim.command(g, 0, ids(H), 'hold'); const a = [H[0].u, H[0].v]; sim.command(g, 0, [m.id], 'go', 1000, 330); step(g, 16);
  assert.ok(D(H[0], ...a) < 0.01); assert.ok(m.u > 940, `past it (${m.u | 0})`);
});
test('8a: Retreat ignores enemies on the way home', () => {
  const g = quiet('dustbasin'), us = put(g, 0, 'rifle', 960, 330, 3).map(tough); put(g, 1, 'skitterling', 800, 330, 3).map(tough);
  sim.command(g, 0, ids(us), 'retreat'); let t = 0; const B = sim.ctlBase(0), d0 = D(us[0], B.u, B.v); step(g, 8, () => { if (us.some(u => u.tgt)) t++; });
  assert.strictEqual(t, 0); assert.ok(D(us[0], B.u, B.v) < d0 - 150);
});
test('8a: a tap on an enemy still targets it; Ferals on an attack-move\'s way are fought, on a Move\'s they are passed', () => {
  const g = quiet('dustbasin'), us = put(g, 0, 'rifle', 800, 290, 4).map(tough), [a, b] = [...put(g, 1, 'medic', 940, 270), ...put(g, 1, 'tank', 960, 310)].map(tough); void a;
  sim.updateVision(g); assert.ok(sim.command(g, 0, ids(us), 'target', b.id).ok); step(g, 7); assert.ok(us.every(u => u.tgt === b.id), us.map(u => [u.tgt, u.po.o, u.u | 0, u.v | 0]).join(' | '));
  for (const [o, hit] of [['attack', true], ['go', false]]) {
    const h = sim.newGame('normal', { seed: 5, map: 'frontier', factions: ['lastfist', 'bloomhost'] }); h.countdown = 0; for (const s of h.sides) s.aiT = 1e9; sim.directControl(h, 0);
    const P = h.x7h.pk[0], vs = put(h, 0, 'tank', P.at[0] - 200, P.at[1], 4).map(tough); sim.command(h, 0, ids(vs), o, P.at[0], P.at[1]); step(h, 3.2);
    assert.strictEqual(h.guards.some(x => x.f7h === 0 && x.hp < x.maxHp), hit, o);
  }
});
test('8a: new units gather at the rally point and guard it; a resumed v3.18 match keeps the old rules', () => {
  const g = quiet('classic'); sim.ctlTrained && 0; const [u] = put(g, 0, 'rifle', 400, 0); assert.ok(u.po.o === 'hold' && u.po.g);
  const o = JSON.parse(sim.serialize(g, {})); delete o.rw.b8a; const h = sim.deserialize(JSON.stringify(o)); assert.ok(h && !sim.rwB8a(h));
  h.countdown = 0; for (const s of h.sides) s.aiT = 1e9; const U = h.ents.find(e => e.type === 'rifle'); put(h, 1, 'skitterling', 520, 0, 2).map(tough);
  sim.command(h, 0, [U.id], 'go', 900, 0); let t = 0; step(h, 3, () => { if (U.tgt) t++; }); assert.ok(t > 0, 'the old move stops to fight');
});

/* ---- 2. sight and fog ---- */
test('8a: every unit sees 1.5 × as far, for both sides alike; buildings as before; Watchtowers well above units', () => {
  for (const s of [0, 1]) for (const t of ['rifle', 'tank', 'drone']) {
    const g = quiet('dustbasin', ['lastfist', 'lastfist']); g.ents = []; g.nodes = []; const [u] = put(g, s, t, 950, 0); sim.updateVision(g); const f = g.fog[s], c = sim.cur(), row = c.cellOf(950, 0);
    let r = 0; for (let x = 950; f.vis[c.cellOf(x, 0)] && x < 1890; x += 5) r = x - 950; void row; void u;
    assert.ok(Math.abs(r - SIGHT[t] * 1.5) <= 25, `${t}: ${r} for ${SIGHT[t] * 1.5}`);
  }
  const g = quiet('dustbasin'), tw = g.nodes.find(n => n.t7 === 'tower'), hi = Math.max(...Object.keys(UDEF).filter(t => t !== 'drone').map(t => sim.sight8a(g, t)));
  assert.ok(sim.tower8a(g, tw) >= hi * 1.4, `Watchtower ${sim.tower8a(g, tw)}, the best fighting unit ${hi}`); assert.ok(sim.tower8a(g, tw) > sim.sight8a(g, 'drone'));
});
test('8a: a Sniper sees its whole range and needs no spotter; Artillery still fires only at what its side can see (counterparts of fog.test\'s spotter tests)', () => {
  for (const [type, gap, alone] of [['sniper', 250, true], ['artillery', 400, false]]) {
    const g = sim.newGame('normal', { seed: 5 }); g.countdown = 0; g.ents = g.ents.filter(e => e.type === 'hq'); sim.directControl(g, 0);
    put(g, 0, type, 700, 0); const foe = put(g, 1, 'heavy', 700 + gap, 0)[0]; foe.hp = foe.maxHp = 1e5;
    step(g, 6, () => { foe.u = 700 + gap; foe.v = 0; });
    assert.strictEqual(sim.visibleTo(g, 0, foe), alone, type); assert.strictEqual(foe.hp < foe.maxHp, alone, `${type}: ${foe.hp}`);
    if (alone) continue;
    const eye = put(g, 0, 'rifle', 700 + gap - 200, 0)[0]; eye.hp = eye.maxHp = 1e5; step(g, 10, () => { foe.u = 700 + gap; foe.v = 0; });
    assert.ok(foe.hp < foe.maxHp, 'with a Marine watching it is shelled');
  }
});
test('8a: the three fog states in the SIM: never seen, seen before (its buildings remembered, its units not), in view', () => {
  const g = quiet('dustbasin'), c = sim.cur(), at = [1000, 330], k = c.cellOf(...at), f = g.fog[0]; g.nodes = [];
  sim.updateVision(g); assert.deepStrictEqual([f.vis[k], f.exp[k]], [0, 0]);
  const T = sim.rangeBuilding(g, 1, 'bloomhost', 'turret', ...at), [e] = put(g, 1, 'spitter', 1010, 350), [u] = put(g, 0, 'rifle', 860, 330); sim.updateVision(g);
  assert.deepStrictEqual([f.vis[k], f.exp[k]], [1, 1]); assert.ok(f.ghosts[T.id] && sim.visibleTo(g, 0, e));
  u.u = 300; sim.updateVision(g); assert.deepStrictEqual([f.vis[k], f.exp[k]], [0, 1]); assert.ok(f.ghosts[T.id], 'the building as last seen'); assert.ok(!sim.visibleTo(g, 0, e), 'no units');
  T.hp = 0; g.ents = g.ents.filter(x => x !== T); sim.updateVision(g); assert.ok(f.ghosts[T.id], 'still shown: nobody saw it fall'); u.u = 860; sim.updateVision(g); assert.ok(!f.ghosts[T.id], 'seen gone');
});
function ai(map, fac, kind = 'boomer') { // side 0 an AI brain without its economy: ai7f2 is called by hand
  const g = sim.newGame('hard', { seed: 9, map, factions: fac, autoPlayer: true, autoDiff: 'hard' }); g.countdown = 0; for (const s of g.sides) { s.aiT = 1e9; s.stance = 'hold'; }
  g.ents = g.ents.filter(e => e.type === 'hq'); return g;
}
const think = (g, s, kind, thV = 0) => { const mine = g.ents.filter(e => e.kind === 'u' && e.side === s && e.hp > 0), theirs = Object.values(g.fog[s].intel).map(m => ({ type: m.type, u: m.u, v: m.v, fresh: g.t - m.t < 12 })); g.sides[s].t7 = 0; g.sides[s].persona = Object.assign({}, g.sides[s].persona, { kind }); /* v3.20: the rules read the side's dials */ sim.ai7f2(g, s, { label: 'Hard' }, { kind }, mine, theirs, sim.armyValue(mine), thV); };
test('8a: the AI knows a pack\'s health only from what it has seen; unseen for a while it is taken as whole; a pack gone unseen still counts', () => {
  const g = ai('frontier', ['lastfist', 'bloomhost']), P = g.x7h.pk[0], F = g.guards.filter(x => x.f7h === 0), whole = sim.ferPow7h(g, 0, 0);
  for (const x of F) x.hp = x.maxHp * 0.1; sim.updateVision(g); sim.ferSee8a(g, 0); assert.strictEqual(sim.ferPow7h(g, 0, 0), whole, 'hurt out of its sight: whole, as far as it knows');
  const [u] = put(g, 0, 'rifle', P.at[0] - 200, P.at[1]); sim.updateVision(g); sim.ferSee8a(g, 0); const low = sim.ferPow7h(g, 0, 0); assert.ok(low < whole * 0.7, 'seen: hurt');
  u.u = 200; u.v = 400; sim.updateVision(g); sim.ferSee8a(g, 0); assert.strictEqual(sim.ferPow7h(g, 0, 0), low, 'remembered'); g.t += B8A.fer.forget + 1; assert.strictEqual(sim.ferPow7h(g, 0, 0), whole, 'then taken to have healed');
  for (const x of F) x.hp = 0; g.guards = g.guards.filter(x => x.hp > 0); sim.ferSee8a(g, 0); assert.strictEqual(sim.ferEst8a(g, 0, 0).length, F.length, 'killed out of its sight');
  u.u = P.at[0] - 200; u.v = P.at[1]; sim.updateVision(g); sim.ferSee8a(g, 0); assert.strictEqual(sim.ferEst8a(g, 0, 0).length, 0, 'seen gone');
});

/* ---- 3. the open-map AI ---- */
const gunAt = (g, s, u, v) => { const T = sim.rangeBuilding(g, s, g.sides[s].faction, 'turret', u, v); g.fog[1 - s].ghosts[T.id] = { id: T.id, type: 'turret', fac: T.fac, side: s, slot: 90, tier: 1, u, v, half: T.half }; return T; };
test('8a: a siege with guns that outrange the Turret leads with them; the rest waits just outside its reach', () => {
  const g = ai('frontier', ['lastfist', 'bloomhost']), hq = g.sides[1].hq, T = gunAt(g, 1, hq.u - 260, hq.v), R = sim.BD('bloomhost', 'turret').gun[1].range;
  const A = put(g, 0, 'artillery', T.u - 420, T.v, 4), M = put(g, 0, 'rifle', T.u - 400, T.v + 60, 8), K = {}, army = A.concat(M); g.sides[0].k7s = undefined;
  assert.ok(sim.lead8a(g, 0, K, army, [T.u - 400, T.v]));
  for (const u of A) { const k = Math.hypot(u.p7[0] - T.u, u.p7[1] - T.v); assert.ok(k - T.half > R && k - T.half <= sim.reach8a(g, u), `Artillery at ${k | 0} (half ${T.half}, at ${u.p7}, gun at ${T.u},${T.v}, ${R}, its reach ${sim.reach8a(g, u)})`); }
  for (const u of M) assert.ok(Math.hypot(u.p7[0] - T.u, u.p7[1] - T.v) > R + 10, 'the screen outside the gun');
  assert.ok(!sim.lead8a(g, 0, {}, M, [T.u - 400, T.v]), 'Marines alone don\'t outrange it: everyone goes in, as before');
});
test('8a: a siege isn\'t given up while its long guns outrange the known guns and its army is clearly stronger', () => {
  const run = n => {
    const g = ai('frontier', ['lastfist', 'bloomhost']), hq = g.sides[1].hq, T = gunAt(g, 1, hq.u - 260, hq.v); g.t = 700;
    const A = put(g, 0, 'artillery', T.u - 420, T.v, 4), M = put(g, 0, 'tank', T.u - 400, T.v + 60, n), side = g.sides[0]; void A; void M;
    side.stance = 'attack'; side.pushMode = 'all'; side.stanceAt = 1; side.p7 = { m: 'attack', at: null, bk: 0, a: null, k7: { t0: 600, v0: 40000, at: 1, r: 'n', rt: 0 } }; // under 35% of what it set out with
    put(g, 1, 'spitter', T.u - 300, T.v, n > 4 ? 6 : 40).forEach(e => { g.fog[0].intel[e.id] = { type: 'spitter', u: e.u, v: e.v, t: g.t }; }); think(g, 0, 'boomer'); return !!side.p7.k7;
  };
  assert.ok(run(14), 'still clearly stronger: it stays'); assert.ok(!run(1), 'no longer: it goes home');
});
// v3.22: b9b held off (intended: the new personalities bring their own dials; counterpart in rework-9b.test.js)
test('8a: a Turtle that hasn\'t attacked commits its whole army at 19:30, once, even when it doesn\'t think it is ahead', pin(['b9b'], () => {
  const g = ai('frontier', ['lastfist', 'bloomhost']), side = g.sides[0], B = sim.ctlBase(0); put(g, 0, 'tank', B.u, B.v, 8); g.t = 1100; think(g, 0, 'turtle', 99999); assert.ok(!side.p7.k7, 'not before');
  g.t = B8A.turtle.by + 1; think(g, 0, 'turtle', 99999); assert.ok(side.p7.k7 && side.p7.k7.force); assert.strictEqual(side.stance, 'attack'); assert.ok(side.k7s.t8 <= 1200 && side.k7s.t8f === 1);
  g.t += B8A.turtle.dur + 5; think(g, 0, 'turtle', 99999); assert.ok(!side.p7.k7, 'over'); g.t += 200; think(g, 0, 'turtle', 99999); assert.ok(!side.p7.k7, 'once a match');
  const h = ai('frontier', ['lastfist', 'bloomhost']); put(h, 0, 'tank', B.u, B.v, 8); h.t = B8A.turtle.by + 1; think(h, 0, 'economist', 99999); assert.ok(!h.sides[0].p7.k7, 'only the Turtle');
}));
// v3.22: b9b held off (intended: the new personalities bring their own dials; counterpart in rework-9b.test.js)
test('8a: a Turtle clears its own half\'s pack from 8:00 (the middle\'s from 12:00)', pin(['b9b'], () => {
  const run = t => { const g = ai('frontier', ['lastfist', 'bloomhost']), B = sim.ctlBase(0), side = g.sides[0]; put(g, 0, 'tank', B.u, B.v, 14); g.t = t; think(g, 0, 'turtle', 99999); return side.p7.f7 && side.p7.f7.i; };
  assert.ok(run(470) == null); const i = run(485), g = ai('frontier', ['lastfist', 'bloomhost']); assert.ok(i != null && sim.own8a(0, g.x7h.pk[i]), `its own half's pack (${i})`); assert.ok(!sim.own8a(0, g.x7h.pk[2]) && !sim.own8a(1, g.x7h.pk[2]), 'the basin is nobody\'s');
}));
test('8a: a swarm alone is never sent at a pack; with sturdy units along it is, and those go in first', () => {
  const go = list => { const g = ai('frontier', ['bloomhost', 'lastfist']), B = sim.ctlBase(0); for (const [t, n] of list) put(g, 0, t, B.u, B.v, n); g.t = 600; think(g, 0, 'boomer', 99999); return g; };
  assert.ok(!go([['skitterling', 60]]).sides[0].p7.f7, '60 Skitterlings alone: no'); assert.ok(!go([['spitter', 30]]).sides[0].p7.f7, 'nor 30 Spitters');
  const g = go([['ravager', 8], ['skitterling', 20]]), F = g.sides[0].p7.f7; assert.ok(F, 'with Ravagers: yes');
  const P = g.x7h.pk[F.i], near = u => D(u, ...P.at); let bad = 0, both = 0;
  for (let k = 0; k < 90 && g.sides[0].p7.f7; k++) { step(g, 1); think(g, 0, 'boomer', 99999); const sk = g.ents.filter(e => e.side === 0 && e.type === 'skitterling' && e.hp > 0), rv = g.ents.filter(e => e.side === 0 && e.type === 'ravager' && e.hp > 0); if (!both && sk.some(u => near(u) < 200) && !rv.some(u => near(u) < 260)) bad++; if (rv.some(u => near(u) < 200)) both = 1; }
  assert.strictEqual(bad, 0, 'no Skitterling at the pack before a Ravager'); assert.ok(both, 'the Ravagers reached it');
});
test('8a: Frontier\'s cliff tip is open and still its own image turned 180°; with b8a off the grid is the map\'s own', () => {
  const g = quiet('frontier'); step(g, 0.1); const N = sim.cur().NAV, T = N.nx * N.ny, a = N.b.slice(); for (let k = 0; k < T; k++) assert.strictEqual(!!a[k], !!a[T - 1 - k]);
  assert.ok(!sim.navShut(1165, 405)); assert.ok(!sim.navShut(2900 - 1165, -405)); g.rw.b8a = false; step(g, 0.1); assert.ok(sim.navShut(1165, 405));
});
for (const m of [1, -1]) test(`8a: thirty Titans and Heavies pass the far mesa's ramp corner (${m > 0 ? 'west' : 'east'}) without one of them stuck (v3.18: 1-2 stuck over 10 s)`, () => {
  const g = quiet('frontier'), T = p => m > 0 ? p : [2900 - p[0], -p[1]], f = T([1500, 150]), t = T([1000, 620]), us = Array.from({ length: 30 }, (_, i) => sim.spawnUnit(g, 0, i % 2 ? 'heavy' : 'titan', f[0] + (i % 6) * 22 - 55, f[1] + Math.floor(i / 6) * 22 - 44)), pos = {}; let worst = 0, k = 0;
  sim.command(g, 0, ids(us), 'go', ...t);
  step(g, 90, () => { if (k++ % 30) return; for (const e of us) { const p = pos[e.id]; if (!e.moving || e.po.o !== 'go' || !p || Math.hypot(p.u - e.u, p.v - e.v) > 8) pos[e.id] = { u: e.u, v: e.v, t: g.t }; else worst = Math.max(worst, g.t - p.t); } });
  assert.ok(worst <= 10, `stuck ${worst.toFixed(1)} s`); assert.ok(us.filter(e => D(e, ...t) < 230).length >= 28);
});
test('8a: self-play seats: every faction pairing plays both ways round equally on every map, with every personality pairing', () => {
  const { execFileSync } = require('child_process'), path = require('path');
  const L = JSON.parse(execFileSync(process.execPath, [path.join(__dirname, '..', 'audit', 'sim', 'selfplay-6c.js'), '--maps', 'frontier,dustbasin', '--list'], { encoding: 'utf8' })), n = {};
  assert.strictEqual(L.length, 108); for (const m of L) { const k = `${m.map} ${m.a} ${m.b}`; n[k] = (n[k] || 0) + 1; }
  for (const k in n) { const [m, a, b] = k.split(' '); assert.strictEqual(n[k], n[`${m} ${b} ${a}`], k); assert.strictEqual(n[k], 9); } assert.strictEqual(Object.keys(n).length, 12);
});
test('8a off: Move stops to fight, sight as before (v3.18)', pin(['b8a'], () => {
  const g = quiet('classic'), us = put(g, 0, 'rifle', 420, 0, 2); put(g, 1, 'skitterling', 600, 0, 2).map(tough); sim.command(g, 0, ids(us), 'go', 900, 0); let t = 0; step(g, 4, () => { if (us.some(u => u.tgt)) t++; }); assert.ok(t > 0);
  assert.strictEqual(sim.sight8a(g, 'rifle'), SIGHT.rifle);
}));
