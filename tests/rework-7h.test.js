// Batch 7h (v3.18, docs/MAPS.md "7h"): the mirror check (each open map's walkable grid turned 180° is itself; paths and spacing
// mirror too), the Frontier draw fix (Frontier v2's back ramps, the AI's siege), Ferals (neutral guardians: where, how many, hold,
// leash, heal, never back, hazards, air, the bounty, guarded nodes and sites, the AI by personality).
// Switch off: v3.17 (FP_V317 in tests/determinism.test.js), Frontier v1 and no Ferals.
const test = require('node:test');
const assert = require('node:assert');
const { loadSim } = require('./load-sim.js');

const sim = loadSim();
const steps = (g, s, each) => { for (let i = 0; i < Math.round(s / sim.TICK); i++) { for (const sd of g.sides) sd.aiT = 1e9; sim.update(g, sim.TICK); if (each && each(g) === true) return; } };
const put = (g, s, type, u, v) => { const e = sim.spawnUnit(g, s, type, u, v); sim.ctlHold(e, u, v); e.moving = false; return e; };
function quiet(map, rw, fac) { // no AI, no countdown, only the HQs; side 0 under direct control
  const o = { seed: 5, map, factions: fac || ['lastfist', 'bloomhost'] }; if (rw) o.rework = Object.assign({}, sim.REWORK, rw);
  const g = sim.newGame('normal', o);
  g.countdown = 0; for (const s of g.sides) { s.aiT = 1e9; s.stance = 'hold'; }
  g.ents = g.ents.filter(e => e.kind === 'b' && e.type === 'hq');
  sim.directControl(g, 0);
  return g;
}
const ferals = (g, i) => g.guards.filter(x => x.f7h === i && x.hp > 0);
const pk = (g, i) => g.x7h.pk[i];
const look = (g, s) => { const f = g.fog[s], v = f.vis.slice(); f.vis.fill(1); sim.ferSee8a(g, s); f.vis.set(v); }; // v3.19 (b8a): the side sees the packs as they are now (it knows only what it has seen)

test('7h: Frontier is v2 (back ramps) with Ferals; the lane maps have none', () => {
  const on = sim.newGame('normal', { seed: 1, map: 'frontier' });
  assert.strictEqual(sim.cur().MAP.v, 2); assert.ok(sim.cur().MAP.backRamp); assert.ok(on.x7h);
  for (const m of ['classic', 'twolane', 'threelane', 'riftcanyon', 'isles', 'citadel']) { const g = sim.newGame('normal', { seed: 1, map: m }); assert.ok(!g.x7h, m); assert.ok(!g.guards.some(x => x.f7h !== undefined), m); }
});

test('7h (1): mirror check: each open map\'s walkable grid turned 180° is exactly itself (Dust Basin, Frontier)', () => {
  for (const m of ['dustbasin', 'frontier']) {
    const g = sim.newGame('normal', { seed: 1, map: m });
    const N = sim.cur().NAV, M = sim.cur().MAP, T = N.nx * N.ny;
    assert.strictEqual(M.symmetry, 'rot180');
    assert.strictEqual(N.nx * N.cell, M.size.w, m + ': the cells tile the map'); assert.strictEqual(N.ny * N.cell, M.size.h, m);
    let diff = 0, open = 0; for (let k = 0; k < T; k++) { if (!!N.b[k] !== !!N.b[T - 1 - k]) diff++; if (!N.b[k]) open++; }
    assert.strictEqual(diff, 0, `${m} v${M.v}: ${diff} cells differ from their image`);
    assert.ok(open > T * 0.4, m + ': mostly open');
    // the node spots and expansion sites too
    const W = M.size.w, img = p => [W - p[0], -p[1]], has = (list, p) => list.some(q => Math.abs(q[0] - p[0]) < 0.6 && Math.abs(q[1] - p[1]) < 0.6);
    const nodes = g.nodes.map(n => [n.u, n.v]); for (const p of nodes) assert.ok(has(nodes, img(p)), `${m}: node at ${p} has an image`);
    if (M.sites) { const S = M.sites.map(s => s.at); for (const p of S) assert.ok(has(S, img(p)), `${m}: site at ${p} has an image`); }
  }
});

test('7h (1): mirror fix: a path and its image\'s path are each other\'s image (both open maps)', () => {
  for (const m of ['dustbasin', 'frontier']) {
    let same = 0, n = 0;
    {
      const g = sim.newGame('normal', { seed: 1, map: m });
      steps(g, 0.05); const N = sim.cur().NAV, M = sim.cur().MAP, W = M.size.w, H = M.size.h;
      assert.strictEqual(N.h7, true);
      let r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
      const fresh = () => { sim.PC7F.m.clear(); sim.PC7F.n = 0; }; // each search on its own: no shared path, no budget
      for (let k = 0; k < 160; k++) {
        const a = [rnd() * W, (rnd() - 0.5) * H], b = [rnd() * W, (rnd() - 0.5) * H];
        if (sim.navShut(...a) || sim.navShut(...b)) continue;
        for (const fn of [sim.navPath, sim.navPath7f]) {
          fresh(); const p = fn(a[0], a[1], b[0], b[1]); fresh(); const q = fn(W - a[0], -a[1], W - b[0], -b[1]); if (!p || !q) continue;
          n++; const qr = q.map(([x, y]) => [W - x, -y]);
          if (p.length === qr.length && p.every((pt, i) => Math.abs(pt[0] - qr[i][0]) < 1e-6 && Math.abs(pt[1] - qr[i][1]) < 1e-6)) same++;
        }
      }
    }
    assert.ok(n > 200); assert.strictEqual(same, n, `${m}: every path mirrors`);
  }
});

test('7h (1): the crowd step-aside and the spot spread start from the unit\'s own side (east turned 180°)', () => {
  const g = quiet('dustbasin'); steps(g, 0.05);
  const W = sim.cur().MAP.size.w;
  // spot7f2 rings: the east side's spots are the west side's turned
  const P = sim.POS7F2.dustbasin, k = Object.keys(P).find(x => Array.isArray(P[x]) && typeof P[x][0] === 'number');
  const a = sim.pos7f2(0, k), b = sim.pos7f2(1, k);
  assert.ok(Math.abs(a[0] - (W - b[0])) < 1e-6 && Math.abs(a[1] + b[1]) < 1e-6, 'positions are images');
});

test('7h (2): Frontier v2: each base plateau has a back ramp about half the main ramp\'s width, mirrored; a path from the plateau to the far mesa uses it', () => {
  const g = sim.newGame('normal', { seed: 1, map: 'frontier' }); steps(g, 0.05);
  const M = sim.cur().MAP, W = M.size.w, [bw, be] = M.backRamp;
  assert.strictEqual(JSON.stringify(be), JSON.stringify([W - bw[0], -bw[1]]));
  const main = sim.ck7f2(470, 230), back = sim.ck7f2(bw[0], bw[1]);
  assert.ok(back >= 60 && back <= 100, 'back ramp ' + back); assert.ok(main >= 130, 'main ramp ' + main);
  assert.ok(back / main > 0.35 && back / main < 0.7, `about half: ${back} / ${main}`);
  assert.ok(!sim.navShut(bw[0], bw[1]) && !sim.navShut(be[0], be[1]), 'the ramps are open');
  for (const [s, from, to] of [[0, [640, 655], [880, 655]], [1, [W - 640, -655], [W - 880, -655]]]) {
    const p = sim.navPath(from[0], from[1], to[0], to[1]); assert.ok(p, 'a path');
    const len = p.reduce((a, q, i) => a + (i ? Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : Math.hypot(q[0] - from[0], q[1] - from[1])), 0);
    assert.ok(len < 330, `side ${s}: straight through the back ramp (${Math.round(len)})`);
  }
});

function siegeGame(seed = 3) { // side 0's AI with a big army at its gate, side 1 a few defenders; side 1's AI frozen
  const g = sim.newGame('hard', { seed, map: 'frontier', autoPlayer: true, autoDiff: 'hard', factions: ['lastfist', 'lastfist'], persona: 'economist', autoPersona: 'boomer' });
  g.countdown = 0; g.ents = g.ents.filter(e => e.kind === 'b' && e.type === 'hq'); g.guards.length = 0; delete g.x7h;
  for (const s of g.sides) { s.res.c = 0; s.res.e = 0; }
  g.t = 420;
  const gate = sim.pos7f2(0, 'gate');
  for (let k = 0; k < 24; k++) put(g, 0, 'tank', gate[0] + (k % 6) * 22 - 50, gate[1] + Math.floor(k / 6) * 22 - 30);
  const top = sim.pos7f2(1, 'top');
  for (let k = 0; k < 3; k++) put(g, 1, 'rifle', top[0] + k * 14, top[1]);
  return g;
}
test('7h (2): the siege: clearly ahead, the AI commits its whole army to the enemy HQ and keeps attacking', () => {
  const g = siegeGame(); let commit = null;
  for (let i = 0; i < 40 * 60 && !commit; i++) { g.sides[1].aiT = 1e9; sim.update(g, sim.TICK); if (g.sides[0].p7 && g.sides[0].p7.k7) commit = g.t; }
  assert.ok(commit, 'committed');
  const sd = g.sides[0]; assert.strictEqual(sd.stance, 'attack'); assert.ok(sd.k7s.n >= 1);
  const ehq = [sim.hqU(1), 0], tanks = () => g.ents.filter(e => e.side === 0 && e.type === 'tank' && e.hp > 0);
  const d0 = tanks().reduce((a, e) => a + Math.hypot(e.u - ehq[0], e.v - ehq[1]), 0) / tanks().length;
  for (let i = 0; i < 40 * 60; i++) { g.sides[1].aiT = 1e9; sim.update(g, sim.TICK); }
  const d1 = tanks().reduce((a, e) => a + Math.hypot(e.u - ehq[0], e.v - ehq[1]), 0) / Math.max(1, tanks().length);
  assert.ok(d1 < d0 - 400, `the army closes on the enemy HQ (${Math.round(d0)} → ${Math.round(d1)})`);
  assert.ok(g.sides[0].p7.k7, 'still committed after the field is won');
});
test('7h (2): the siege route: the back ramp when the enemy holds its main ramp; route b passes through the back ramp', () => {
  const g = siegeGame(); steps(g, 0.05);
  const sp = { a: null }, K = { r: null, at: 0 }, c0 = sim.pos7f2(0, 'gate');
  const ramp = sim.pos7f2(1, 'ramp'), fresh = [];
  for (let k = 0; k < 6; k++) fresh.push(put(g, 1, 'heavy', ramp[0] + k * 10, ramp[1]));
  sim.siegeRoute7h(g, 0, sp, K, fresh, c0);
  assert.strictEqual(K.r, 'b'); assert.strictEqual(g.sides[0].k7s.b, 1);
  const W = sim.route7f2(0, 'b'), br = sim.cur().MAP.backRamp[1];
  assert.ok(W.some(p => Math.hypot(p[0] - br[0], p[1] - br[1]) < 120), 'route b crosses the east back ramp');
  for (const p of W) assert.ok(!sim.navShut(p[0], p[1]), 'every waypoint open');
  const bi = sim.pos7f2(1, 'brI'), back = fresh.slice(); for (let k = 0; k < 12; k++) back.push(put(g, 1, 'heavy', bi[0] + k * 6, bi[1]));
  const K2 = { r: null, at: 0 }; sim.siegeRoute7h(g, 0, {}, K2, back, c0);
  assert.ok(K2.r === 'n' || K2.r === 's', 'the back ramp held more: the main road');
});

test('7h (3): Ferals: Frontier\'s two contested sites (2 Brutes + 1 Howler each) and its Cache (3 + 2); Dust Basin\'s Cache (3 + 2); none on safe sites', () => {
  const g = sim.newGame('normal', { seed: 1, map: 'frontier' }), M = sim.cur().MAP;
  assert.strictEqual(g.x7h.pk.length, 3);
  const kinds = i => ferals(g, i).map(x => x.type).sort().join(',');
  for (const i of [0, 1]) { const P = pk(g, i); assert.ok(P.site >= 0); assert.ok(M.sites[P.site].contested || M.sites[P.site].kind === 'contested' || M.sites[P.site].c, 'contested ' + JSON.stringify(M.sites[P.site])); assert.strictEqual(kinds(i), 'ferb7,ferb7,ferh7'); }
  assert.strictEqual(pk(g, 2).site, -1); assert.strictEqual(g.nodes[pk(g, 2).node].t7, 'cache'); assert.strictEqual(kinds(2), 'ferb7,ferb7,ferb7,ferh7,ferh7');
  for (const x of g.guards) { assert.strictEqual(x.side, sim.NEUTRAL); assert.ok(Math.hypot(x.u - pk(g, x.f7h).at[0], x.v - pk(g, x.f7h).at[1]) < 60); }
  const d = sim.newGame('normal', { seed: 1, map: 'dustbasin' });
  assert.strictEqual(d.x7h.pk.length, 1); assert.strictEqual(d.nodes[d.x7h.pk[0].node].t7, 'cache');
  assert.strictEqual(d.guards.filter(x => x.f7h === 0).length, 5);
});

test('7h (3): Ferals hold their spot, attack either side within reach, chase no further than the leash, walk back and heal', () => {
  const g = quiet('dustbasin'), P = pk(g, 0), [b] = ferals(g, 0).filter(x => x.type === 'ferb7');
  steps(g, 2); assert.ok(Math.hypot(b.u - b.h7[0], b.v - b.h7[1]) < 12, 'holds its spot');
  // side 1 near the pack: attacked
  const e = put(g, 1, 'skitterling', P.at[0] + 120, P.at[1]); e.hp = e.maxHp = 1e6;
  steps(g, 6); assert.ok(e.hp < 1e6, 'side 1 attacked'); e.hp = 0;
  // a Feral pulled past the leash walks back, ignoring units beside it, then heals
  for (let a = 0; a < 6.3; a += 0.1) { const u = b.h7[0] + Math.cos(a) * 270, v = b.h7[1] + Math.sin(a) * 270; if (!sim.navShut(u, v)) { b.u = u; b.v = v; break; } }
  b.hp = b.maxHp * 0.5; b.cd = 0;
  const bait = put(g, 0, 'rifle', b.u + 10, b.v); bait.hp = bait.maxHp = 1e6;
  steps(g, 0.5); assert.strictEqual(b.rt7, 1); assert.strictEqual(bait.hp, 1e6, 'no attack on the way back');
  steps(g, 45, () => !b.rt7 || undefined); assert.ok(Math.hypot(b.u - b.h7[0], b.v - b.h7[1]) <= 12, 'back home');
  bait.hp = 0; steps(g, 0.2);
  const h0 = b.hp; steps(g, 2); assert.ok(b.hp - h0 > b.maxHp * 0.09 && b.hp - h0 < b.maxHp * 0.11, `heals 5%/s (${Math.round(b.hp - h0)})`);
  // the chase: a target within the pack's reach is chased, never past the leash
  for (const x of ferals(g, 0)) { x.hp = x.maxHp; x.u = x.h7[0]; x.v = x.h7[1]; }
  const run = put(g, 0, 'rifle', P.at[0] + 180, P.at[1]); run.hp = run.maxHp = 1e6; let far = 0;
  steps(g, 12, () => { run.u += 0.8; for (const x of ferals(g, 0)) far = Math.max(far, Math.hypot(x.u - x.h7[0], x.v - x.h7[1])); });
  assert.ok(far <= sim.B7H.f.leash + 2, 'never past the leash ' + far);
});

test('7h (3): Ferals never come back, hazards never hurt them, Howlers hit aircraft and Brutes don\'t', () => {
  const g = quiet('frontier'), P = pk(g, 2);
  // aircraft over the Cache: the Howlers shoot it, the Brutes never take it
  const a = put(g, 0, 'interceptor', P.at[0] + 60, P.at[1]); a.hp = a.maxHp = 1e6;
  let brute = false; steps(g, 5, () => { for (const x of ferals(g, 2)) if (x.type === 'ferb7' && x.tgt === a.id) brute = true; });
  assert.ok(a.hp < 1e6, 'Howlers hit air'); assert.ok(!brute, 'Brutes never target air');
  a.hp = 0; steps(g, 0.2);
  // the flood at Stage 2 over the basin: Ferals untouched (units there are hurt)
  for (const x of g.guards) x.hp = x.maxHp;
  g.t = 21 * 60 + 30; const w = put(g, 1, 'skitterling', P.at[0] + 300, P.at[1] + 30); w.hp = w.maxHp = 1e6; const before = g.guards.map(x => x.hp);
  steps(g, 6);
  assert.deepStrictEqual(g.guards.map(x => x.hp), before, 'no hazard damage to Ferals');
  // kill them all: nothing comes back
  for (const x of g.guards) sim.kill(g, x, 0);
  g.guards = g.guards.filter(x => x.hp > 0);
  steps(g, 30); assert.strictEqual(g.guards.filter(x => x.f7h !== undefined && x.hp > 0).length, 0);
});

test('7h (3): the bounty goes to the side that killed the last Feral of a pack (100 credits, once)', () => {
  const g = quiet('frontier', null, ['axiarchs', 'bloomhost']), i = 0, fs = ferals(g, i);
  const c0 = g.sides.map(s => s.res.c);
  for (const x of fs.slice(0, -1)) sim.damage(g, x, 1e5, 'rifle', 0);
  steps(g, 0.05); assert.ok(g.sides.every((s, k) => s.res.c - c0[k] < 1), 'nothing for the first kills (income only)'); assert.ok(!pk(g, i).clr);
  sim.damage(g, fs[fs.length - 1], 1e5, 'acid', 1); steps(g, 0.05);
  assert.ok(Math.abs(g.sides[1].res.c - c0[1] - sim.B7H.f.bounty) < 1, 'the bounty'); assert.ok(g.sides[0].res.c - c0[0] < 1, 'nothing for side 0');
  assert.strictEqual(pk(g, i).clr.by, 1);
});

test('7h (3): a guarded node can\'t be captured and a guarded site can\'t be claimed; cleared, both can', () => {
  const g = quiet('frontier'); for (const s of g.sides) { s.res.c = 9000; s.res.e = 9000; }
  for (const x of g.guards) x.cd = 1e9; // harmless for the test
  const P = pk(g, 2), n = g.nodes[P.node], u = put(g, 0, 'tank', P.at[0], P.at[1] + 12); u.hp = u.maxHp = 1e6;
  steps(g, 8); assert.notStrictEqual(n.owner, 0); assert.ok(!(n.prog > 0) && !(n.c && n.c[0] > 0), 'no capture under guard');
  const S = pk(g, 0), M = sim.cur().MAP, su = put(g, 0, 'rifle', M.sites[S.site].at[0] - 20, M.sites[S.site].at[1] + 20); su.hp = su.maxHp = 1e6;
  const r = sim.tryExpand(g, 0, S.site); assert.ok(!r.ok); assert.match(r.msg, /Ferals/);
  for (const x of ferals(g, 2).concat(ferals(g, 0))) sim.damage(g, x, 1e5, 'rifle', 0);
  steps(g, 50, () => n.dp7 || undefined); assert.ok(n.dp7 && g.sides[0].n7s.cache >= 1, 'the Cache taken once cleared');
  const r2 = sim.tryExpand(g, 0, S.site); assert.ok(r2.ok, r2.msg);
});

test('7h (3): the AI and the packs: not before its personality\'s time, never a weak group, waits while the enemy is at a pack', () => {
  const g = quiet('frontier'); steps(g, 0.05);
  const P = pk(g, 2), side = g.sides[0], army = [];
  for (let k = 0; k < 20; k++) army.push(put(g, 0, 'tank', 600 + (k % 5) * 20, 300 + Math.floor(k / 5) * 20));
  const pow = sim.aiPower(army);
  g.t = 200;
  assert.strictEqual(sim.ai7h(g, 0, {}, army, [], pow, sim.dialsOf('turtle'), 0, 'hold', null), null, 'a Turtle waits until 12:00');
  const b = sim.ai7h(g, 0, {}, army, [], pow, sim.dialsOf('boomer'), 0, 'hold', null); assert.ok(b && b.m === 'clear', 'a Boomer goes early');
  assert.strictEqual(sim.ai7h(g, 0, {}, army.slice(0, 2), [], sim.aiPower(army.slice(0, 2)), sim.dialsOf('boomer'), 0, 'hold', null), null, 'never a weak group');
  g.t = 800;
  const foes = []; for (let k = 0; k < 4; k++) { const f = put(g, 1, 'skitterling', P.at[0] + 150, P.at[1] + k * 10); foes.push(f); }
  for (const i of [0, 1]) for (const x of ferals(g, i)) x.hp = 0; // only the Cache pack left
  look(g, 0);
  const w = sim.ai7h(g, 0, {}, army, foes, pow, sim.dialsOf('economist'), 0, 'hold', null);
  assert.ok(w && w.m === 'hold', 'waits while the enemy fights the pack'); assert.ok(side.f7h.wait >= 1);
  for (const x of ferals(g, 2)) x.hp = x.maxHp * 0.3; look(g, 0);
  const go = sim.ai7h(g, 0, {}, army, foes, pow, sim.dialsOf('economist'), 0, 'hold', null);
  assert.ok(go && go.m === 'clear', 'goes in once the pack is weak');
});

test('7h: a save keeps the Ferals, the packs and Frontier v2', () => {
  const g = quiet('frontier'); sim.damage(g, ferals(g, 0)[0], 1e5, 'rifle', 0); steps(g, 0.1);
  const o = sim.serialize(g), h = sim.deserialize(JSON.parse(JSON.stringify(o)));
  assert.strictEqual(sim.cur().MAP.v, 2);
  assert.strictEqual(h.x7h.pk.length, 3); assert.strictEqual(h.guards.filter(x => x.f7h === 0 && x.hp > 0).length, 2);
  assert.strictEqual(h.guards.filter(x => x.f7h === 2 && x.hp > 0).length, 5);
});

// ---- v3.18's counterparts of rework-7f's, rework-7f2's and rework-7g's tests (the b7h-off originals retired in v3.19) ----
function aiScene(persona, n = 10, t0 = 600) { // as rework-7f2's
  const g = sim.newGame('hard', { seed: 11, map: 'dustbasin', factions: ['lastfist', 'lastfist'], autoPlayer: true, autoDiff: 'hard', autoPersona: persona, persona: 'economist' });
  g.countdown = 0; g.t = t0; g.ents = g.ents.filter(e => e.kind === 'b'); for (const s of g.sides) s.aiT = 1e9;
  const gate = sim.pos7f2(0, 'gate'), mine = [];
  for (let i = 0; i < n; i++) mine.push(sim.spawnUnit(g, 0, 'tank', gate[0] + (i % 5) * 20, gate[1] + Math.floor(i / 5) * 20));
  const D = sim.aiDiff(g, 0), P = g.sides[0].persona;
  const run = (theirs, t = 5, thV) => { g.t += t; const T = theirs.map(e => Object.assign({ w: 1, fresh: true }, e)); sim.ai7f2(g, 0, D, P, mine, T, sim.armyValue(mine), thV != null ? thV : sim.armyValue(T)); return g.sides[0]; };
  return { g, mine, run };
}
// (with no enemy army seen and none expected, a big enough army commits to a siege at once: these give it an expected enemy army)
const blob = (type, n, p) => Array.from({ length: n }, (_, i) => ({ type, u: p[0] + (i % 4) * 18, v: p[1] + Math.floor(i / 4) * 18 }));
test('7h (counterpart of rework-7f2 "an even enemy army coming"): even, it holds the choke; much stronger, it commits to a siege of the enemy base', () => {
  const { mine, run } = aiScene('economist');
  let S = run(blob('tank', 10, [1000, -360])); assert.strictEqual(S.p7.m, 'choke'); assert.ok(!S.p7.k7);
  S = run(blob('tank', 5, [1000, -360]));
  assert.strictEqual(S.p7.m, 'attack'); assert.ok(S.p7.k7, 'committed'); assert.strictEqual(S.stance, 'attack'); assert.ok(S.k7s.n >= 1);
  assert.ok(mine.length === 10);
});
test('7h (counterpart of rework-7f2 "a Boomer holding sends a small fast group"): with the crater pack gone, the raid as before', () => {
  const { g, mine, run } = aiScene('boomer', 8), side = g.sides[0];
  for (const x of g.guards) x.hp = 0; look(g, 0);
  for (let i = 0; i < 8; i++) mine.push(sim.spawnUnit(g, 0, 'rifle', 600 + i * 12, -60));
  const forge = g.nodes.find(n => n.t7 === 'forge' && n.u > 950); forge.owner = 1;
  let S = run([], 5, 9000); assert.ok(!S.r7, 'not seen: no raid');
  side.nm7 = Object.assign(side.nm7 || {}, { [forge.id]: 1 }); side.r7T = -1e9;
  S = run([], 5, 9000); assert.ok(S.r7, 'a raid'); assert.strictEqual(S.r7.n, forge.id); assert.ok(!S.p7.k7, 'no siege');
});
test('7h (counterpart of rework-7f2 "a Boomer holding ..."): with the crater pack standing, a strong Boomer army clears it first', () => {
  const { g, mine, run } = aiScene('boomer', 12);
  const S = run([], 5, 9000); assert.ok(S.p7.f7, 'a clear under way'); assert.strictEqual(S.f7h.go, 1);
  const P = g.x7h.pk[0]; assert.ok(mine.some(u => u.p7 && Math.hypot(u.p7[0] - P.at[0], u.p7[1] - P.at[1]) < 160), 'its spots at the pack');
});
test('7h (counterpart of rework-7f "a group of 30 crosses ... into the crater"): with the pack cleared, all arrive, none stuck 10 s', () => {
  const g = quiet('dustbasin'); for (const x of g.guards) x.hp = 0;
  const pos = {}; let worst = 0;
  const block = (n, type, u, v, gap = 18) => Array.from({ length: n }, (_, i) => put(g, 0, type, u + (i % 5) * gap, v + Math.floor(i / 5) * gap));
  const us = [...block(15, 'rifle', 320, 160), ...block(10, 'heavy', 320, 230), ...block(5, 'tank', 420, 260, 26)];
  assert.ok(sim.command(g, 0, us.map(e => e.id), 'go', 950, 20).ok);
  steps(g, 70, () => { for (const e of us) { const p = pos[e.id]; if (!p || !e.moving || Math.hypot(p.u - e.u, p.v - e.v) > 8) { pos[e.id] = { u: e.u, v: e.v, t: g.t }; continue; } worst = Math.max(worst, g.t - p.t); } });
  const far = us.filter(e => Math.hypot(e.u - e.po.u, e.v - e.po.v) > 40);
  assert.strictEqual(far.length, 0, 'not arrived ' + far.length); assert.ok(worst <= 10, 'stuck ' + worst);
});
test('7h (counterpart of rework-7f "an attack-move ... then Hold"): fights on the way, holds at the spot, retreats home, holds (the mirrored paths change the order units arrive in, so a few step to free spots on Hold)', () => {
  const g = quiet('dustbasin'), us = Array.from({ length: 8 }, (_, i) => put(g, 0, 'rifle', 420 + (i % 5) * 18, 140 + Math.floor(i / 5) * 18));
  const foe = put(g, 1, 'rifle', 640, -90); foe.hp = 30;
  assert.ok(sim.command(g, 0, us.map(e => e.id), 'attack', 1100, -350).ok); steps(g, 70);
  assert.ok(foe.hp <= 0); assert.ok(us.filter(e => e.hp > 0).every(e => e.po.o === 'hold' && Math.hypot(e.u - 1100, e.v + 350) < 120));
  assert.ok(sim.command(g, 0, us.map(e => e.id), 'retreat').ok); steps(g, 75);
  const B = sim.ctlBase(0); assert.ok(us.every(e => Math.hypot(e.u - B.u, e.v - B.v) < 140));
  sim.command(g, 0, us.map(e => e.id), 'hold'); const p0 = us.map(e => [e.u, e.v]); steps(g, 3);
  assert.ok(us.every((e, i) => Math.hypot(e.u - p0[i][0], e.v - p0[i][1]) < 70), 'holding (at most a step to a free spot)');
});
test('7h (counterparts of rework-7g\'s claim and expansion tests): a contested site is claimed once its pack is gone; the Boomer takes a contested site after clearing', () => {
  const g = quiet('frontier'); for (const s of g.sides) { s.res.c = 9000; s.res.e = 9000; }
  const i = pk(g, 0).site, S = sim.cur().MAP.sites[i], e = put(g, 0, 'rifle', S.at[0] - 20, S.at[1] + 20); e.hp = e.maxHp = 1e6;
  assert.ok(!sim.tryExpand(g, 0, i).ok);
  for (const x of ferals(g, 0)) x.hp = 0;
  assert.ok(sim.tryExpand(g, 0, i).ok);
  const h = sim.newGame('hard', { seed: 8 /* v3.28: 4 -> 8 (seed variance: 17 of 20 with b9e on, 19 off; audit/logs-p1/b9e/triage.txt); v3.25: 2 -> 4 (seed variance: 14 of 20 with b9c on, 18 off; audit/logs-p1/b9c/triage.txt) */, map: 'frontier', factions: ['lastfist', 'bloomhost'], autoPlayer: true, autoDiff: 'hard', autoPersona: 'boomer', persona: 'turtle' }); h.countdown = 0; // v3.19 (batch 8a): seed 7 → 2 (seed variance: there the enemy cleared the pack first; audit/logs-p1/b8a/triage.md)
  let tc = null; while (h.t < 1200 && !h.over && !(h.ex7s.cont[0] > 0)) { sim.update(h, sim.TICK); if (tc === null && h.x7h.pk.some(P => P.clr && P.clr.by === 0)) tc = h.t; }
  assert.ok(h.ex7s.cont[0] > 0, 'the Boomer took a contested site by 20:00'); assert.ok(tc !== null && tc <= h.t, 'after clearing a pack');
});
test('7h (counterpart of rework-7g\'s crowd scene): with the crater pack gone, a unit waiting 4 s behind a fight joins it or steps aside', () => {
  const g = sim.newGame('normal', { seed: 2, map: 'dustbasin', factions: ['bloomhost', 'lastfist'] });
  g.countdown = 0; for (const s of g.sides) { s.aiT = 1e9; s.stance = 'hold'; }
  g.ents = g.ents.filter(e => e.kind === 'b' && e.type === 'hq'); sim.directControl(g, 0);
  for (const x of g.guards) x.hp = 0;
  for (const f of g.fog) { f.vis.fill(1); f.exp.fill(1); }
  const us = []; let a = 15;
  const R = () => (a = (a * 16807) % 2147483647) / 2147483647;
  for (const [t, n] of [['skitterling', 24], ['spitter', 8], ['ravager', 4]]) for (let i = 0; i < n; i++) us.push(put(g, 0, t, 880 + R() * 140, -430 - R() * 90));
  for (let i = 0; i < 20; i++) { const e = sim.spawnUnit(g, 1, i < 8 ? 'tank' : 'heavy', 900 + (i % 5) * 25, -110 + Math.floor(i / 5) * 25); e.moving = false; }
  const N = sim.cur().NAV, b0 = N.st7g ? N.st7g.join + N.st7g.spread : 0;
  sim.command(g, 0, us.map(e => e.id), 'attack', 950, 0);
  steps(g, 40);
  assert.ok(N.st7g.join + N.st7g.spread - b0 > 0, JSON.stringify(N.st7g));
});
test('7h (counterpart of rework-7f2 "a base attack goes by the other route"): with an enemy army expected, a base attack regroups, then flanks when the direct entry is held', () => {
  const { g, mine, run } = aiScene('economist', 14), side = g.sides[0], top = sim.pos7f2(0, 'top');
  const mid = us => [us.reduce((a, e) => a + e.p7[0], 0) / us.length, us.reduce((a, e) => a + e.p7[1], 0) / us.length];
  mine.forEach((u, i) => { u.u = top[0] + (i % 5) * 20 - 40; u.v = top[1] + Math.floor(i / 5) * 20 - 20; });
  side.stance = 'attack'; side.pushMode = 'all'; side.pushTo = null; side.stanceAt = g.t;
  let S = run([], 5, 9000); const r0 = S.p7.a.r; assert.strictEqual(S.p7.m, 'attack'); assert.strictEqual(S.p7.a.fl, 0); assert.ok(!S.p7.k7, 'no siege');
  const W0 = sim.route7f2(0, r0)[0], m0 = mid(mine); assert.ok(Math.hypot(m0[0] - W0[0], m0[1] - W0[1]) < 100, 'regrouping at the first waypoint');
  side.stanceAt = g.t + 1; side.p7.a = null;
  const entry = sim.pos7f2(1, sim.POS7F2.dustbasin.entry[r0]);
  S = run(blob('tank', 10, entry), 5, 9000);
  assert.notStrictEqual(S.p7.a.r, r0, 'the other route'); assert.strictEqual(S.p7.a.fl, 1); assert.ok(S.f7.fl >= 1, 'counted as a flank');
  for (const u of mine) { [u.u, u.v] = sim.route7f2(0, S.p7.a.r)[0]; }
  S = run(blob('tank', 10, entry), 5, 9000); assert.strictEqual(S.p7.a.go, 1);
});
test('7h (counterpart of rework-7g "water never damages buildings"): a claimed contested site stands in deep water, a unit there loses health', () => {
  const g = quiet('frontier'); for (const s of g.sides) { s.res.c = 9000; s.res.e = 9000; }
  const i = pk(g, 0).site, S = sim.cur().MAP.sites[i]; for (const x of ferals(g, 0)) x.hp = 0;
  put(g, 0, 'rifle', S.at[0] - 20, S.at[1] + 20); assert.ok(sim.tryExpand(g, 0, i).ok);
  const b = sim.exB7g(g, i); b.built = true; b.progress = 1; b.hp = b.maxHp; const e = put(g, 0, 'heavy', S.at[0] + 30, S.at[1] + 120);
  g.t = sim.EV7B.T.frontier.s3 + 15; steps(g, 0.1); const bh = b.hp, eh = e.hp; e.po = null;
  steps(g, 3, () => { e.u = S.at[0] + 30; e.v = S.at[1] + 120; });
  assert.strictEqual(b.hp, bh, 'the structure untouched'); assert.ok(e.hp < eh, 'the unit hurt');
});
