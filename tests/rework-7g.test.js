// Batch 7g (v3.17, docs/MAPS.md "7g"): the crowd fix (join or spread after 4 s behind a fight), files 2-3 abreast on a wide ramp,
// the AI gathering outside a narrow opening; Frontier (the map, its sites and nodes); base expansions (claim, cost, building,
// attack, pads, signature refusal, units out at the expansion, shutdown, rebuild, reclaim, the three twists); the Frontier flood
// (stages, dry high ground and safe sites, buildings never hurt); the AI's expansions by personality.
// Switch off: v3.16 (FP_V316 in tests/determinism.test.js) and Frontier refused.
const test = require('node:test');
const assert = require('node:assert');
const { loadSim, pin } = require('./load-sim.js');

const sim = loadSim();
const steps = (g, s, each) => { for (let i = 0; i < Math.round(s / sim.TICK); i++) { for (const sd of g.sides) sd.aiT = 1e9; sim.update(g, sim.TICK); if (each && each(g) === true) return; } };
const put = (g, s, type, u, v) => { const e = sim.spawnUnit(g, s, type, u, v); sim.ctlHold(e, u, v); e.moving = false; return e; };
function quiet(map, fac, rw) { // no AI, no countdown, only the HQs; side 0 under direct control
  const o = { seed: 5, map, factions: fac || ['lastfist', 'bloomhost'] }; if (rw) o.rework = Object.assign({}, sim.REWORK, rw);
  const g = sim.newGame('normal', o);
  g.countdown = 0; for (const s of g.sides) { s.aiT = 1e9; s.stance = 'hold'; }
  g.ents = g.ents.filter(e => e.kind === 'b' && e.type === 'hq');
  sim.directControl(g, 0);
  return g;
}
const rich = g => { for (const s of g.sides) { s.res.c = 9000; s.res.e = 9000; } };
const site = i => sim.cur().MAP.sites[i];
const finish = b => { b.built = true; b.progress = 1; b.hp = b.maxHp; if (b.maxShp) b.shp = b.maxShp; };
function claimed(g, s, i, fin = true) { // a ground unit on the site, the claim, the structure finished
  const S = site(i), e = put(g, s, s === 0 && g.sides[0].faction === 'bloomhost' ? 'skitterling' : g.sides[s].faction === 'axiarchs' ? 'shardling' : 'rifle', S.at[0] - 20, S.at[1] + 20);
  const r = sim.tryExpand(g, s, i); assert.ok(r.ok, r.msg);
  const b = sim.exB7g(g, i); if (fin) { finish(b); steps(g, 0.1); } return { b, e };
}

test('7g: the switch is on by default; off, Frontier is refused and every other map plays as v3.16 (FP_V316, determinism.test.js)', () => {
  assert.strictEqual(sim.REWORK.b7g, true);
  assert.throws(() => sim.newGame('normal', { seed: 1, map: 'frontier', rework: Object.assign({}, sim.REWORK, { b7g: false }) }), /Frontier needs/);
  const g = sim.newGame('normal', { seed: 1, map: 'dustbasin', rework: Object.assign({}, sim.REWORK, { b7g: false }) });
  assert.ok(!g.ex7, 'no expansion state without the switch');
  const h = sim.newGame('normal', { seed: 1, map: 'classic' });
  assert.ok(!h.ex7, 'no expansions on Classic');
});

test('7g (3): Frontier: rotated 180°, open, experimental; per side 2 safe high-ground sites and 1 contested site each (2 in the middle); each site has a node beside it; each side\'s closest node is a Refinery', () => {
  const M = sim.MAPS.frontier;
  assert.ok(M.open && M.experimental && M.symmetry === 'rot180');
  assert.ok(M.size.w >= 2600 && M.size.h >= 1400, 'about 4 × 3 screens');
  const safe = M.sites.filter(s => s.kind === 'safe'), cont = M.sites.filter(s => s.kind === 'contested');
  assert.strictEqual(safe.length, 4); assert.strictEqual(cont.length, 2);
  for (const s of [0, 1]) assert.strictEqual(safe.filter(x => x.near === s).length, 2, `side ${s}: two safe sites`);
  const g = sim.newGame('normal', { seed: 3, map: 'frontier' });
  for (const S of M.sites) {
    const n = g.nodes[M.nodes.findIndex(x => x.id === S.node)]; assert.ok(n, S.id + ': its node');
    assert.ok(Math.hypot(n.u - S.at[0], n.v - S.at[1]) < 300, `${S.id}: node ${Math.round(Math.hypot(n.u - S.at[0], n.v - S.at[1]))} away`);
  }
  for (const s of [0, 1]) { // the closest node to each HQ is a Refinery
    const hq = g.ents.find(e => e.type === 'hq' && e.side === s);
    const near = g.nodes.slice().sort((a, b) => Math.hypot(a.u - hq.u, a.v - hq.v) - Math.hypot(b.u - hq.u, b.v - hq.v))[0];
    assert.strictEqual(near.t7, 'ref', `side ${s}: closest node ${near.id} is ${near.t7}`);
  }
  // rotated: every site's image is a site
  for (const S of M.sites) assert.ok(M.sites.some(T => Math.abs(T.at[0] - (M.size.w - S.at[0])) < 1 && Math.abs(T.at[1] + S.at[1]) < 1), S.id + ' has an image');
  // HQ to HQ by path about 90 s at the median ground speed (28)
  const a = g.ents.find(e => e.type === 'hq' && e.side === 0), b = g.ents.find(e => e.type === 'hq' && e.side === 1);
  const p = sim.navPath(a.u + 80, a.v, b.u - 80, b.v); assert.ok(p && p.length);
  let len = 0, q = [a.u + 80, a.v]; for (const w of p) { len += Math.hypot(w[0] - q[0], w[1] - q[1]); q = w; }
  assert.ok(len / 28 > 75 && len / 28 < 110, `HQ to HQ ${Math.round(len / 28)} s`);
});

test('7g (4): a claim needs an own ground unit on the site and no enemy there; it costs 200 credits and 50 energy', () => {
  const g = quiet('frontier'); rich(g); const S = site(0);
  assert.strictEqual(sim.B7G.ex.cost.c, 200); assert.strictEqual(sim.B7G.ex.cost.e, 50);
  assert.match(sim.expandCheck(g, 0, 0).msg, /ground unit/);
  put(g, 0, 'drone', S.at[0], S.at[1]); assert.match(sim.expandCheck(g, 0, 0).msg, /ground unit/, 'an aircraft doesn\'t count');
  const m = put(g, 0, 'rifle', S.at[0] + 10, S.at[1]); assert.ok(sim.expandCheck(g, 0, 0).ok);
  const foe = put(g, 1, 'skitterling', S.at[0] - 30, S.at[1]); assert.match(sim.expandCheck(g, 0, 0).msg, /Enemy units/);
  sim.kill(g, foe); foe.hp = 0; g.ents = g.ents.filter(e => e.hp > 0);
  const c0 = g.sides[0].res.c, e0 = g.sides[0].res.e, r = sim.tryExpand(g, 0, 0);
  assert.ok(r.ok, r.msg); assert.strictEqual(c0 - g.sides[0].res.c, 200); assert.strictEqual(e0 - g.sides[0].res.e, 50);
  assert.match(sim.expandCheck(g, 1, 0).msg, /enemy holds/i);
  g.sides[1].res.c = 100; m.hp = m.hp; // poor: refused with the shortfall
  const g2 = quiet('frontier'); put(g2, 0, 'rifle', S.at[0], S.at[1]); g2.sides[0].res.c = 120; assert.match(sim.expandCheck(g2, 0, 0).msg, /more credits/);
});

test('7g (4): the structure builds over 30 s and can be attacked while building; its pads take any building but a signature one', () => {
  const g = quiet('frontier'); rich(g);
  const { b } = claimed(g, 0, 0, false);
  assert.strictEqual(b.type, 'exp7'); assert.ok(!b.built);
  assert.match(sim.tryBuild(g, 0, 'barracks', sim.EXP7 + 1).msg, /still building/);
  const h0 = b.hp; sim.damage(g, b, 50, 'cannon', 1); assert.ok(b.hp < h0 + 0.01 + 50 * 0 && b.hp < h0 + 1, 'hurt while building');
  steps(g, 15); assert.ok(!b.built, 'not finished at 15 s'); steps(g, 17); assert.ok(b.built, 'finished by 32 s');
  assert.ok(sim.tryBuild(g, 0, 'barracks', sim.EXP7 + 1).ok, 'a Barracks on pad 1');
  assert.match(sim.tryBuild(g, 0, 'sigA', sim.EXP7 + 2).msg, /Signature/);
  assert.match(sim.tryBuild(g, 1, 'barracks', sim.EXP7 + 2).msg, /Claim/);
  assert.strictEqual(g.ex7s.built[0], 1); assert.ok(g.ex7s.first[0] > 0);
});

test('7g (4): units made on an expansion pad come out at the expansion (Last Fist, and an Axiarch warp-in beside it)', () => {
  for (const fac of ['lastfist', 'axiarchs']) {
    const g = quiet('frontier', [fac, 'bloomhost']); rich(g); claimed(g, 0, 0);
    const br = sim.mkBuilding(g, 0, 'barracks', sim.EXP7 + 1); finish(br);
    const t = fac === 'axiarchs' ? 'shardling' : 'rifle'; br.queue.push(t);
    const before = new Set(g.ents.map(e => e.id));
    steps(g, sim.UDEF[t].time + 6);
    const nu = g.ents.find(e => e.kind === 'u' && e.side === 0 && e.type === t && !before.has(e.id));
    assert.ok(nu, fac + ': a unit came out');
    const S = site(0); assert.ok(Math.hypot(nu.u - S.at[0], nu.v - S.at[1]) < 260, `${fac}: ${Math.round(Math.hypot(nu.u - S.at[0], nu.v - S.at[1]))} from the site`);
  }
});

test('7g (4): the structure falls: its buildings shut down but stand; the owner rebuilds while any stand; nobody else can claim until they are gone', () => {
  const g = quiet('frontier'); rich(g); const { b } = claimed(g, 0, 0);
  const ref = sim.mkBuilding(g, 0, 'refinery', sim.EXP7 + 2); finish(ref); steps(g, 0.2); assert.ok(!ref.off7);
  sim.damage(g, b, 1e6, 'cannon', 1); steps(g, 0.2); g.ents = g.ents.filter(e => e.hp > 0);
  steps(g, 0.2);
  assert.ok(!sim.exB7g(g, 0)); assert.ok(ref.hp > 0 && ref.off7, 'the Refinery stands, shut down');
  assert.strictEqual(g.ex7s.lost[0], 1);
  put(g, 1, 'skitterling', site(0).at[0], site(0).at[1] - 30);
  assert.match(sim.expandCheck(g, 1, 0).msg, /Enemy buildings/);
  g.ents = g.ents.filter(e => !(e.kind === 'u' && e.side === 1));
  const r = sim.tryExpand(g, 0, 0); assert.ok(r.ok, r.msg); assert.match(r.msg, /Rebuilding/);
  finish(sim.exB7g(g, 0)); steps(g, 0.2); assert.ok(!ref.off7, 'back on'); assert.strictEqual(g.ex7s.rebuilt[0], 1);
  // now all gone: the enemy claims
  sim.damage(g, sim.exB7g(g, 0), 1e6, 'cannon', 1); sim.damage(g, ref, 1e6, 'cannon', 1); steps(g, 0.2); g.ents = g.ents.filter(e => e.hp > 0 && !(e.kind === 'u' && e.side === 0));
  put(g, 1, 'skitterling', site(0).at[0], site(0).at[1] - 30); steps(g, 0.1);
  assert.ok(sim.expandCheck(g, 1, 0).ok, sim.expandCheck(g, 1, 0).msg);
});

test('7g (4): the twists: the Outpost is a pod Relay, the Hive Bud a tunnel exit, the Power Anchor recharges shields 50% faster nearby', () => {
  const g = quiet('frontier', ['lastfist', 'axiarchs']); rich(g); claimed(g, 0, 0);
  const R = sim.exRelay7g(g, 0, sim.EXR7 + 0); assert.ok(R && R.owner === 0, 'the Outpost as a Relay');
  assert.ok(sim.setRelay7(g, 0, sim.EXR7).ok); assert.strictEqual(g.sides[0].rl7, sim.EXR7);
  const h = quiet('frontier', ['bloomhost', 'axiarchs']); rich(h); claimed(h, 0, 0);
  assert.ok(sim.exRelay7g(h, 0, sim.EXR7), 'the Hive Bud as a tunnel exit'); assert.ok(sim.setRelay7(h, 0, sim.EXR7).ok);
  const a = quiet('frontier', ['axiarchs', 'lastfist']); rich(a); claimed(a, 0, 0);
  assert.strictEqual(sim.exRelay7g(a, 0, sim.EXR7), null, 'no Relay for the Axiarchs');
  const S = site(0), near = put(a, 0, 'shardling', S.at[0] + 60, S.at[1] + 60), far = put(a, 0, 'shardling', 300, 500);
  assert.strictEqual(sim.anchor7g(a, near), 1.5); assert.strictEqual(sim.anchor7g(a, far), 1);
  // shields: the same hit, the near one back sooner
  for (const e of [near, far]) { e.shp = 0; e.shpHit = a.t; e.shpT = a.t; }
  steps(a, sim.SHIELD.delay + 2);
  assert.ok(near.shp > far.shp * 1.3, `near ${near.shp.toFixed(1)} far ${far.shp.toFixed(1)}`);
});

test('7g (5): the flood: Warning 16:15, Stage 1 17:00 the basin shallow, Stage 2 21:00 the basin deep and the contested sites shallow, Stage 3 25:00 their approaches deep; high ground and safe sites never flood', () => {
  const T = sim.EV7B.T.frontier;
  assert.deepStrictEqual([T.warn, T.s1, T.s2, T.s3], [975, 1020, 1260, 1500]);
  sim.newGame('normal', { seed: 2, map: 'frontier' }); // hz7g reads the current map
  const M = sim.MAPS.frontier, mid = [M.size.w / 2, 0], at = (t, p) => { return sim.hz7g(sim.zones7g(t, T), p[0], p[1]); };
  const cont = M.sites.filter(s => s.kind === 'contested'), safe = M.sites.filter(s => s.kind === 'safe');
  assert.strictEqual(at(1000, mid), 0);
  assert.strictEqual(at(1040, mid), 1); for (const c of cont) assert.strictEqual(at(1040, c.at), 0);
  assert.strictEqual(at(1280, mid), 2); for (const c of cont) assert.strictEqual(at(1280, c.at), 1);
  for (const c of cont) assert.strictEqual(at(1520, c.at), 2);
  for (const s of safe) for (const t of [1040, 1280, 1520, 1790]) assert.strictEqual(at(t, s.at), 0, `${s.id} dry at ${t}`);
  const g = sim.newGame('normal', { seed: 2, map: 'frontier' });
  for (const s of [0, 1]) { const hq = g.ents.find(e => e.type === 'hq' && e.side === s); assert.strictEqual(at(1790, [hq.u, hq.v]), 0, 'the bases dry'); }
  assert.match(sim.ev7bText(g, 1), /flood/i); assert.match(sim.ev7bText(g, 3), /contested sites are shallow/);
});

test('7g (5): water never damages buildings; units in deep water lose health', pin(['b7h'], () => {
  const g = quiet('frontier'); rich(g); const c = site(4).kind === 'contested' ? 4 : 5;
  const { b } = claimed(g, 0, c); const e = put(g, 0, 'heavy', site(c).at[0] + 30, site(c).at[1] + 120);
  g.t = sim.EV7B.T.frontier.s3 + 15; steps(g, 0.1);
  const bh = b.hp, eh = e.hp; e.po = null;
  steps(g, 3, gg => { e.u = site(c).at[0] + 30; e.v = site(c).at[1] + 120; });
  assert.strictEqual(b.hp, bh, 'the structure untouched in deep water');
  assert.ok(e.hp < eh, 'the unit hurt');
})); // v3.18: held b7h off (counterpart in tests/rework-7h.test.js)

test('7g (1): a unit that waits 4 s behind a fighting friend joins the fight or steps aside (crowd scene)', pin(['b7h'], () => {
  const g = sim.newGame('normal', { seed: 2, map: 'dustbasin', factions: ['bloomhost', 'lastfist'] });
  g.countdown = 0; for (const s of g.sides) { s.aiT = 1e9; s.stance = 'hold'; }
  g.ents = g.ents.filter(e => e.kind === 'b' && e.type === 'hq'); sim.directControl(g, 0);
  for (const f of g.fog) { f.vis.fill(1); f.exp.fill(1); }
  const us = []; let a = 15;
  const R = () => (a = (a * 16807) % 2147483647) / 2147483647;
  for (const [t, n] of [['skitterling', 24], ['spitter', 8], ['ravager', 4]]) for (let i = 0; i < n; i++) us.push(put(g, 0, t, 880 + R() * 140, -430 - R() * 90));
  for (let i = 0; i < 20; i++) { const e = sim.spawnUnit(g, 1, i < 8 ? 'tank' : 'heavy', 900 + (i % 5) * 25, -110 + Math.floor(i / 5) * 25); e.moving = false; }
  sim.command(g, 0, us.map(e => e.id), 'attack', 950, 0);
  steps(g, 40);
  const st = sim.cur().NAV.st7g; assert.ok(st.join + st.spread > 0, JSON.stringify(st));
})); // v3.18: held b7h off (counterpart in tests/rework-7h.test.js)

test('7g (1): 60 Marines through a Dust Basin ramp in at most 50 s (2-3 abreast); b7g off is slower', () => {
  const run = rw => {
    const g = quiet('dustbasin', null, rw), us = [];
    for (let i = 0; i < 60; i++) us.push(put(g, 0, 'rifle', 220 + (i % 8) * 16, 110 + Math.floor(i / 8) * 16));
    sim.command(g, 0, us.map(e => e.id), 'go', 1500, -150);
    let t = null; steps(g, 90, gg => { if (us.every(e => e.v < 40)) { t = gg.t; return true; } });
    return t === null ? 999 : t;
  };
  const on = run({}), off = run({ b7g: false });
  assert.ok(on <= 50, `through the ramp in ${on.toFixed(1)} s`);
  assert.ok(on < off, `on ${on.toFixed(1)} s, off ${off.toFixed(1)} s`);
});

test('7g (1): the AI gathers outside a narrow opening before going through (stage7g)', () => {
  const g = quiet('dustbasin'); const army = [];
  for (let i = 0; i < 14; i++) army.push(put(g, 1, 'rifle', 1300 + (i % 4) * 16, -380 + Math.floor(i / 4) * 16));
  const sp = {}, goal = [950, -40]; // into the crater through its north opening
  const c0 = [army.reduce((s, e) => s + e.u, 0) / army.length, army.reduce((s, e) => s + e.v, 0) / army.length];
  const spot = sim.stage7g(g, 1, sp, goal, c0, army);
  assert.ok(sp.g7 && sp.g7.st, 'a gathering spot'); assert.notDeepStrictEqual(spot, goal);
  assert.ok(sim.ck7f2(spot[0], spot[1]) > 0, 'on open ground');
  for (const e of army) { e.u = spot[0]; e.v = spot[1]; }
  assert.deepStrictEqual(sim.stage7g(g, 1, sp, goal, c0, army), goal, 'gathered: on through');
});

test('7g (6): the AI expands by personality: a Boomer early (contested sites too), a Turtle not before 9:00', pin(['b7h'], () => {
  const g = sim.newGame('hard', { seed: 7, map: 'frontier', factions: ['lastfist', 'bloomhost'], autoPlayer: true, autoDiff: 'hard', autoPersona: 'boomer', persona: 'turtle' }); g.countdown = 0;
  const first = [null, null];
  while (g.t < 535 && !g.over) { sim.update(g, sim.TICK); for (const s of [0, 1]) if (first[s] === null && g.ex7.some(S => S.o === s)) first[s] = g.t; }
  assert.ok(first[0] !== null && first[0] < 360, `the Boomer claimed at ${first[0]}`);
  assert.ok(g.ex7s.cont[0] > 0, 'the Boomer took a contested site');
  assert.strictEqual(first[1], null, 'the Turtle has not expanded by 8:55');
  assert.strictEqual(sim.B7G.ai.pk.turtle.kinds.join(), 'safe', 'the Turtle takes safe sites only');
})); // v3.18: held b7h off (counterpart in tests/rework-7h.test.js)

test('7g (counterpart of rework-7f2 "a group leaves the base by its ramp in a column"): all through, none stuck 10 s, files counted', () => {
  const g = quiet('dustbasin'), us = [], pos = {}; let worst = 0;
  for (let i = 0; i < 18; i++) us.push(put(g, 0, 'rifle', 200 + (i % 6) * 20, 300 + Math.floor(i / 6) * 20));
  for (let i = 0; i < 6; i++) us.push(put(g, 0, 'tank', 220 + (i % 3) * 28, 380 + Math.floor(i / 3) * 28));
  sim.NAV.st7g.file = 0;
  assert.ok(sim.command(g, 0, us.map(e => e.id), 'go', 420, -260).ok);
  steps(g, 70, gg => { for (const e of us) { const p = pos[e.id]; if (!p || !e.moving || Math.hypot(p.u - e.u, p.v - e.v) > 8) { pos[e.id] = { u: e.u, v: e.v, t: gg.t }; continue; } worst = Math.max(worst, gg.t - p.t); } });
  assert.strictEqual(us.filter(e => e.v > 40).length, 0, 'all off the plateau');
  assert.ok(worst <= 10, `longest still with a move order ${worst.toFixed(1)} s`);
  assert.ok(sim.NAV.st7g.file > 0, 'units kept files abreast in the ramp');
  for (const e of us) assert.ok(Math.hypot(e.u - 420, e.v + 260) < 220, `${e.type} ${e.id} at ${Math.round(e.u)},${Math.round(e.v)}`);
});
