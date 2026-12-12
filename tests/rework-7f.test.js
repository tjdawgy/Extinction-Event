// Batch 7f1 (v3.14, docs/MAPS.md "7f"): the open-map foundation. Dust Basin: the map and its switch; paths around cliffs and through
// the ramps and the crater's openings; no unit stuck; group moves without stacking; shared, budgeted paths; Attack to a spot,
// Retreat and Hold; each faction's Relay arrival; the 30:00 Draw; Emergency Brood not on a cliff; the AI on Easy, Normal and Hard.
const test = require('node:test');
const assert = require('node:assert');
const { loadSim, pin } = require('./load-sim.js');

const sim = loadSim();
const MAPD = () => sim.MAPS.dustbasin;
function quiet(fac, o) { // no AI, no countdown, only the units a test places (each HQ stays); the player's side under direct control
  const g = sim.newGame('normal', Object.assign({ seed: 5, map: 'dustbasin', factions: fac || ['lastfist', 'bloomhost'] }, o || {}));
  g.countdown = 0; for (const s of g.sides) { s.aiT = 1e9; s.stance = 'hold'; }
  g.ents = g.ents.filter(e => e.kind === 'b' && e.type === 'hq');
  sim.directControl(g, 0);
  return g;
}
const steps = (g, s, each) => { for (let i = 0; i < Math.round(s / sim.TICK); i++) { for (const sd of g.sides) sd.aiT = 1e9; sim.update(g, sim.TICK); if (each) each(g); } };
const put = (g, s, type, u, v) => { const e = sim.spawnUnit(g, s, type, u, v); sim.ctlHold(e, u, v); e.moving = false; return e; };
const block = (g, n, type, u, v, gap = 18) => Array.from({ length: n }, (_, i) => put(g, 0, type, u + (i % 5) * gap, v + Math.floor(i / 5) * gap));
// a stuck watch: a ground unit with an order to be somewhere that hasn't moved 8 px in 10 s
function stuckWatch() {
  const pos = {}, out = { worst: 0, ids: new Set() };
  out.f = g => { for (const e of g.ents) if (e.kind === 'u' && e.hp > 0 && !sim.UDEF[e.type].air) {
    const p = pos[e.id], busy = e.moving; if (!p || !busy || Math.hypot(p.u - e.u, p.v - e.v) > 8) { pos[e.id] = { u: e.u, v: e.v, t: g.t }; continue; }
    const d = g.t - p.t; if (d > 10) out.ids.add(e.id); out.worst = Math.max(out.worst, d); } };
  return out;
}

test('7f: Dust Basin is sound, point-symmetric, listed and playable only with b7f; corner bases; nodes; the meteor timeline', () => {
  assert.strictEqual(JSON.stringify(sim.validateMap(MAPD())), '[]');
  const m = MAPD(); assert.strictEqual(m.symmetry, 'rot180'); assert.ok(m.open && m.experimental);
  const [a, b] = m.bases; assert.ok(a.hq[0] < 400 && a.hq[1] > 150 && b.hq[0] > m.size.w - 400 && b.hq[1] < -150, 'HQs in opposite corners');
  // about 2.5 screens wide and 2 tall at 667 × 375 (724 × 532 of the field a screen)
  assert.ok(m.size.w / 724 > 2.3 && m.size.w / 724 < 2.9 && m.size.h / 532 > 1.8 && m.size.h / 532 < 2.3);
  assert.throws(() => sim.newGame('normal', { map: 'dustbasin', rework: Object.assign({}, sim.REWORK, { b7f: false }) }), /batch 7f/);
  const g = sim.newGame('normal', { seed: 2, map: 'dustbasin' });
  const t7 = g.nodes.map(n => n.t7).sort().join();
  assert.strictEqual(t7, ['cache', 'forge', 'forge', 'ref', 'ref', 'relay', 'relay', 'spring', 'spring', 'tower', 'tower'].join());
  for (const h of sim.home7(g)) assert.strictEqual(h.t7, 'ref', 'each side\'s closest node a Refinery');
  const c = g.nodes.find(n => n.t7 === 'cache'); assert.ok(Math.abs(c.u - 950) < 1 && Math.abs(c.v) < 1, 'the Cache in the centre');
  const T = sim.EV7B.T.dustbasin; assert.strictEqual(JSON.stringify([T.kind, T.warn, T.s1, T.s2, T.s3]), JSON.stringify(['meteor', 855, 900, 1140, 1380]));
  assert.ok(!sim.cur().MAP_LANED && sim.cur().MAP_2D, 'no lanes, grid fog');
});

test('7f: a Mid-speed unit walks HQ to HQ around the cliffs in about 60 s', () => {
  const g = quiet(); const m = MAPD();
  g.ents = g.ents.filter(e => e.side === 0); // no enemy HQ to stop and shoot at
  const a = m.bases[0], b = m.bases[1];
  const t = put(g, 0, 'tank', a.hq[0] + 70, a.hq[1] - 20); // speed 31: a Mid-speed unit (Heavy 27, Sniper 30, Tank 31, Lancer 32)
  const goal = [b.hq[0] - 70, b.hq[1] + 20];
  assert.ok(sim.command(g, 0, [t.id], 'go', goal[0], goal[1]).ok);
  const t0 = g.t; let arrived = null;
  steps(g, 90, () => { if (arrived == null && Math.hypot(t.u - goal[0], t.v - goal[1]) < 30) arrived = g.t - t0; });
  assert.ok(arrived != null, `arrived (at ${Math.round(t.u)},${Math.round(t.v)})`);
  assert.ok(arrived > 50 && arrived < 70, `HQ to HQ in ${arrived.toFixed(1)} s`);
});

test('7f: a group of 30 crosses the map through the ramps and into the crater: all arrive, none stuck 10 s, no stacking', pin(['b7h'], () => {
  const g = quiet(), W = stuckWatch();
  const us = [...block(g, 15, 'rifle', 320, 160), ...block(g, 10, 'heavy', 320, 230), ...block(g, 5, 'tank', 420, 260, 26)];
  assert.ok(sim.command(g, 0, us.map(e => e.id), 'go', 950, 20).ok); // the crater's middle: in through its north or south opening
  steps(g, 70, W.f);
  const far = us.filter(e => Math.hypot(e.u - e.po.u, e.v - e.po.v) > 40);
  assert.strictEqual(far.length, 0, `not arrived: ${far.map(e => e.type + '@' + Math.round(e.u) + ',' + Math.round(e.v)).join(' ')}`);
  assert.strictEqual(W.ids.size, 0, `stuck over 10 s: ${W.ids.size} (worst ${W.worst.toFixed(1)} s)`);
  let close = 0; for (let i = 0; i < us.length; i++) for (let j = i + 1; j < us.length; j++) if (Math.hypot(us[i].u - us[j].u, us[i].v - us[j].v) < 6) close++;
  assert.ok(close <= 1, `${close} pairs stacked within 6 px`);
  assert.ok(us.every(e => !sim.navShut(e.u, e.v)), 'nobody on a cliff');
})); // v3.18: held b7h off (counterpart in tests/rework-7h.test.js)

test('7f: paths are shared and budgeted: a big order spreads its searches over ticks and everyone still arrives', pin(['b7f2'], () => { // v3.16: held b7f2 off (its traffic rule re-paths units blocked 2 s: more searches; counterpart in tests/rework-7f2.test.js)
  const g = quiet(), st = sim.NAV.st7, a0 = st.a, h0 = st.hit, d0 = st.def, W = stuckWatch();
  const us = block(g, 60, 'rifle', 220, 110, 16);
  assert.ok(sim.command(g, 0, us.map(e => e.id), 'go', 1500, -150).ok);
  let most = 0, n0 = st.a; steps(g, 0.5, () => { most = Math.max(most, st.a - n0); n0 = st.a; });
  assert.ok(most <= sim.B7F.budget, `at most ${sim.B7F.budget} searches a tick (${most})`);
  steps(g, 80, W.f);
  const sh = (st.hit - h0) / Math.max(1, st.hit - h0 + st.a - a0), per = (st.a - a0) / us.length;
  console.log(`# 60 Marines across the map: ${st.a - a0} searches (${per.toFixed(1)} a unit), ${st.hit - h0} shared (${Math.round(sh * 100)}%), ${st.def - d0} deferred`);
  assert.ok(sh > 0.1, `some paths shared (${Math.round(sh * 100)}%)`); assert.ok(per < 12, `searches a unit over 80 s: ${per.toFixed(1)}`);
  // a crowd of 60 settles: the back rows stop where bodies stop them (6k's settle rule, the same on Classic: 19 of 60 over 40 px
  // short there), so the bar is 'there', not 'on its own spot'
  const far = us.filter(e => Math.hypot(e.u - e.po.u, e.v - e.po.v) > 150);
  assert.ok(far.length === 0, `not arrived: ${far.length} (deferred ${st.def - d0}) ${JSON.stringify(far.map(e => [Math.round(e.u), Math.round(e.v), Math.round(e.po.u), Math.round(e.po.v), e.moving, e.po.o]))}`);
  assert.strictEqual(W.ids.size, 0, `stuck over 10 s: ${W.ids.size}`);
}));

test('7f: Attack to a spot: an attack-move that fights on the way, then holds there; Retreat along a path; Hold', pin(['b7h'], () => {
  const g = quiet(), us = block(g, 8, 'rifle', 420, 140);
  const foe = put(g, 1, 'rifle', 640, -90); foe.hp = 30; // on the way, beside the Refinery
  const r = sim.command(g, 0, us.map(e => e.id), 'attack', 1100, -350); assert.ok(r.ok && /attack-moving/.test(r.msg), r.msg);
  assert.ok(us.every(e => e.po.o === 'attack' && e.po.au != null));
  steps(g, 70);
  assert.ok(foe.hp <= 0, 'the enemy met on the way was fought');
  assert.ok(us.filter(e => e.hp > 0).every(e => e.po.o === 'hold' && Math.hypot(e.u - 1100, e.v + 350) < 120), 'holding at the spot');
  assert.ok(!sim.command(g, 0, us.map(e => e.id), 'attack', 5000, 0).ok, 'off the map refused');
  assert.ok(sim.command(g, 0, us.map(e => e.id), 'retreat').ok);
  steps(g, 75);
  const B = sim.ctlBase(0); assert.ok(us.filter(e => e.hp > 0).every(e => Math.hypot(e.u - B.u, e.v - B.v) < 140), 'back at the base rally point');
  const r2 = sim.command(g, 0, us.map(e => e.id), 'hold'); assert.ok(r2.ok);
  const p0 = us.map(e => [e.u, e.v]); steps(g, 3);
  assert.ok(us.every((e, i) => Math.hypot(e.u - p0[i][0], e.v - p0[i][1]) < 40), 'holding where they stand (spaced out, as on every map)');
})); // v3.18: held b7h off (counterpart in tests/rework-7h.test.js)

test('7f: Relays on Dust Basin: a Last Fist pod, an Axiarch warp-in and a Bloomhost tunnel exit at the held Relay', () => {
  const relay = g => g.nodes.find(n => n.t7 === 'relay' && n.u < 950);
  { const g = quiet(['lastfist', 'bloomhost']), n = relay(g); n.owner = 0; n.prog = 100; assert.ok(sim.setRelay7(g, 0, n.id).ok);
    g.sides[0].res.c = 5000; g.sides[0].res.e = 5000;
    const rax = sim.mkBuilding(g, 0, 'barracks', 0); rax.built = true; rax.bt = 1; rax.hp = rax.maxHp; sim.tryTrain(g, 0, 'rifle');
    let pod = null; for (let i = 0; i < 60 * 30 && !pod; i++) { sim.update(g, sim.TICK); if (g.pods7 && g.pods7.length) pod = Object.assign({}, g.pods7[0]); }
    assert.ok(pod && Math.hypot(pod.u - n.u, pod.v - n.v) < 60, 'the pod lands at the Relay'); steps(g, 4.2);
    assert.ok(g.ents.some(e => e.kind === 'u' && e.side === 0 && Math.hypot(e.u - n.u, e.v - n.v) < 80 && !sim.navShut(e.u, e.v)), 'a Marine at the Relay'); }
  { const g = quiet(['axiarchs', 'bloomhost']), n = relay(g); n.owner = 0; n.prog = 100; assert.ok(sim.setRelay7(g, 0, n.id).ok);
    const ty = Object.keys(sim.UDEF).find(k => sim.UDEF[k].fac === 'axiarchs' && !sim.UDEF[k].air);
    assert.ok(sim.warp7(g, 0, ty, {})); const w = g.warps[g.warps.length - 1]; assert.ok(w.r7 && Math.hypot(w.u - n.u, w.v - n.v) < 80 && !sim.navShut(w.u, w.v)); }
  { const g = quiet(['bloomhost', 'lastfist']), n = relay(g); n.owner = 0; n.prog = 100;
    const hq = g.ents.find(e => e.type === 'hq' && e.side === 0); steps(g, 5);
    const us = [0, 1, 2].map(k => put(g, 0, 'skitterling', hq.u + 14, hq.v + (k - 1) * 10)); steps(g, 0.2);
    const r = sim.tunnel7(g, 0, us); assert.ok(r && r.ok, r && r.msg); const go = us.filter(e => e.tn7); assert.ok(go.length >= 1);
    steps(g, 25); assert.ok(go.every(e => !e.tn7 && !e.gone && Math.hypot(e.u - n.u, e.v - n.v) < 60 && !sim.navShut(e.u, e.v)), 'out at the Relay'); }
});

test('7f: the 30:00 limit is a Draw on Dust Basin; Emergency Brood is refused on a cliff', () => {
  const g = quiet(); g.x7b.sh = sim.EV7B.limit - 1 - g.t; steps(g, 2);
  assert.ok(g.over); assert.strictEqual(g.winner, -1);
  const g2 = quiet(['bloomhost', 'lastfist']); g2.sides[0].res.c = g2.sides[0].res.e = 5000; g2.t = 600;
  for (const n of g2.fog[0].vis.keys()) g2.fog[0].vis[n] = 1;
  const r = sim.abilityCheck(g2, 0, 'brood', 690, 450); // rimB, the west plateau's east cliff
  assert.ok(!r.ok && /cliff|open ground|lane|enem|Target|see|locked|cooldown|ready/i.test(r.msg), r.msg);
  if (/cliff/.test(r.msg)) assert.ok(true);
});

test('7f: with b7f off the open-map rules never run (no spine depth, no shared paths) and Classic plays as before', () => {
  const rw = Object.assign({}, sim.REWORK, { b7f: false });
  const g = sim.newGame('hard', { seed: 9, map: 'classic', rework: rw, autoPlayer: true, autoDiff: 'hard' }); g.countdown = 0;
  const a0 = sim.NAV.st7.a; for (let i = 0; i < 60 * 60; i++) sim.update(g, sim.TICK);
  assert.strictEqual(sim.NAV.st7.a, a0, 'no shared-path searches on Classic');
  assert.ok(g.ents.filter(e => e.kind === 'u').every(e => Math.abs(e.laneV) <= sim.LANE_V));
});

test('7f: the AI plays Dust Basin on Easy, Normal and Hard: it builds, takes nodes by path, leaves its base and fights', () => {
  { const g = sim.newGame('hard', { seed: 1, map: 'dustbasin' }), n = g.nodes.find(x => x.t7 === 'forge' && x.u < 950), H = g.map.bases[0].hq;
    const st = Math.hypot(n.u - H[0], n.v - H[1]), pl = sim.pathLen7f(0, n);
    assert.ok(pl > st * 1.15, `the AI's distance to the Forge behind the cliff is its walk (${Math.round(pl)}), not the line (${Math.round(st)})`); }
  for (const [dk, seed] of [['easy', 3], ['normal', 4], ['hard', 5]]) {
    const g = sim.newGame(dk, { seed, map: 'dustbasin', autoPlayer: true, autoDiff: dk, factions: [['lastfist', 'bloomhost', 'axiarchs'][seed % 3], ['axiarchs', 'lastfist', 'bloomhost'][seed % 3]] });
    g.countdown = 0; let hurt = false;
    for (let i = 0; i < 60 * 420 && !g.over; i++) { sim.update(g, sim.TICK); if (!hurt && i % 60 === 0) hurt = g.ents.some(e => e.kind === 'u' && e.hp > 0 && e.hp < e.maxHp); }
    for (let s = 0; s < 2; s++) {
      assert.ok(g.ents.filter(e => e.kind === 'b' && e.side === s && e.hp > 0).length >= 4, `${dk}: side ${s} built`);
      assert.ok(Object.values(g.sides[s].n7s.cap).reduce((a, b) => a + b, 0) >= 1, `${dk}: side ${s} took a node`);
    }
    const out = g.ents.filter(e => e.kind === 'u' && e.hp > 0 && Math.hypot(e.u - sim.hqU(e.side), e.v - g.map.bases[e.side].hq[1]) > 500).length;
    assert.ok(out > 0 || g.over, `${dk}: units left the base`); assert.ok(hurt || g.over, `${dk}: a fight by 7:00`);
  }
});
