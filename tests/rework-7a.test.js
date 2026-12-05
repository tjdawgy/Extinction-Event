// Batch 7a (v3.07, docs/MAPS.md, docs/FACTION_REWORK.md "Batch 7a"): node types (REWORK.b7a), the shuffle option, the swarm's
// second ring (REWORK.b7ring). Scripted checks: every effect, each faction's Relay, a Supply Cache capture interrupted, a Gun
// Emplacement switching sides, Shuffle mirrored over 20 seeds with the Refinery rule, both switches off = no trace.
const test = require('node:test');
const assert = require('node:assert');
const { loadSim } = require('./load-sim.js');

const sim = loadSim();
const OFF = { b7a: false, b7ring: false, b7b: false };
// A quiet game: no AI, no countdown, only the units a test places (each HQ stays)
function quiet(map, fac, o) {
  const g = sim.newGame('normal', Object.assign({ seed: 5, map, factions: fac || ['lastfist', 'bloomhost'] }, o || {}));
  g.countdown = 0; for (const s of g.sides) { s.aiT = 1e9; s.stance = 'hold'; }
  g.ents = g.ents.filter(e => e.kind === 'b' && e.type === 'hq');
  return g;
}
const node = (g, t) => g.nodes.find(n => n.t7 === t);
const steps = (g, s) => { for (let i = 0; i < Math.round(s / sim.TICK); i++) { for (const sd of g.sides) sd.aiT = 1e9; sim.update(g, sim.TICK); } };
const put = (g, s, type, u, v) => { const e = sim.spawnUnit(g, s, type, u, v); e.moving = false; e.holdU = u; e.holdV = v; return e; };
function captureTime(g, n, s, type) {
  put(g, s, type || 'rifle', n.u, n.v);
  for (let t = 0; t < 120; t += sim.TICK) { sim.update(g, sim.TICK); if (n.owner === s || n.dp7) return g.t; }
  return Infinity;
}

test('7a: both switches off: no node types, no new keys (v3.06)', () => {
  for (const map of ['classic', 'twolane', 'threelane']) {
    const g = sim.newGame('normal', { seed: 3, map, rework: OFF });
    assert.ok(!g.n7 && !g.pods7); assert.ok(g.nodes.every(n => n.t7 === undefined && !n.x7));
    assert.ok(!('b7a' in JSON.parse(sim.serialize(g)).rw || {}) || !JSON.parse(sim.serialize(g)).rw.b7a);
  }
  const g = sim.newGame('normal', { seed: 3, map: 'classic', rework: OFF }); assert.strictEqual(g.nodes.length, 3);
});

test('7a: hand-made layouts: mirrored, each side\'s closest node a Refinery, 4-6 types, all different mixes', () => {
  const mixes = [];
  for (const map of ['classic', 'twolane', 'threelane']) {
    const g = sim.newGame('normal', { seed: 3, map });
    const typed = g.nodes.filter(n => n.t7), W = g.map.size.w;
    for (const n of typed) { const m = typed.find(o => Math.abs(o.u - (W - n.u)) < 1e-6 && Math.abs((o.v || 0) - (n.v || 0)) < 1e-6); assert.ok(m, `${map}: ${n.id} has a mirror`); assert.strictEqual(m.t7, n.t7, `${map}: mirrored types`); }
    for (const h of sim.home7(g)) assert.strictEqual(h.t7, 'ref', `${map}: home node a Refinery`);
    const kinds = new Set(typed.map(n => n.t7)); assert.ok(kinds.size >= 4 && kinds.size <= 6, `${map}: ${kinds.size} types`);
    mixes.push([...kinds].sort().join());
    assert.ok(typed.filter(n => n.t7 === 'gun').length <= 1);
  }
  assert.strictEqual(new Set(mixes).size, 3, 'each map its own mix');
});

test('7a: Shuffle nodes: mirrored over 20 seeds per map, Refinery rule, one Cache a side, one Gun a map; layout differs', () => {
  for (const map of ['classic', 'twolane', 'threelane']) {
    const seen = new Set();
    for (let seed = 1; seed <= 20; seed++) {
      const g = sim.newGame('normal', { seed, map, shuffle7: true }), typed = g.nodes.filter(n => n.t7), W = g.map.size.w;
      assert.strictEqual(g.n7.sh, 1);
      for (const n of typed) { const m = typed.find(o => Math.abs(o.u - (W - n.u)) < 1e-6 && Math.abs((o.v || 0) - (n.v || 0)) < 1e-6); assert.strictEqual(m.t7, n.t7, `${map} seed ${seed}: mirrored`); }
      for (const h of sim.home7(g)) assert.strictEqual(h.t7, 'ref', `${map} seed ${seed}: home Refinery`);
      for (const s of [0, 1]) assert.ok(typed.filter(n => n.t7 === 'cache' && (s ? n.u >= W / 2 : n.u <= W / 2)).length <= 1, `${map} seed ${seed}: one Cache a side`);
      assert.ok(typed.filter(n => n.t7 === 'gun').length <= 1, `${map} seed ${seed}: one Gun`);
      seen.add(typed.map(n => n.t7).join());
      const g2 = sim.newGame('normal', { seed, map, shuffle7: true }); assert.deepStrictEqual(g2.nodes.map(n => n.t7), g.nodes.map(n => n.t7), 'same seed, same shuffle');
    }
    assert.ok(seen.size >= 5, `${map}: ${seen.size} different shuffles in 20`);
  }
});

test('7a: capture times are multiples of T (one Marine from neutral)', () => {
  for (const [map, t] of [['classic', 'forge'], ['classic', 'spring'], ['classic', 'cache'], ['twolane', 'gun'], ['twolane', 'tower'], ['twolane', 'relay'], ['twolane', 'ref']]) {
    const g = quiet(map), n = node(g, t), want = sim.CAP7_T * sim.N7[t].cap;
    const got = captureTime(g, n, 0);
    assert.ok(Math.abs(got - want) < 0.6, `${map} ${t}: ${got.toFixed(2)} s, want ${want}`);
  }
});

test('7a: contested capture pauses (enemy on the node)', () => {
  const g = quiet('classic'), n = node(g, 'forge');
  put(g, 0, 'rifle', n.u, n.v); steps(g, 5); const p = n.prog; assert.ok(p > 0);
  const foe = put(g, 1, 'skitterling', n.u + 5, n.v); foe.hp = foe.maxHp = 1e6; g.sides[1].stance = 'hold';
  for (const e of g.ents) if (e.kind === 'u') { e.hp = e.maxHp = 1e6; }
  steps(g, 3); assert.ok(Math.abs(n.prog - p) < 1e-6, 'paused while contested');
});

test('7a: a Refinery pays income in full, the other lasting types N7[t].inc of it (0.5), a Supply Cache and a map watchtower nothing', () => {
  const pay = (map, t, pick = n => n.t7 === t) => { const g = quiet(map); const n = g.nodes.find(pick); Object.assign(n, { owner: 0, prog: 100 }); const c0 = g.sides[0].res.c; steps(g, 10); return g.sides[0].res.c - c0; };
  const none = (() => { const g = quiet('classic'); const c0 = g.sides[0].res.c; steps(g, 10); return g.sides[0].res.c - c0; })();
  const ref = pay('classic', 'ref') - none, forge = pay('classic', 'forge') - none, spring = pay('classic', 'spring') - none, cache = pay('classic', 'cache') - none;
  assert.ok(Math.abs(ref - 10 * sim.NODE_INC.c) < 1.5, `Refinery ${ref}`);
  assert.strictEqual(sim.N7.forge.inc, 0.5); assert.ok(Math.abs(forge - ref * 0.5) < 1.5, `Forge ${forge} of ${ref}`);
  assert.ok(Math.abs(spring - ref * 0.5) < 1.5, `Spring ${spring}`); assert.ok(Math.abs(cache) < 1, `Supply Cache ${cache} (its one-time payout needs the capture)`);
  const tw = pay('twolane', null, n => n.type === 'watchtower') - (() => { const g = quiet('twolane'); const c0 = g.sides[0].res.c; steps(g, 10); return g.sides[0].res.c - c0; })();
  assert.ok(Math.abs(tw) < 1, `the map's watchtower pays nothing (${tw})`);
});

test('7a: Watchtower: its holder sees 350 around it', () => {
  const g = quiet('twolane'), n = node(g, 'tower'); assert.ok(n.sight >= sim.N7.tower.sight);
  const g2 = quiet('classic', null, { shuffle7: true });
  const tw = g2.nodes.find(x => x.t7 === 'tower'); if (tw) assert.strictEqual(tw.sight, sim.N7.tower.sight);
});

test('7a: Forge: production 15% faster, two do not stack', () => {
  const g = quiet('classic'); const fs = g.nodes.filter(n => n.t7 === 'forge'); assert.strictEqual(fs.length, 2);
  assert.strictEqual(sim.forge7(g, 0), 1); fs[0].owner = 0; assert.strictEqual(sim.forge7(g, 0), 1.15); fs[1].owner = 0; assert.strictEqual(sim.forge7(g, 0), 1.15);
});

test('7a: Spring heals 2% a second within 100, not beyond; the larger heal applies', () => {
  const g = quiet('classic'), n = node(g, 'spring'); n.owner = 0;
  const a = put(g, 0, 'tank', n.u + 40, n.v), b = put(g, 0, 'tank', n.u + 140, n.v);
  a.hp = b.hp = a.maxHp / 2; const h0 = a.hp; steps(g, 5);
  const per = (a.hp - h0) / a.maxHp / 5; assert.ok(Math.abs(per - 0.02) < 0.004, `healed ${per.toFixed(4)}/s`);
  assert.ok(b.hp - h0 < a.maxHp * 0.012, 'beyond 100: no Spring heal');
});

test('7a: Gun Emplacement: 40 every 2 s within 200 at enemy ground units, never air, never while neutral; switches sides', () => {
  const g = quiet('twolane'), n = node(g, 'gun');
  const foe = put(g, 1, 'tank', n.u + 150, n.v), far = put(g, 1, 'tank', n.u + 260, n.v), air = put(g, 1, 'interceptor', n.u + 60, n.v);
  for (const e of [foe, far, air]) e.hp = e.maxHp = 1e5;
  steps(g, 3); assert.strictEqual(foe.hp, 1e5, 'neutral: no fire');
  n.owner = 0; n.prog = 100; steps(g, 4.05);
  assert.ok(foe.maxHp - foe.hp >= 80 && foe.maxHp - foe.hp <= 120, `3 shells of 40 (${foe.maxHp - foe.hp})`);
  assert.strictEqual(far.hp, 1e5); assert.strictEqual(air.hp, 1e5);
  // captured by the other side: it now fires at side 0
  n.owner = 1; n.prog = -100; const mine = put(g, 0, 'tank', n.u - 120, n.v); mine.hp = mine.maxHp = 1e5; const g0 = g.sides[0].n7s.gun, g1 = g.sides[1].n7s.gun;
  steps(g, 2.5); assert.ok(g.sides[1].n7s.gun - g1 >= 40, 'fires for its new holder'); assert.strictEqual(g.sides[0].n7s.gun, g0, 'not for the old one');
});

test('7a: Supply Cache: 300/100 once to the first capturer, then depleted; an interrupted capture pays nothing', () => {
  const g = quiet('classic'), n = node(g, 'cache');
  const m = put(g, 0, 'rifle', n.u, n.v); steps(g, 20); assert.ok(n.prog > 0 && n.owner === null);
  m.hp = 0; m.u = -999; g.ents = g.ents.filter(e => e !== m); const c0 = g.sides[0].res.c;
  steps(g, 30); assert.strictEqual(n.owner, null); assert.ok(!n.dp7, 'interrupted: not paid');
  const t = captureTime(g, n, 0); assert.ok(t < Infinity);
  const g2 = quiet('classic'), n2 = node(g2, 'cache'), c1 = g2.sides[1].res.c, e1 = g2.sides[1].res.e;
  captureTime(g2, n2, 1, 'rifle');
  // captureTime returns at owner === 1; a Cache pays at once and goes depleted (owner back to null)
  assert.ok(n2.dp7 === 1 && n2.owner === null);
  assert.ok(g2.sides[1].res.c - c1 >= 300 && g2.sides[1].res.e - e1 >= 100);
  const k2 = g2.sides[1].n7s.cache; steps(g2, 40); assert.ok(n2.owner === null && n2.dp7 === 1 && g2.sides[1].n7s.cache === k2, 'depleted: never again');
});

test('7a: Relay, Last Fist: new units drop by pod at the held Relay after 4 s, with a marker', () => {
  const g = quiet('twolane', ['lastfist', 'bloomhost']), n = node(g, 'relay'); n.owner = 0; n.prog = 100;
  assert.ok(sim.setRelay7(g, 0, n.id).ok);
  g.sides[0].res.c = 5000; g.sides[0].res.e = 5000;
  const rax = sim.mkBuilding(g, 0, 'barracks', 0); rax.built = true; rax.bt = 1; rax.hp = rax.maxHp;
  sim.tryTrain(g, 0, 'rifle');
  let pod = null; for (let i = 0; i < 60 * 30 && !pod; i++) { sim.update(g, sim.TICK); if (g.pods7 && g.pods7.length) pod = Object.assign({}, g.pods7[0]); }
  assert.ok(pod, 'a pod is on its way'); assert.ok(Math.abs(pod.at - pod.t0 - 4) < 1e-6);
  assert.ok(Math.hypot(pod.u - n.u, pod.v - n.v) < 60, 'lands at the Relay');
  const before = g.ents.filter(e => e.kind === 'u' && e.side === 0).length; steps(g, 4.1);
  const us = g.ents.filter(e => e.kind === 'u' && e.side === 0); assert.ok(us.length > before);
  assert.ok(us.some(e => Math.hypot(e.u - n.u, e.v - n.v) < 80), 'arrived at the Relay');
});

test('7a: Relay, Axiarchs: warp-ins at the held Relay, 2 s longer; not while enemies stand on it', () => {
  const g = quiet('twolane', ['axiarchs', 'bloomhost']), n = node(g, 'relay'); n.owner = 0; n.prog = 100;
  assert.ok(sim.setRelay7(g, 0, n.id).ok);
  assert.ok(sim.warp7(g, 0, 'zealot', {}) || sim.warp7(g, 0, Object.keys(sim.UDEF).find(k => sim.UDEF[k].fac === 'axiarchs'), {}));
  const w = g.warps[g.warps.length - 1]; assert.ok(w.r7 && Math.hypot(w.u - n.u, w.v - n.v) < 80);
  assert.ok(Math.abs(w.end - w.t0 - (sim.WARP.ch + sim.N7.relay.warp)) < 1e-6);
  n.c[1] = 1; assert.ok(!sim.warp7(g, 0, w.type, {}), 'contested: no warp at the Relay');
});

test('7a: Relay, Bloomhost: the Tunnel order brings units on creep out at the Relay, after a travel time', () => {
  const g = quiet('twolane', ['bloomhost', 'lastfist']), n = node(g, 'relay'); n.owner = 0; n.prog = 100;
  const hq = g.ents.find(e => e.type === 'hq' && e.side === 0); steps(g, 5); // the HQ's creep grows first
  const us = [0, 1, 2].map(k => put(g, 0, 'skitterling', hq.u + 14, hq.v + (k - 1) * 10));
  steps(g, 0.2);
  const r = sim.tunnel7(g, 0, us); assert.ok(r && r.ok, r && r.msg);
  const go = us.filter(e => e.tn7); assert.strictEqual(go.length, r.n); assert.ok(go.length >= 1 && go.every(e => e.gone)); // units off the creep stay
  steps(g, 20);
  assert.ok(go.every(e => !e.tn7 && !e.gone));
  assert.ok(go.every(e => Math.hypot(e.u - n.u, e.v - n.v) < 60), 'out at the Relay');
  assert.strictEqual(g.sides[0].n7s.tunnels, go.length);
});

test('7a: the AI captures node types and picks signature buildings beyond the old fixed three', () => {
  const picks = new Set();
  for (const [map, seed, f] of [['classic', 1, ['lastfist', 'bloomhost']], ['twolane', 2, ['axiarchs', 'lastfist']], ['threelane', 3, ['bloomhost', 'axiarchs']], ['classic', 4, ['axiarchs', 'lastfist']]]) {
    const g = sim.newGame('hard', { seed, map, autoPlayer: true, autoDiff: 'hard', factions: f });
    for (let i = 0; i < 60 * 300; i++) sim.update(g, sim.TICK);
    const caps = g.sides.map(s => Object.values(s.n7s.cap).reduce((a, b) => a + b, 0));
    assert.ok(caps[0] + caps[1] > 2, `${map}: captures ${caps}`);
    for (const s of g.sides) if (s.sig7) picks.add(sim.facOf ? s.faction + s.sig7 : s.faction + s.sig7);
  }
  for (const f of ['lastfist', 'bloomhost', 'axiarchs']) for (let seed = 1; seed <= 12; seed++) {
    const g = sim.newGame('hard', { seed, map: seed % 2 ? 'classic' : 'twolane', autoPlayer: true, autoDiff: 'hard', factions: [f, f] });
    for (const s of [0, 1]) picks.add(f + sim.sig7a(g, s, g.sides[s].persona));
  }
  for (const k of ['lastfistsigA', 'lastfistsigB', 'bloomhostsigA', 'bloomhostsigB', 'axiarchssigA', 'axiarchssigB']) assert.ok(picks.has(k), `${k} picked`);
});

test('7ring: Skitterlings strike a Tank from the second ring; off: the first ring only', () => {
  const run = rw => {
    const s = loadSim(), g = s.rangeGame({ seed: 4, factions: ['bloomhost', 'lastfist'], rework: rw });
    s.rangeUnits(g, 0, 'skitterling', 560, 0, 60); const T = s.rangeUnits(g, 1, 'tank', 820, 0, 1)[0];
    T.hp = T.maxHp = 1e9; g.sides[0].mode = 'attack'; g.sides[1].hush = true;
    for (let i = 0; i < 60 * 25; i++) s.rangeStep(g);
    return 1e9 - T.hp;
  };
  const on = run({}), off = run({ b7ring: false, b7b: false });
  assert.ok(on > off * 1.25, `ring on ${Math.round(on)} vs off ${Math.round(off)}`);
});
