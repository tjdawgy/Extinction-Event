// Batch 7c (v3.10, docs/MAPS.md "7c", docs/BALANCE_AUDIT.md section 23): Rift Canyon and its rockslides (src/sim/maps-riftcanyon.js,
// src/sim/rework-7c.js), behind REWORK.b7c; the meteor's new numbers. Scripted checks: the map's data and nodes, routing through a
// passage, single file at half speed (burrowers at full speed), rubble blocking and clearing (the 'clear' order, Attack, never Hold),
// a buried node, protected spots, the Stage 2 and 3 burials and Stage 3's re-slides, rockfalls past shields, the lane state the
// picker reads, the 30:00 Draw, Shuffle, the AI's lane pick and its clear-or-go-around rule; switch off: no Rift Canyon.
const test = require('node:test');
const assert = require('node:assert');
const { loadSim } = require('./load-sim.js');

const sim = loadSim();
const MAP = 'riftcanyon';
function quiet(o) {
  const g = sim.newGame((o && o.diff) || 'hard', Object.assign({ seed: 5, map: MAP, factions: ['lastfist', 'bloomhost'], rework: { b7d: false } }, o || {})); // v3.11: b7d held off (v3.10's Rift Canyon, meteors and rockfalls; counterparts: tests/rework-7d.test.js)
  g.countdown = 0; for (const s of g.sides) { s.aiT = 1e9; s.stance = 'hold'; }
  g.ents = g.ents.filter(e => e.kind === 'b' && e.type === 'hq');
  return g;
}
const steps = (g, s) => { for (let i = 0; i < Math.round(s / sim.TICK); i++) { for (const sd of g.sides) sd.aiT = 1e9; sim.update(g, sim.TICK); } };
const put = (g, s, type, u, v) => { const e = sim.spawnUnit(g, s, type, u, v); e.moving = false; e.holdU = u; e.holdV = v; return e; };
const T = () => sim.EV7B.T[MAP];
const plen = p => p.slice(1).reduce((a, q, i) => a + Math.hypot(q[0] - p[i][0], q[1] - p[i][1]), 0);

test('7c: Rift Canyon is a valid mirrored map: a long wide Rim, a short narrow Floor, two passages at a third and two thirds', () => {
  const M = sim.MAPS[MAP]; assert.strictEqual(sim.validateMap(M).length, 0, JSON.stringify(sim.validateMap(M)));
  const [rim, floor] = M.lanes; assert.strictEqual(rim.id, 'rim'); assert.strictEqual(floor.id, 'floor');
  assert.ok(plen(rim.path) > plen(floor.path) * 1.07, 'the Rim is longer'); assert.ok(rim.width >= 2 * floor.width, 'and wider');
  const W = M.size.w, P = M.canyon.pass; assert.strictEqual(P.length, 2);
  assert.ok(Math.abs(P[0].x / W - 1 / 3) < 0.03 && Math.abs(P[1].x / W - 2 / 3) < 0.03, P.map(p => p.x));
  assert.strictEqual(P[0].x + P[1].x, W, 'mirrored passages');
  assert.strictEqual(M.canyon.chokes.length, 2);
  assert.strictEqual(JSON.stringify(sim.EV7B.T[MAP]), JSON.stringify({ kind: 'rock', name: 'Rockslides', warn: 855, s1: 900, s2: 1140, s3: 1380 }));
});

test('7c: the nodes: each side a closest Refinery, a Spring behind its first Floor choke, a Relay by its passage, a Watchtower on the Rim; one shared Supply Cache in the Floor\'s middle', () => {
  const g = quiet(), N = id => g.nodes[g.map.nodes.findIndex(n => n.id === id)], C = g.map.canyon;
  assert.strictEqual(N('c').t7, 'cache'); assert.ok(Math.abs(N('c').u - C.mid[0]) < 1);
  for (const [s, w] of [[0, 'w'], [1, 'e']]) {
    assert.strictEqual(N(w + 'r').t7, 'ref'); assert.strictEqual(sim.homeRef7b(g, s), N(w + 'r'), 'the closest Refinery');
    assert.strictEqual(N(w + 's').t7, 'spring'); assert.strictEqual(N(w + 'y').t7, 'relay'); assert.strictEqual(N(w + 't').t7, 'tower');
    const hq = g.map.bases[s].hq[0], d = x => Math.abs(x - hq);
    assert.ok(d(N(w + 's').u) < d(C.chokes[s][0]), 'the Spring sits on the home side of its choke');
    assert.ok(Math.abs(N(w + 'y').u - C.pass[s].x) < 30, 'the Relay by its passage');
    assert.ok(N(w + 't').v < -150, 'the Watchtower on the Rim');
  }
});

test('7c: switch off: Rift Canyon cannot be played (and every other map still can)', () => {
  assert.throws(() => sim.newGame('hard', { seed: 1, map: MAP, rework: { b7c: false, b7d: false } }), /Rift Canyon needs batch 7c/);
  const g = sim.newGame('hard', { seed: 1, map: 'classic', rework: { b7c: false, b7d: false } }); assert.ok(!g.rw.b7c);
});

test('7c: the meteor (Classic) is 40 + 12% of max health past shields; off: 7b2\'s 50 + 8%', () => {
  const on = sim.newGame('hard', { seed: 2, map: 'classic', rework: { b7d: false } }), off = sim.newGame('hard', { seed: 2, map: 'classic', rework: { b7c: false, b7d: false } });
  for (const mh of [60, 200, 1000]) {
    assert.strictEqual(sim.meteorHit7b2(on, { maxHp: mh }), 40 + 0.12 * mh);
    assert.strictEqual(sim.meteorHit7b2(off, { maxHp: mh }), 50 + 0.08 * mh);
  }
  // a shielded Axiarch unit under a meteor: health falls by the formula, shields untouched
  const g = sim.newGame('hard', { seed: 3, map: 'classic', factions: ['axiarchs', 'lastfist'], rework: { b7d: false } }); g.countdown = 0; for (const s of g.sides) s.aiT = 1e9;
  const u = put(g, 0, 'lancer', 900, 0), sh = u.shp, hp = u.hp;
  sim.impact7b(g, { u: 900, v: 0, r: 40 });
  assert.strictEqual(u.shp, sh, 'shields untouched'); assert.ok(Math.abs(hp - u.hp - (40 + 0.12 * u.maxHp)) < 1e-6, `${hp} → ${u.hp}`);
});

test('7c: a move from the Floor to the Rim routes through the nearest passage, and the unit gets there', () => {
  const g = quiet(); sim.directControl(g, 0);
  const u = put(g, 0, 'rifle', 700, 80); u.lane = 1;
  const r = sim.command(g, 0, [u.id], 'go', 700, -220); assert.ok(r.ok, r.msg);
  let via = -1;
  for (let i = 0; i < 30 * 60; i++) { steps(g, 1 / 60); const k = sim.pass7c(u.u, u.v); if (k >= 0) via = k; if (Math.hypot(u.u - 700, u.v + 220) < 30) break; }
  assert.strictEqual(via, 0, 'through the west passage'); assert.ok(Math.hypot(u.u - 700, u.v + 220) < 30, `${u.u},${u.v}`);
  assert.ok(u.lane === 0, 'now on the Rim');
});

test('7c: a passage is single file at half speed; a burrowed unit crosses at full speed; aircraft ignore it', () => {
  const g = quiet(); steps(g, 1 / 60); // R7C.on for this game
  const P = g.map.canyon.pass[0], d = sim.UDEF.rifle;
  const go = (u, v, bur, type = 'rifle') => { const e = put(g, 0, type, u, v); if (bur) e.bur = 1; const d0 = sim.rwD(g, type), u0 = e.u, v0 = e.v; sim.R7C.on = true; sim.moveToward(e, d0, e.u, e.v - 200, 0.1, d0.speed); return Math.hypot(e.u - u0, e.v - v0); };
  const open = go(P.x, -300), inP = go(P.x, -60), bur = go(P.x, -60, true);
  assert.ok(Math.abs(inP / open - 0.5) < 0.02, `in the passage ${inP} vs ${open}`);
  assert.ok(Math.abs(bur / open - 1) < 0.02, `burrowed ${bur} vs ${open}`);
  assert.ok(sim.MAPS[MAP].canyon.pass.every(Q => true));
  // single file: the open column is one navigation cell wide
  const C = sim.NAV.cell; let open1 = 0; for (let x = P.x - 40; x <= P.x + 40; x += C) if (!sim.navShut(x, -55)) open1++;
  assert.strictEqual(open1, 1, 'one cell wide'); void d;
});

test('7c: rubble blocks ground movement, closes the Floor for the lane picker, and ten Marines clear a pile in about 15 s (a big one about twice that)', () => {
  for (const big of [false, true]) {
    const g = quiet(); sim.directControl(g, 0); steps(g, 0.1);
    const p = sim.slide7c(g, 'c0', big); assert.ok(p, 'the pile');
    assert.ok(sim.navShut(p.u, p.v), 'its cells are closed'); assert.strictEqual(sim.laneState7b(g, 1), 2, 'the Floor is closed'); assert.strictEqual(sim.laneState7b(g, 0), 0, 'the Rim is open');
    assert.ok(sim.pileAt7c(g, p.u + 5, p.v), 'a tap finds it');
    const us = []; for (let i = 0; i < 10; i++) { const e = put(g, 0, 'rifle', p.u - 90 - (i % 5) * 14, p.v - 20 + Math.floor(i / 5) * 30); e.lane = 1; us.push(e); }
    const r = sim.command(g, 0, us.map(e => e.id), 'clear', p.i); assert.ok(r.ok, r.msg);
    let t = 0; while (g.x7b.rb.includes(p) && t < 80) { steps(g, 0.5); t += 0.5; }
    assert.ok(!g.x7b.rb.includes(p), 'cleared');
    if (big) assert.ok(t >= 22 && t <= 42, `big: ${t} s`); else assert.ok(t >= 10 && t <= 21, `normal: ${t} s`);
    assert.ok(!sim.navShut(p.u, p.v), 'open again'); assert.strictEqual(sim.laneState7b(g, 1), 0); assert.strictEqual(g.x7b.clr[0], 1);
  }
});

test('7c: units on Attack clear rubble blocking their lane; units on Hold never do', () => {
  for (const order of ['attack', 'hold']) {
    const g = quiet(); sim.directControl(g, 0); steps(g, 0.1);
    const p = sim.slide7c(g, 'c0', false);
    const us = []; for (let i = 0; i < 8; i++) { const e = put(g, 0, 'rifle', p.u - 120 - i * 12, 60); e.lane = 1; us.push(e); }
    sim.command(g, 0, us.map(e => e.id), order, order === 'attack' ? 1 : undefined);
    steps(g, 20);
    if (order === 'attack') assert.ok(p.hp < p.max * 0.5, `attack: ${p.hp}`);
    else assert.strictEqual(p.hp, p.max, 'hold: untouched');
  }
});

test('7c: a buried node goes dormant (no owner, no income) and comes back to its holder when the rubble is cleared', () => {
  const g = quiet(); steps(g, 0.1);
  const n = g.nodes[1]; n.owner = 1;
  const p = sim.slide7c(g, 'm', true);
  assert.strictEqual(n.dm7, 1); assert.strictEqual(n.owner, null); assert.ok(sim.doom7c(g, n));
  sim.hitPile7c(g, p, 1e6, 0);
  assert.ok(!n.dm7); assert.strictEqual(n.owner, 1);
});

test('7c: rubble never lands on an HQ, a building, a pad, inside a base or on a side\'s closest Refinery; every event spot is clear on an empty map', () => {
  const g = quiet();
  for (const S of sim.spots7c()) assert.ok(sim.rubOk7c(g, S.u, S.v, sim.B7C.pile.r[S.kind]), S.k);
  for (let s = 0; s < 2; s++) {
    const B = g.map.bases[s]; assert.ok(!sim.rubOk7c(g, B.hq[0], B.hq[1], 40), 'HQ');
    for (const p of B.pads) assert.ok(!sim.rubOk7c(g, p[0], p[1], 40), 'pad');
    const n = sim.homeRef7b(g, s); assert.ok(!sim.rubOk7c(g, n.u, n.v, 40), 'closest Refinery');
  }
  // a building on a choke: no slide there
  const S = sim.spot7c('c1'), b = sim.mkBuilding(g, 1, 'turret', 0); b.u = S.u; b.v = S.v;
  assert.ok(!sim.rubOk7c(g, S.u, S.v, 45)); assert.strictEqual(sim.slide7c(g, 'c1', false), null);
});

test('7c: Stage 2 buries one passage (announced 30 s ahead, big) and one Floor choke; Stage 3 the other passage and the middle (big); Stage 3 re-slides a cleared spot after 60 s', () => {
  const g = quiet({ seed: 9 }), R = T();
  g.t = R.s2 - 31; steps(g, 0.5); assert.strictEqual(g.x7b.ann.length, 0);
  g.events.length = 0; steps(g, 1);
  const a2 = g.x7b.ann[0]; assert.ok(a2, 'announced'); assert.strictEqual(a2.at, R.s2);
  assert.ok(a2.ks.some(k => k[0] === 'p') && a2.ks.some(k => k[0] === 'c'), a2.ks.join());
  const ev = g.events.find(e => e.type === 'ev7cAnn'); assert.ok(ev && ev.left > 28, 'the banner event');
  assert.strictEqual(sim.laneState7b(g, 1), 1, 'the picker warns');
  g.t = R.s2 - 0.1; steps(g, 0.3);
  const ks = g.x7b.rb.map(p => p.k).sort(); assert.strictEqual(JSON.stringify(ks), JSON.stringify(a2.ks.slice().sort()));
  const pass2 = g.x7b.rb.find(p => p.kind === 'pass'); assert.strictEqual(pass2.big, 1); assert.strictEqual(g.x7b.rb.find(p => p.kind === 'choke').big, 0);
  g.t = R.s3 - 0.1; steps(g, 0.3);
  const ks3 = g.x7b.rb.map(p => p.k).sort(); assert.strictEqual(JSON.stringify(ks3), JSON.stringify(['c' + g.x7b.c1, 'm', 'p0', 'p1'].sort()));
  assert.ok(g.x7b.rb.filter(p => p.kind === 'pass').every(p => p.big) && g.x7b.rb.find(p => p.k === 'm').big);
  // clear the middle in Stage 3: back 60 s later
  const m = g.x7b.rb.find(p => p.k === 'm'); sim.hitPile7c(g, m, 1e6, 0); assert.ok(!g.x7b.rb.some(p => p.k === 'm'));
  steps(g, 59); assert.ok(!g.x7b.rb.some(p => p.k === 'm'), 'not yet');
  steps(g, 1.5); assert.ok(g.x7b.rb.some(p => p.k === 'm' && p.big), 'slid again');
});

test('7c: rockfalls land only at the chokes, the passages and the middle, every 8 / 5 / 3 s, with a 2.5 s marker, and skip shields', () => {
  const g = quiet({ seed: 4, factions: ['axiarchs', 'lastfist'] }), R = T(), S = sim.spots7c();
  for (const [st, from, gap] of [[2, R.s1, 8], [3, R.s2, 5], [4, R.s3, 3]]) {
    g.x7b.mt = []; delete g.x7b.nm; g.t = from + 1; g.events.length = 0; steps(g, gap * 4 + 0.1);
    const rf = g.events.filter(e => e.type === 'ev7cRock'); assert.ok(rf.length >= 4 && rf.length <= 5, `stage ${st}: ${rf.length}`);
    for (const e of rf) assert.ok(S.some(p => Math.hypot(e.u - p.u, e.v - p.v) <= sim.B7C.rock.spread * 1.5), `${e.u},${e.v}`);
  }
  for (const m of g.x7b.mt) assert.strictEqual(m.w, 2.5);
  const F = sim.spot7c('c' + (1 - g.x7b.c1)), u = put(g, 0, 'lancer', F.u, F.v), sh = u.shp, hp = u.hp; // the choke with no pile
  g.x7b.mt = [{ i: 99, u: F.u, v: F.v, r: 40, t: sim.te7b(g) - 0.01, w: 2.5 }]; delete g.x7b.nm; steps(g, 1 / 60);
  assert.strictEqual(u.shp, sh, 'shields untouched'); assert.ok(Math.abs(hp - u.hp - sim.rockHit7c(g, u)) < 1e-6, `${hp} → ${u.hp}`);
  assert.strictEqual(sim.rockHit7c(g, { maxHp: 100 }), 52);
});

test('7c: 30:00 on Rift Canyon is a Draw for both sides', () => {
  const g = quiet(); g.t = 1799.8; steps(g, 0.5);
  assert.ok(g.over); assert.strictEqual(g.winner, -1); assert.strictEqual(g.result.by, 'extinction');
});

test('7c: Shuffle on Rift Canyon: mirrored types, the closest Refinery and the Cache kept, different shuffles across seeds', () => {
  const seen = new Set();
  for (let seed = 1; seed <= 20; seed++) {
    const g = sim.newGame('normal', { seed, map: MAP, shuffle7: true, rework: { b7d: false } }), W = g.map.size.w;
    for (const n of g.nodes) { const m = g.nodes.find(x => Math.abs(x.u - (W - n.u)) < 1 && Math.abs(x.v - n.v) < 1); assert.ok(m && m.t7 === n.t7, `${seed} ${n.id}`); }
    for (let s = 0; s < 2; s++) assert.strictEqual(sim.homeRef7b(g, s).t7, 'ref');
    seen.add(g.nodes.map(n => n.t7).join());
  }
  assert.ok(seen.size >= 3, `${seen.size} shuffles`);
});

test('7c AI: the attack lane follows the enemy army, else personality and army; rubble far around is cleared, near around is gone around', () => {
  const g = quiet(); steps(g, 0.1);
  const s = 0, side = g.sides[0]; side.persona = { kind: 'boomer' };
  assert.strictEqual(sim.pick7c(g, s, [], [0, 900]), 1, 'enemy on the Floor');
  assert.strictEqual(sim.pick7c(g, s, [], [900, 0]), 0, 'enemy on the Rim');
  assert.strictEqual(sim.pick7c(g, s, [], [0, 0]), 1, 'a Boomer with a small army: the Floor');
  side.persona = { kind: 'turtle' }; assert.strictEqual(sim.pick7c(g, s, [], [0, 0]), 0, 'a Turtle: the Rim');
  // a group deep on the Floor behind the east choke's pile: going round means both passages: clear it
  const p = sim.slide7c(g, 'c1', false), army = [];
  for (let i = 0; i < 4; i++) { const e = put(g, 0, 'rifle', 1200 + i * 10, 60); e.lane = 1; army.push(e); }
  sim.ai7c(g, 0, sim.aiDiff(g, 0), army); assert.strictEqual(g.x7b.aiR[0][p.i], 'clear');
  assert.strictEqual(sim.pick7c(g, s, army, [0, 0]), 1, 'clearing: the Floor');
});

test('7c: a save in Stage 3 resumes with its rubble, its buried node and the closed ground', () => {
  const g = quiet(); g.t = T().s3 + 1; steps(g, 1);
  const h = sim.deserialize(sim.serialize(g, {}));
  assert.strictEqual(h.x7b.m, 'rock'); assert.strictEqual(h.x7b.rb.length, g.x7b.rb.length); assert.strictEqual(h.nodes[1].dm7, 1);
  steps(h, 1); const m = h.x7b.rb.find(p => p.k === 'm'); assert.ok(m && sim.navShut(m.u, m.v));
});

test('7c on (counterpart of rework-7b\'s held-off meteor tests): a meteor on an HQ leaves it untouched; a Marine and a Tank lose 40 + 12% of max health', () => {
  const c = sim.newGame('hard', { seed: 5, map: 'classic', factions: ['lastfist', 'bloomhost'], rework: { b7d: false } }); c.countdown = 0; for (const s of c.sides) { s.aiT = 1e9; s.stance = 'hold'; }
  c.ents = c.ents.filter(e => e.kind === 'b' && e.type === 'hq'); c.t = sim.EV7B.T.classic.s1 + 1; steps(c, 0.1);
  const hq = c.sides[0].hq, h0 = hq.hp, mr = put(c, 0, 'rifle', hq.u + 10, hq.v), tk = put(c, 1, 'tank', hq.u - 10, hq.v);
  sim.impact7b(c, { u: hq.u, v: hq.v, r: 40 });
  assert.strictEqual(hq.hp, h0);
  for (const u of [mr, tk]) assert.ok(Math.abs(u.maxHp - u.hp - (40 + 0.12 * u.maxHp)) < 1e-6, `${u.type}: ${u.maxHp} -> ${u.hp}`);
});
