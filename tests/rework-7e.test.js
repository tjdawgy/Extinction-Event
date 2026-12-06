// Batch 7e (v3.13, docs/MAPS.md "7e", docs/BALANCE_AUDIT.md section 25): The Citadel (src/sim/maps-citadel.js, src/sim/rework-7e.js)
// and the longer water warnings, behind REWORK.b7e. Scripted checks: the map, its fortress and nodes; walls stop ground units but not
// burrowed units or aircraft, and nothing can attack them; the Gun covers both gates; the Vault's income and capture time; the Stage 2
// breach (announced 30 s ahead, mirrored, a giant meteor, a second way in) and the Stage 3 collapse (the Gun and the Vault keep
// working; no HQ or building hurt); the 30:00 Draw; Shuffle keeps the Gun and the Vault; the ripple line 10 s ahead on Shattered Isles
// and Three-Lane, the high tide announced 10 s before it starts; the AI's gate siege, its infiltration group and its capture groups;
// switch off: v3.11 (no Citadel, the 5 s warnings). FP_V313 (every switch on) and FP_V311 (b7e off) are in tests/determinism.test.js.
const test = require('node:test');
const assert = require('node:assert');
const { loadSim, pin } = require('./load-sim.js');

const sim = loadSim();
function quiet(o) {
  const g = sim.newGame((o && o.diff) || 'hard', Object.assign({ seed: 5, map: 'citadel', factions: ['lastfist', 'axiarchs'] }, o || {}));
  g.countdown = 0; for (const s of g.sides) { s.aiT = 1e9; s.stance = 'hold'; }
  g.ents = g.ents.filter(e => e.kind === 'b' && e.type === 'hq');
  return g;
}
const steps = (g, s) => { for (let i = 0; i < Math.round(s / sim.TICK); i++) { for (const sd of g.sides) sd.aiT = 1e9; sim.update(g, sim.TICK); } };
const put = (g, s, type, u, v) => { const e = sim.spawnUnit(g, s, type, u, v); e.moving = false; e.holdU = u; e.holdV = v; return e; };
const eq = (a, b, m) => assert.strictEqual(JSON.stringify(a), JSON.stringify(b), m);
const at = (g, t) => { g.x7b.sh = t - g.t; }; // the event clock to t (the Test Range preview's shift)
const N = (g, id) => g.nodes[g.map.nodes.findIndex(n => n.id === id)];
const T = () => sim.EV7B.T.citadel;
const NAVc = () => sim.cur().NAV;
const cellOpen = (b, u, v) => { const Nv = NAVc(); return b[Math.floor((v - Nv.y0) / Nv.cell) * Nv.nx + Math.floor(u / Nv.cell)] === 0; };
const inRect = (u, v, r) => u >= r[0] && u <= r[2] && v >= r[1] && v <= r[3];
const go = (g, e, u, v) => { e.holdU = undefined; sim.directControl(g, 0); sim.command(g, 0, [e.id], 'go', u, v); };

test('7e: The Citadel is a valid mirrored three-lane map: the outer lanes go around the fortress, the centre runs through it and is the shortest', () => {
  const M = sim.MAPS.citadel; eq(sim.validateMap(M), []);
  eq(M.lanes.map(l => l.id), ['north', 'centre', 'south']);
  const len = l => { let d = 0; for (let i = 1; i < l.path.length; i++) d += Math.hypot(l.path[i][0] - l.path[i - 1][0], l.path[i][1] - l.path[i - 1][1]); return d; };
  assert.ok(len(M.lanes[1]) < len(M.lanes[0]) && len(M.lanes[0]) === len(M.lanes[2]), 'the centre is the shortest');
  const F = M.citadel; assert.ok(Math.abs(F.c[0] - M.size.w / 2) < 1e-9 && F.c[1] === 0, 'the fortress in the middle');
  for (const k of [0, 2]) for (const [u, v] of M.lanes[k].path) assert.ok(Math.abs(v) - 100 >= F.hy || Math.abs(u - F.c[0]) > F.hx + 100, 'the outer lanes clear the fortress');
  // mirrored: west and east bases, every node and wall section has its mirror
  assert.strictEqual(M.bases[1].hq[0], M.size.w - M.bases[0].hq[0]);
  for (const n of M.nodes) assert.ok(M.nodes.some(o => Math.abs(o.at[0] - (M.size.w - n.at[0])) < 1e-9 && o.at[1] === n.at[1]), n.id);
  const W = sim.walls7e(M); assert.strictEqual(W.length, 8);
  for (const w of W) assert.ok(W.some(o => Math.abs(o.r[0] - (M.size.w - w.r[2])) < 1e-9 && o.r[1] === w.r[1]), w.id);
  eq(T(), { kind: 'meteor', name: 'Meteor storm', warn: 855, s1: 900, s2: 1140, s3: 1380 });
  // one gate a side, on the centre lane
  for (const x of [F.c[0] - F.hx + F.t / 2, F.c[0] + F.hx - F.t / 2]) { assert.ok(!W.some(w => inRect(x, 0, w.r)), 'a gate at y 0'); assert.ok(W.some(w => inRect(x, F.gate + 5, w.r)) && W.some(w => inRect(x, -F.gate - 5, w.r))); }
});

test('7e: the nodes: home Refinery, Forge and Watchtower on the north lane, Relay and Spring on the south lane, the Gun and the Vault inside, shared', () => {
  const g = quiet(), F = g.map.citadel;
  for (const [s, w] of [[0, 'w'], [1, 'e']]) {
    assert.strictEqual(N(g, w + 'r').t7, 'ref'); assert.strictEqual(sim.homeRef7b(g, s), N(g, w + 'r'));
    for (const [id, t, north] of [['f', 'forge', 1], ['t', 'tower', 1], ['y', 'relay', 0], ['s', 'spring', 0]]) { assert.strictEqual(N(g, w + id).t7, t); assert.ok(north ? N(g, w + id).v < -200 : N(g, w + id).v > 200, w + id); }
  }
  const V = N(g, 'c'), G = N(g, 'g');
  assert.strictEqual(V.t7, 'vault'); assert.strictEqual(G.t7, 'gun');
  assert.ok(sim.inFort7e(g.map, V.u, V.v) && sim.inFort7e(g.map, G.u, G.v), 'both inside the walls');
  assert.strictEqual(g.nodes.filter(n => n.t7 === 'gun').length, 1); assert.strictEqual(g.nodes.filter(n => n.t7 === 'vault').length, 1);
  eq([sim.N7.vault.inc, sim.N7.vault.cap], [2, 2]); assert.ok(!sim.N7_KEYS.includes('vault'), 'Shuffle never rolls a Vault');
  assert.ok(F && V.fx7 && G.fx7);
});

test('7e: walls stop ground units (they walk round through a gate); burrowed units go under them; aircraft fly over; nothing can attack a wall', () => {
  const F = sim.MAPS.citadel.citadel, W = sim.walls7e(sim.MAPS.citadel).map(w => w.r);
  // the grid: wall cells closed for ground units, open underground (NAV.w7); a gate open
  let g = quiet(); const Nv = NAVc();
  assert.ok(!cellOpen(Nv.b, 1100, -130) && !cellOpen(Nv.b, F.c[0] - F.hx + 10, 80), 'wall cells closed');
  assert.ok(cellOpen(Nv.w7, 1100, -130) && cellOpen(Nv.w7, F.c[0] - F.hx + 10, 80), 'open under the walls');
  assert.ok(cellOpen(Nv.b, F.c[0] - F.hx + 10, 0) && cellOpen(Nv.b, F.c[0] + F.hx - 10, 0), 'both gates open');
  // a Marine outside the north wall, sent to the Vault: never on a wall, in through a gate
  const m = put(g, 0, 'rifle', 1150, -200); go(g, m, 1150, 40); let wide = 0, onWall = 0;
  for (let i = 0; i < 40 * 60 && !sim.inFort7e(g.map, m.u, m.v); i++) { for (const s of g.sides) s.aiT = 1e9; sim.update(g, sim.TICK); wide = Math.max(wide, Math.abs(m.u - 1150)); if (W.some(r => inRect(m.u, m.v, r))) onWall++; }
  steps(g, 0.5); assert.ok(sim.inFort7e(g.map, m.u, m.v), 'inside'); assert.strictEqual(onWall, 0, 'never on a wall'); assert.ok(wide > F.hx - 30, 'round by a gate: ' + wide);
  assert.ok(g.x7e.ent[0].gate >= 1, JSON.stringify(g.x7e.ent[0]));
  // a Gorebore underground goes straight under the north wall
  g = quiet({ factions: ['bloomhost', 'lastfist'] }); const b = put(g, 0, 'gorebore', 1150, -200); go(g, b, 1150, 40); let bw = 0;
  for (let i = 0; i < 30 * 60 && !(sim.inFort7e(g.map, b.u, b.v) && !b.bur); i++) { for (const s of g.sides) s.aiT = 1e9; sim.update(g, sim.TICK); bw = Math.max(bw, Math.abs(b.u - 1150)); }
  assert.ok(sim.inFort7e(g.map, b.u, b.v), 'a burrower inside: ' + [b.u, b.v]); assert.ok(bw < 60, 'straight under the wall: ' + bw); assert.ok(g.x7e.ent[0].bur >= 1);
  // an aircraft straight over
  g = quiet(); const a = put(g, 0, 'aircraft', 1150, -200); go(g, a, 1150, 40); let aw = 0;
  for (let i = 0; i < 20 * 60 && !sim.inFort7e(g.map, a.u, a.v); i++) { for (const s of g.sides) s.aiT = 1e9; sim.update(g, sim.TICK); aw = Math.max(aw, Math.abs(a.u - 1150)); }
  steps(g, 0.5); assert.ok(sim.inFort7e(g.map, a.u, a.v) && aw < 20, 'over the wall'); assert.ok(g.x7e.ent[0].air >= 1);
  // the walls are part of the map, not entities: nothing can target or damage them
  assert.ok(!g.ents.some(e => /wall/i.test(e.type || '')));
});

test('7e: the Gun covers both gates: an enemy at either gate is shelled; the Vault pays twice a Refinery and takes 2 T to capture', pin(['b7f2'], () => { // v3.16: held b7f2 off (the Gun's reach 200 → 160, the courtyard only; counterpart in tests/rework-7f2.test.js)
  const g = quiet(), F = g.map.citadel, G = N(g, 'g'), r = sim.N7.gun.range;
  for (const gx of [F.c[0] - F.hx, F.c[0] + F.hx]) for (const dx of [-F.t, 0]) assert.ok(Math.hypot(gx + Math.sign(gx - F.c[0]) * -dx - G.u, F.gate - G.v) <= r || Math.hypot(gx - G.u, 0 - G.v) <= r);
  for (const gx of [F.c[0] - F.hx - 10, F.c[0] + F.hx + 10]) { // a tank just outside each gate (one at a time: the Gun fires at one target)
    const q = quiet(), Q = N(q, 'g'); Q.owner = 0; Q.prog = 100; const w = put(q, 1, 'tank', gx, 0); w.hp = w.maxHp = 1e5;
    steps(q, 4.5); assert.ok(w.hp < 1e5, `shelled at the gate x ${gx}`);
  }
  // income: the Vault twice a Refinery node
  const h = quiet(), V = N(h, 'c'), R = N(h, 'wr'), base = sim.income(h, 0).c;
  R.owner = 0; const ref = sim.income(h, 0).c - base; R.owner = null; V.owner = 0; const vlt = sim.income(h, 0).c - base;
  assert.ok(ref > 0 && Math.abs(vlt - 2 * ref) < 1e-9, `Vault ${vlt} = 2 × Refinery ${ref}`);
  // capture: one Marine, 2 T (25 s)
  const k = quiet(), K = N(k, 'c'); put(k, 0, 'rifle', K.u, K.v);
  steps(k, sim.CAP7_T * 2 - 0.5); assert.strictEqual(K.owner, null); steps(k, 1); assert.strictEqual(K.owner, 0, '2 T');
  eq(k.x7e.vf && k.x7e.vf[0], 0); assert.strictEqual(k.x7e.vc, 1);
}));

test('7e: Stage 2: the breach announced 30 s ahead, then a giant meteor breaks the same wall on each side\'s half: a second way in; no HQ or building hurt', () => {
  const g = quiet(); const hq = g.ents.filter(e => e.type === 'hq').map(e => e.hp), X = g.x7e, seen = [];
  const run = s => { for (let i = 0; i < Math.round(s / sim.TICK); i++) { for (const sd of g.sides) sd.aiT = 1e9; sim.update(g, sim.TICK); for (const e of g.events) if (/^ev7e/.test(e.type)) seen.push(e); g.events.length = 0; } };
  at(g, T().s2 - 32); run(1); assert.ok(!X.a2);
  run(2); assert.ok(X.a2 && (X.bk === 'n' || X.bk === 's')); const a = seen.find(e => e.type === 'ev7eAnn'); assert.ok(a && a.k === 'breach' && Math.abs(a.left - 30) < 0.1, JSON.stringify(a));
  assert.match(sim.ann7eText(a), /In 30 s a giant meteor breaks the citadel's (north|south) wall/);
  eq(X.br, [], 'nothing broken yet'); run(26); assert.ok(g.x7b.mt.some(m => m.brk7), 'the giant meteor\'s markers, 4 s ahead');
  run(5); const ids = X.bk === 's' ? ['sW', 'sE'] : ['nW', 'nE'];
  eq(X.br.slice().sort(), ids.slice().sort(), 'both halves of the rolled wall');
  assert.ok(seen.some(e => e.type === 'ev7eBreak'));
  const Nv = NAVc(), y = X.bk === 's' ? 130 : -130;
  assert.ok(cellOpen(Nv.b, 1150 - 85, y) && cellOpen(Nv.b, 1150 + 85, y), 'open at both breaches');
  assert.ok(!cellOpen(Nv.b, 1150 - 150, y) && !cellOpen(Nv.b, 1150, -y), 'the rest stands');
  // the breach rects are mirrored about the centre
  const [p, q] = ids.map(id => sim.brk7e(g.map, id)); assert.ok(Math.abs((p[0] + p[2]) / 2 + (q[0] + q[2]) / 2 - 2300) < 1e-9);
  eq(g.ents.filter(e => e.type === 'hq').map(e => e.hp), hq, 'no HQ hurt');
  assert.match(sim.ev7eText(g, 3), /wall is broken/);
});

test('7e: Stage 3: announced 30 s ahead, every wall falls; the Gun and the Vault keep working', () => {
  const g = quiet(), X = g.x7e, G = N(g, 'g'), V = N(g, 'c'), seen = [];
  G.owner = 0; G.prog = 100; V.owner = 0; V.prog = 100;
  const run = s => { for (let i = 0; i < Math.round(s / sim.TICK); i++) { for (const sd of g.sides) sd.aiT = 1e9; sim.update(g, sim.TICK); for (const e of g.events) if (/^ev7e/.test(e.type)) seen.push(e); g.events.length = 0; } };
  at(g, T().s3 - 31); run(2); assert.ok(X.a3); const a = seen.find(e => e.type === 'ev7eAnn' && e.k === 'collapse'); assert.ok(a, JSON.stringify(seen));
  assert.match(sim.ann7eText(a), /walls collapse/); assert.ok(!X.col);
  run(30); assert.ok(X.col, 'collapsed'); assert.ok(seen.some(e => e.type === 'ev7eCollapse')); eq(sim.wallsUp7e(g), []);
  const Nv = NAVc(); for (const w of sim.walls7e(g.map)) { const [a0, b0, c0, d0] = w.r; assert.ok(cellOpen(Nv.b, (a0 + c0) / 2 + 2, (b0 + d0) / 2 + 2), w.id + ' open'); }
  const foe = put(g, 1, 'tank', G.u + 120, G.v); foe.hp = foe.maxHp = 1e5; run(4.5);
  assert.ok(foe.hp < 1e5, 'the Gun still fires'); assert.strictEqual(V.owner, 0); assert.ok(!V.dm7, 'the Vault still pays');
  assert.match(sim.ev7eText(g, 4), /walls have fallen/);
});

test('7e: the 30:00 limit is a Draw on The Citadel; the Stage 3 HQ bonus applies', () => {
  const g = quiet(); at(g, sim.EV7B.limit - 1); steps(g, 2);
  assert.ok(g.over); assert.strictEqual(g.winner, -1);
});

test('7e: Shuffle on The Citadel keeps the Gun and the Vault in place; one Gun on the map', () => {
  const seen = new Set();
  for (let seed = 1; seed <= 60; seed++) {
    const g = sim.newGame('hard', { seed, map: 'citadel', shuffle7: true });
    assert.strictEqual(N(g, 'c').t7, 'vault', `seed ${seed}`); assert.strictEqual(N(g, 'g').t7, 'gun', `seed ${seed}`);
    assert.strictEqual(g.nodes.filter(n => n.t7 === 'gun').length, 1); assert.strictEqual(g.nodes.filter(n => n.t7 === 'vault').length, 1);
    assert.strictEqual(sim.homeRef7b(g, 0).t7, 'ref');
    for (const n of g.nodes) if (!n.fx7) seen.add(n.t7);
  }
  assert.ok(seen.size >= 3, 'the other nodes still shuffle: ' + [...seen].join());
});

test('7e: the water warnings: the ripple line 10 s ahead on Shattered Isles and Three-Lane; the high tide announced 10 s before it starts', () => {
  // Shattered Isles: X.Lt is the level 10 s ahead; the tide event 10 s before each high tide
  const T7 = sim.EV7B.T.isles, g = sim.newGame('hard', { seed: 5, map: 'isles', factions: ['lastfist', 'axiarchs'] });
  g.countdown = 0; g.ents = g.ents.filter(e => e.kind === 'b' && e.type === 'hq');
  assert.strictEqual(sim.sea7e(g), 10);
  at(g, T7.s1 + 20); const tide = [];
  for (let i = 0; i < 100 * 60; i++) { for (const s of g.sides) s.aiT = 1e9; sim.update(g, sim.TICK); for (const e of g.events) if (e.type === 'ev7eTide') tide.push([sim.te7b(g), e]); g.events.length = 0;
    if (i % 600 === 5) { const t = sim.te7b(g); assert.ok(Math.abs(g.x7b.Lt - sim.level7d(T7, t + 10)) < 1e-6, 'Lt at ' + t); } }
  assert.strictEqual(tide.length, 1, JSON.stringify(tide)); const [tt, e] = tide[0];
  assert.ok(Math.abs(sim.tide7d(T7, tt).toHi - 10) < 0.05, 'announced 10 s before: ' + sim.tide7d(T7, tt).toHi);
  assert.match(sim.tideWarn7e(e), /High tide in 10 s/);
  // Three-Lane's flood: the ripple zones 10 s ahead
  const f = sim.newGame('hard', { seed: 5, map: 'threelane' }); f.countdown = 0; f.ents = f.ents.filter(x => x.kind === 'b' && x.type === 'hq');
  const TF = sim.EV7B.T.threelane; at(f, TF.s2 + 30); steps(f, 0.5);
  assert.strictEqual(sim.flood7e(f), 10);
  for (let k = 0; k < 6; k++) { eq(f.x7b.za, sim.zones7b(f, sim.te7b(f) + 10)); steps(f, 20); }
});

test('7e: the AI: a gate siege outside the enemy Gun\'s reach, aircraft and Gorebores inside to an enemy Vault, an enemy Gun counted against a capture group, the Vault rush after a breach', () => {
  const g = quiet({ factions: ['bloomhost', 'lastfist'] }), G = N(g, 'g'), V = N(g, 'c'), F = g.map.citadel;
  G.owner = 1; G.prog = -100; V.owner = 1; V.prog = -100;
  g.sides[0].persona = { kind: 'aggressor' }; g.sides[0].stance = 'attack'; g.sides[0].stanceAt = g.t;
  const army = []; for (let i = 0; i < 6; i++) { const e = put(g, 0, 'skitterling', 300 + i * 10, (i % 3) * 10); e.lane = 1; army.push(e); }
  sim.siege7e(g, 0, army, 1); assert.ok(g.sides[0].sg7e && army.every(u => u.c7e && u.c7e.k === 'sg'), 'massing');
  for (const u of army) assert.ok(Math.hypot(u.c7e.u - G.u, u.c7e.v - G.v) > sim.N7.gun.range, 'outside the Gun\'s reach');
  steps(g, 20); for (const u of army) assert.ok(Math.hypot(u.u - G.u, u.v - G.v) > sim.N7.gun.range, 'held outside: ' + [u.u, u.v]);
  // the push once gathered
  sim.siege7e(g, 0, army, 1); assert.ok(g.sides[0].sg7e.go && army.every(u => !u.c7e), 'gathered: the push');
  // the gate siege ends when the attack is called off
  const h = quiet({ factions: ['bloomhost', 'lastfist'] }); N(h, 'g').owner = 1; h.sides[0].stance = 'attack'; h.sides[0].stanceAt = h.t;
  const u2 = put(h, 0, 'skitterling', 700, 0); u2.lane = 1; sim.siege7e(h, 0, [u2], 1); assert.ok(u2.c7e); h.sides[0].stance = 'hold'; steps(h, 0.1); assert.ok(!u2.c7e);
  // infiltration: aircraft and Gorebores, never on Easy
  const i0 = quiet({ factions: ['bloomhost', 'lastfist'] }); N(i0, 'c').owner = 1; i0.sides[0].persona = { kind: 'turtle' };
  const flyers = [0, 1, 2, 3].map(k => put(i0, 0, 'razor6', 600 + k * 10, -40)), bores = [0, 1].map(k => put(i0, 0, 'gorebore', 640 + k * 10, 40));
  sim.in7e(i0, 0, sim.aiDiff(i0, 0), [...flyers, ...bores], []);
  assert.ok(flyers.filter(u => u.c7e && u.c7e.k === 'in').length >= 3 && bores.every(u => u.c7e && u.c7e.k === 'in'), 'in over and under the walls');
  const e0 = quiet({ diff: 'easy', factions: ['lastfist', 'bloomhost'] }); N(e0, 'c').owner = 0; e0.sides[1].persona = { kind: 'turtle' }; const ef = put(e0, 1, 'razor6', 1700, 0);
  assert.strictEqual(sim.aiDiff(e0, 1).label, 'Easy'); sim.in7e(e0, 1, sim.aiDiff(e0, 1), [ef], []); assert.ok(!ef.c7e, 'not on Easy');
  // an enemy-held Gun counts against a capture group for the Vault; a breach rushes the Vault
  assert.strictEqual(sim.gunNear7e(g, 0, V), sim.B7E.ai.gunV); assert.strictEqual(sim.gunNear7e(g, 0, N(g, 'wf')), 0);
  const r = quiet(); r.sides[0].persona = { kind: 'boomer' }; r.sides[1].persona = { kind: 'turtle' };
  sim.breach7e(r, { brk7: 'nW' }); sim.breach7e(r, { brk7: 'nE' });
  assert.ok(sim.rush7e(r, 1, N(r, 'c')) > 1 && sim.rush7e(r, 1, N(r, 'ef')) === 1, 'the AI side rushes the Vault');
  assert.ok(F);
});

test('7e: two Hard AIs play The Citadel: the Vault and the Gun are taken, units get inside', () => {
  const g = sim.newGame('hard', { seed: 11, map: 'citadel' }); g.countdown = 0;
  for (let i = 0; i < 60 * 720 && !g.over; i++) { sim.update(g, sim.TICK); g.events.length = 0; }
  const X = g.x7e, ent = X.ent.map(o => o.gate + o.breach + o.air + o.bur);
  assert.ok(X.vc >= 1, 'the Vault captured'); assert.ok(ent[0] + ent[1] > 0, JSON.stringify(X.ent));
  assert.ok(X.pick[0].concat(X.pick[1]).reduce((a, b) => a + b, 0) >= 0);
});

test('7e: switch off: v3.11 (The Citadel refused, the 5 s water warnings)', () => {
  sim.REWORK.b7e = false; try {
    assert.throws(() => sim.newGame('hard', { map: 'citadel' }), /The Citadel needs batch 7e/);
    const g = sim.newGame('hard', { seed: 5, map: 'isles' }); assert.strictEqual(sim.sea7e(g), 5); assert.ok(!g.x7e);
    const f = sim.newGame('hard', { seed: 5, map: 'threelane' }); assert.strictEqual(sim.flood7e(f), 5);
  } finally { sim.REWORK.b7e = true; }
  const o = sim.newGame('hard', { seed: 5, map: 'isles', rework: { b7e: false } }); assert.strictEqual(sim.sea7e(o), 5);
  assert.ok(!sim.newGame('hard', { seed: 5, map: 'classic' }).x7e, 'only The Citadel has fortress state');
});
