// Batch 7f2 (v3.16, docs/MAPS.md "7f2"): the Citadel Gun's reach; columns at chokes; the positional AI on an open map (holding a
// choke, a flank, a raid, a pull-back); the free-aim Purification Beam (any spot in view on a lane map and an open map, the drag's
// direction, toward the enemy HQ on a plain tap, refused in fog, the old numbers kept); the AI never aims it into fog.
// Switch off: v3.14 (FP_V314 in tests/determinism.test.js).
const test = require('node:test');
const assert = require('node:assert');
const { loadSim, pin } = require('./load-sim.js');

const sim = loadSim();
const steps = (g, s, each) => { for (let i = 0; i < Math.round(s / sim.TICK); i++) { for (const sd of g.sides) sd.aiT = 1e9; sim.update(g, sim.TICK); if (each) each(g); } };
const put = (g, s, type, u, v) => { const e = sim.spawnUnit(g, s, type, u, v); sim.ctlHold(e, u, v); e.moving = false; return e; };
function quiet(map, fac, rw) { // no AI, no countdown, only the HQs; side 0 under direct control
  const o = { seed: 5, map, factions: fac || ['lastfist', 'bloomhost'] }; if (rw) o.rework = Object.assign({}, sim.REWORK, rw);
  const g = sim.newGame('normal', o);
  g.countdown = 0; for (const s of g.sides) { s.aiT = 1e9; s.stance = 'hold'; }
  g.ents = g.ents.filter(e => e.kind === 'b' && e.type === 'hq');
  sim.directControl(g, 0);
  return g;
}
function stuckWatch() {
  const pos = {}, out = { worst: 0, ids: new Set() };
  out.f = g => { for (const e of g.ents) if (e.kind === 'u' && e.hp > 0 && !sim.UDEF[e.type].air) {
    const p = pos[e.id]; if (!p || !e.moving || Math.hypot(p.u - e.u, p.v - e.v) > 8) { pos[e.id] = { u: e.u, v: e.v, t: g.t }; continue; }
    const d = g.t - p.t; if (d > 10) out.ids.add(e.id); out.worst = Math.max(out.worst, d); } };
  return out;
}

test('7f2 (1): The Citadel\'s Gun covers its courtyard, not the ground outside the gates (160, was 200); off: 200 reaches out', () => {
  assert.strictEqual(sim.B7F2.gun, 160);
  const F = sim.MAPS.citadel.citadel, gx = 1150, gy = -55, x0 = F.c[0] - F.hx, x1 = F.c[0] + F.hx;
  // the nearest ground outside either gate (the gates' outer faces, |y| <= gate) is farther than the reach
  let near = 1e9; for (let y = -F.gate; y <= F.gate; y += 1) near = Math.min(near, Math.hypot(x0 - gx, y - gy), Math.hypot(x1 - gx, y - gy));
  assert.ok(near > sim.B7F2.gun, `outside the gates starts ${near.toFixed(1)} away`);
  for (const [rw, outHit] of [[{}, false], [{ b7f2: false }, true]]) {
    const g = quiet('citadel', ['lastfist', 'bloomhost'], rw), G = g.nodes.find(n => n.t7 === 'gun');
    assert.strictEqual(sim.gunR7(g), rw.b7f2 === false ? 200 : 160);
    G.owner = 0; G.prog = 100;
    put(g, 0, 'drone', 1150, 0); // its eyes in the courtyard (aircraft: the Gun's shells never hit them)
    const out = put(g, 1, 'tank', 972, 0), h0 = out.hp; // alone first (the Gun takes the nearest)
    steps(g, 5);
    assert.strictEqual(out.hp < h0, outHit, `a unit just outside the west gate: ${outHit ? 'shelled (b7f2 off, 200)' : 'untouched'}`);
    const inn = put(g, 1, 'tank', 1100, 90), h1 = inn.hp;
    steps(g, 5);
    assert.ok(inn.hp < h1, 'a unit in the courtyard is shelled');
  }
});

test('7f2 (2): a group leaves the base by its ramp in a column: all through, none stuck 10 s, the column waits counted', () => {
  const g = quiet('dustbasin', null, { b7g: false }), W = stuckWatch(), us = []; // v3.17: b7g held off (intended: files abreast, nobody waits); counterpart in tests/rework-7g.test.js
  for (let i = 0; i < 18; i++) us.push(put(g, 0, 'rifle', 200 + (i % 6) * 20, 300 + Math.floor(i / 6) * 20));
  for (let i = 0; i < 6; i++) us.push(put(g, 0, 'tank', 220 + (i % 3) * 28, 380 + Math.floor(i / 3) * 28));
  sim.NAV.st7f2.wait = 0;
  assert.ok(sim.command(g, 0, us.map(e => e.id), 'go', 420, -260).ok);
  steps(g, 70, W.f);
  const out = us.filter(e => e.v > 40).length; // still on the plateau (south of the ramp)
  assert.strictEqual(out, 0, `${out} still on the plateau`);
  assert.ok(W.worst <= 10, `longest still with a move order ${W.worst.toFixed(1)} s`);
  assert.ok(sim.NAV.st7f2.wait > 0, 'units waited their turn in the ramp');
  for (const e of us) assert.ok(Math.hypot(e.u - 420, e.v + 260) < 220, `${e.type} ${e.id} at ${Math.round(e.u)},${Math.round(e.v)}`);
});

test('7f2 (2): two groups meet head-on in the west pass and both get through', () => {
  const g = quiet('dustbasin'), W = stuckWatch(), a = [], b = [];
  for (let i = 0; i < 8; i++) a.push(put(g, 0, 'rifle', 560 + (i % 4) * 18, -60 + Math.floor(i / 4) * 18));
  for (let i = 0; i < 8; i++) b.push(put(g, 0, 'heavy', 780 + (i % 4) * 18, 250 + Math.floor(i / 4) * 18));
  sim.command(g, 0, a.map(e => e.id), 'go', 820, 300); sim.command(g, 0, b.map(e => e.id), 'go', 560, -60);
  steps(g, 60, W.f);
  assert.ok(W.worst <= 10, `longest still ${W.worst.toFixed(1)} s`);
  assert.ok(a.every(e => e.v > 150) && b.every(e => e.v < 40), 'both groups through the pass');
});

// The positional AI, called directly with a scripted picture of what it has seen (its fog's intel: type, place, fresh)
function aiScene(persona, n = 10, t0 = 600) {
  const g = sim.newGame('hard', { seed: 11, map: 'dustbasin', factions: ['lastfist', 'lastfist'], autoPlayer: true, autoDiff: 'hard', autoPersona: persona, persona: 'economist' });
  g.countdown = 0; g.t = t0; g.ents = g.ents.filter(e => e.kind === 'b'); for (const s of g.sides) s.aiT = 1e9;
  const gate = sim.pos7f2(0, 'gate'), mine = [];
  for (let i = 0; i < n; i++) mine.push(sim.spawnUnit(g, 0, 'tank', gate[0] + (i % 5) * 20, gate[1] + Math.floor(i / 5) * 20));
  const D = sim.aiDiff(g, 0), P = g.sides[0].persona;
  const run = (theirs, t = 5) => { g.t += t; const T = theirs.map(e => Object.assign({ w: 1, fresh: true }, e)); sim.ai7f2(g, 0, D, P, mine, T, sim.armyValue(mine), sim.armyValue(T)); return g.sides[0]; };
  return { g, mine, run };
}
const blob = (type, n, p) => Array.from({ length: n }, (_, i) => ({ type, u: p[0] + (i % 4) * 18, v: p[1] + Math.floor(i / 4) * 18 }));
const mid = us => [us.reduce((a, e) => a + e.p7[0], 0) / us.length, us.reduce((a, e) => a + e.p7[1], 0) / us.length];

test('7f2 (3): an even enemy army coming: the AI meets it at the entry it comes by (holds the choke); much stronger: it engages', pin(['b7h'], () => {
  const { mine, run } = aiScene('economist');
  let S = run(blob('tank', 10, [1000, -360]));
  assert.strictEqual(S.p7.m, 'choke');
  const nck = sim.pos7f2(0, 'nck'), m = mid(mine);
  assert.ok(Math.hypot(m[0] - nck[0], m[1] - nck[1]) < 100, `the army's spots round the north choke (${m.map(Math.round)})`);
  const pass = sim.pos7f2(0, 'pass'); S = run(blob('tank', 10, [1010, 400])); const m2 = mid(mine);
  assert.strictEqual(S.p7.m, 'choke'); assert.ok(Math.hypot(m2[0] - pass[0], m2[1] - pass[1]) < 100, 'from the south: the pass');
  S = run(blob('tank', 5, [1000, -360]));
  assert.strictEqual(S.p7.m, 'engage', 'twice as strong: at the enemy army');
})); // v3.18: held b7h off (counterpart in tests/rework-7h.test.js)

test('7f2 (3): a base attack goes by the other route when the direct route\'s entry is held (a flank), after regrouping', pin(['b7h'], () => {
  const { g, mine, run } = aiScene('economist', 14), side = g.sides[0], top = sim.pos7f2(0, 'top');
  mine.forEach((u, i) => { u.u = top[0] + (i % 5) * 20 - 40; u.v = top[1] + Math.floor(i / 5) * 20 - 20; }); // on its plateau
  side.stance = 'attack'; side.pushMode = 'all'; side.pushTo = null; side.stanceAt = g.t;
  let S = run([]); const r0 = S.p7.a.r; assert.strictEqual(S.p7.m, 'attack'); assert.strictEqual(S.p7.a.fl, 0);
  const W0 = sim.route7f2(0, r0)[0], m0 = mid(mine); assert.ok(Math.hypot(m0[0] - W0[0], m0[1] - W0[1]) < 100, 'regrouping at the route\'s first waypoint');
  side.stanceAt = g.t + 1; side.p7.a = null;
  const entry = sim.pos7f2(1, sim.POS7F2.dustbasin.entry[r0]);
  S = run(blob('tank', 10, entry));
  assert.notStrictEqual(S.p7.a.r, r0, 'the other route'); assert.strictEqual(S.p7.a.fl, 1); assert.ok(S.f7.fl >= 1, 'counted as a flank');
  // gathered: it goes on, waypoint by waypoint
  for (const u of mine) { [u.u, u.v] = sim.route7f2(0, S.p7.a.r)[0]; }
  S = run(blob('tank', 10, entry)); assert.strictEqual(S.p7.a.go, 1);
})); // v3.18: held b7h off (counterpart in tests/rework-7h.test.js)

test('7f2 (3): a Boomer holding sends a small fast group at a weakly held enemy node it has seen; never at one it hasn\'t', pin(['b7h'], () => {
  const { g, mine, run } = aiScene('boomer', 8), side = g.sides[0];
  for (let i = 0; i < 8; i++) mine.push(sim.spawnUnit(g, 0, 'rifle', 600 + i * 12, -60));
  const forge = g.nodes.find(n => n.t7 === 'forge' && n.u > 950);
  forge.owner = 1;
  let S = run([]); assert.ok(!S.r7, 'not seen: no raid');
  side.nm7 = Object.assign(side.nm7 || {}, { [forge.id]: 1 }); side.r7T = -1e9;
  S = run([]);
  assert.ok(S.r7, 'a raid'); assert.strictEqual(S.r7.n, forge.id); assert.ok(S.r7.ids.length >= 2 && S.r7.ids.length <= 6);
  const R = mine.filter(u => S.r7.ids.includes(u.id));
  assert.ok(R.every(u => Math.hypot(u.p7[0] - forge.u, u.p7[1] - forge.v) < 120), 'its spots at the node');
  assert.ok(sim.armyValue(R) <= 650 && R.every(u => sim.UDEF[u.type].speed >= 30));
  assert.strictEqual(S.f7.rd, 1);
  const { g: g2, run: run2 } = aiScene('turtle', 8), s2 = g2.sides[0]; s2.nm7 = { [forge.id]: 1 }; g2.nodes.find(n => n.id === forge.id).owner = 1;
  assert.ok(!run2([]).r7, 'a Turtle never raids');
})); // v3.18: held b7h off (counterpart in tests/rework-7h.test.js)

test('7f2 (3): clearly outnumbered where it stands: it pulls back to a held position, holding fire, and its attack is called off', () => {
  const { g, mine, run } = aiScene('economist', 6), side = g.sides[0];
  for (const u of mine) { u.u += 380; u.v -= 230; } // out in the north field
  side.stance = 'attack'; side.pushMode = 'all'; side.stanceAt = g.t;
  const c = [mine[0].u + 60, mine[0].v - 40];
  const S = run(blob('tank', 14, c));
  assert.strictEqual(S.p7.m, 'back'); assert.ok(mine.every(u => u.p7[2] === 1), 'holding fire on the way');
  const gate = sim.pos7f2(0, 'gate'), m = mid(mine); assert.ok(Math.hypot(m[0] - gate[0], m[1] - gate[1]) < 120, 'back to its gate');
  assert.strictEqual(side.stance, 'retreat'); assert.ok(S.p7.bk > g.t && S.f7.bk === 1);
});

test('7f2 (3): personalities hold different ground; Hard decides each second, Easy every 5 s and makes mistakes', () => {
  const spot = p => { const { mine, run } = aiScene(p, 10, 300); run([]); return mid(mine); };
  // nothing seen: the Turtle holds its ramp; the Economist and the Boomer go for the centre when nothing is known (contest)
  const tu = spot('turtle'), ramp = sim.pos7f2(0, 'ramp');
  assert.ok(Math.hypot(tu[0] - ramp[0], tu[1] - ramp[1]) < 110, 'the Turtle on its ramp');
  const ec = spot('economist'), cache = sim.pos7f2(0, 'cache'); assert.ok(Math.hypot(ec[0] - cache[0], ec[1] - cache[1]) < 140, 'the Economist in the centre');
  assert.deepStrictEqual([sim.B7F2.ai.think.Hard, sim.B7F2.ai.think.Normal, sim.B7F2.ai.think.Easy], [1, 2.5, 5]);
  assert.ok(sim.B7F2.ai.err.Hard === 0 && sim.B7F2.ai.err.Normal > 0 && sim.B7F2.ai.err.Easy > sim.B7F2.ai.err.Normal);
});

// The Beam
function beamGame(map, rw) {
  const g = quiet(map, ['axiarchs', 'lastfist'], rw), S = g.sides[0];
  S.res.c = 99999; S.res.e = 99999; S.hq.tier = 2; for (const k in S.ab) S.ab[k] = 0;
  return g;
}
const eyes = (g, u, v) => { put(g, 0, 'drone', u, v); sim.updateVision(g); };

test('7f2 (4): the Beam takes any spot in view, on a lane map (off the lanes too) and on an open map; fog: "Can\'t target fog"', () => {
  for (const [map, spot] of [['twolane', [1100, 0]], ['dustbasin', [700, -300]], ['classic', [900, 0]]]) {
    const g = beamGame(map); eyes(g, spot[0], spot[1]);
    assert.ok(sim.abilityCheck(g, 0, 'beam', spot[0], spot[1]).ok, `${map}: a spot in view`);
    const far = map === 'classic' ? [1700, 0] : [1700, -200];
    assert.strictEqual(sim.abilityCheck(g, 0, 'beam', far[0], far[1]).msg, "Can't target fog", `${map}: fog`);
  }
  // off (v3.14): Two-Lane's ridge between the lanes was refused ("needs a spot on the lane")
  const g0 = beamGame('twolane', { b7f2: false }), g1 = beamGame('twolane');
  const ridge = [1100, 0]; eyes(g0, ...ridge); eyes(g1, ...ridge);
  assert.match(sim.abilityCheck(g0, 0, 'beam', ...ridge).msg || '', /lane/);
  assert.ok(sim.abilityCheck(g1, 0, 'beam', ...ridge).ok);
});

test('7f2 (4): a drag sets the sweep; a plain tap sweeps toward the enemy HQ; damage, size, warning, sweep and cooldown unchanged', () => {
  const A = sim.ABIL.beam;
  assert.deepStrictEqual([A.dmg, A.len, A.w, A.delay, A.sweep, A.cd, A.cost.c, A.cost.e], [240, 220, 40, 3, 1.5, 100, 150, 150]);
  for (const map of ['dustbasin', 'twolane']) {
    // dragged straight down (south): a tank 120 south is hit, one 120 east isn't
    let g = beamGame(map); const o = map === 'dustbasin' ? [700, -300] : [900, -330]; eyes(g, o[0], o[1] - 30);
    let s = put(g, 1, 'titan', o[0], o[1] + 120), e = put(g, 1, 'titan', o[0] + 120, o[1]); const h = [s.hp, e.hp];
    assert.ok(sim.useAbility(g, 0, 'beam', o[0], o[1], [0, 1]).ok);
    const a = g.abil.find(x => x.k === 'beam'); assert.deepStrictEqual([a.du, a.dv], [0, 1]);
    assert.strictEqual(a.end - a.t0, A.delay + A.sweep);
    assert.strictEqual(g.sides[0].ab.beam, g.t + A.cd, 'the cooldown');
    steps(g, A.delay + A.sweep + 0.5);
    assert.strictEqual(h[0] - s.hp, A.dmg * sim.DMG.beam[sim.UDEF.titan.armor], `${map}: the dragged way takes the Beam's damage`);
    assert.strictEqual(e.hp, h[1], `${map}: the other way untouched`);
    // a plain tap: toward the enemy HQ
    g = beamGame(map); eyes(g, o[0], o[1] - 30);
    const hq = g.sides[1].hq, d = [hq.u - o[0], hq.v - o[1]], l = Math.hypot(...d);
    s = put(g, 1, 'titan', o[0] + d[0] / l * 150, o[1] + d[1] / l * 150); const h0 = s.hp;
    assert.ok(sim.useAbility(g, 0, 'beam', o[0], o[1]).ok);
    const b = g.abil.find(x => x.k === 'beam'); assert.ok(Math.abs(b.du - d[0] / l) < 1e-3 && Math.abs(b.dv - d[1] / l) < 1e-3, 'toward the enemy HQ');
    steps(g, A.delay + A.sweep + 0.5);
    assert.strictEqual(h0 - s.hp, A.dmg * sim.DMG.beam[sim.UDEF.titan.armor]);
  }
  // the same Titan the same distance along the lane on v3.14 (off) takes the same damage
  const g = beamGame('classic', { b7f2: false }); eyes(g, 900, -30); const t = put(g, 1, 'titan', 960, 0), h = t.hp;
  assert.ok(sim.useAbility(g, 0, 'beam', 900, 0).ok); steps(g, A.delay + A.sweep + 0.5);
  assert.strictEqual(h - t.hp, A.dmg * sim.DMG.beam[sim.UDEF.titan.armor]);
});

test('7f2 (4): the AI aims the Beam only at spots it can see (scripted, then two Hard matches)', () => {
  const g = beamGame('dustbasin'); eyes(g, 700, -300);
  for (let i = 0; i < 6; i++) put(g, 1, 'tank', 760 + (i % 3) * 16, -300 + Math.floor(i / 3) * 16); // seen
  for (let i = 0; i < 12; i++) put(g, 1, 'tank', 1500 + (i % 4) * 16, 200 + Math.floor(i / 4) * 16); // in fog, never seen
  sim.updateVision(g);
  const seen = g.ents.filter(e => e.side === 1 && e.hp > 0 && sim.visibleTo(g, 0, e));
  const t = sim.aiBeam7f2(g, 0, 'economist', 2, seen, { myV: 1000, threat: false, mine: [] });
  assert.ok(t, 'a target'); assert.ok(sim.vis7f2(g, 0, t.u, t.v), 'its start in view');
  assert.ok(Math.hypot(t.u - 780, t.v + 290) < 200, 'at the tanks it can see');
  for (const [map, f] of [['twolane', ['axiarchs', 'lastfist']], ['dustbasin', ['axiarchs', 'axiarchs']]]) {
    const G = sim.newGame('hard', { seed: 31, map, autoPlayer: true, autoDiff: 'hard', factions: f }); G.countdown = 0;
    let n = 0; const seenA = new Set();
    for (let i = 0; i < 60 * 1200 && !G.over; i++) {
      sim.update(G, sim.TICK);
      for (const a of G.abil) if (a.k === 'beam' && !seenA.has(a)) { seenA.add(a); n++; assert.ok(sim.vis7f2(G, a.side, a.u, a.v), `${map}: a Beam at ${Math.round(a.u)},${Math.round(a.v)} in view`); }
    }
    assert.ok(n >= 1, `${map}: the AI cast the Beam (${n})`);
  }
});

// Switches-on counterparts of the tests held b7f2 off (pin in tests/load-sim.js)
test('7f2 (counterpart of rework-7f "paths are shared and budgeted"): 60 Marines across Dust Basin all arrive, none stuck, searches budgeted', () => {
  const g = quiet('dustbasin'), st = sim.NAV.st7, a0 = st.a, W = stuckWatch(), us = [];
  for (let i = 0; i < 60; i++) us.push(put(g, 0, 'rifle', 220 + (i % 8) * 16, 110 + Math.floor(i / 8) * 16));
  assert.ok(sim.command(g, 0, us.map(e => e.id), 'go', 1500, -150).ok);
  let most = 0, n0 = st.a; steps(g, 0.5, () => { most = Math.max(most, st.a - n0); n0 = st.a; });
  assert.ok(most <= sim.B7F.budget, `at most ${sim.B7F.budget} searches a tick (${most})`);
  steps(g, 100, W.f); // a 60-unit column through the east ramp takes about 83 s (7f1, without the column rule: under 80)
  const per = (st.a - a0) / us.length;
  assert.ok(per < 20, `searches a unit over 100 s: ${per.toFixed(1)} (the traffic rule re-paths units blocked 2 s; 7f1's bar was 12 without it)`);
  const far = us.filter(e => Math.hypot(e.u - e.po.u, e.v - e.po.v) > 150);
  assert.strictEqual(far.length, 0, `not arrived: ${far.length} ${JSON.stringify(far.map(e => [Math.round(e.u), Math.round(e.v), Math.round(e.po.u), Math.round(e.po.v), e.moving, !!e.s7]))}`);
  assert.strictEqual(W.ids.size, 0, `stuck over 10 s: ${W.ids.size}`);
});

test('7f2 (counterpart of ax-abilities "Beam on buildings"): in view, a shielded HQ takes nothing, an exposed one takes the Beam', () => {
  const g = beamGame('classic'), hq = g.sides[1].hq, A = sim.ABIL.beam;
  for (const f of g.fog) { f.vis.fill(1); f.exp.fill(1); }
  assert.ok(sim.tryBuild(g, 1, 'refinery').ok); const R = g.ents.find(e => e.side === 1 && e.type === 'refinery'); R.built = true; R.progress = 1; R.hp = R.maxHp;
  sim.update(g, sim.TICK); assert.ok(hq.shielded);
  const ready = () => { const S = g.sides[0]; S.res.c = S.res.e = 99999; for (const k in S.ab) S.ab[k] = 0; for (const f of g.fog) f.vis.fill(1); };
  const h0 = hq.hp; ready(); assert.ok(sim.useAbility(g, 0, 'beam', hq.u - 60, hq.v, [1, 0]).ok); steps(g, A.delay + A.sweep + 0.2);
  assert.strictEqual(hq.hp, h0, 'shielded: untouched');
  sim.kill(g, R, 0); g.ents = g.ents.filter(e => e.hp > 0); sim.update(g, sim.TICK); assert.ok(!hq.shielded);
  ready(); assert.ok(sim.useAbility(g, 0, 'beam', hq.u - 60, hq.v, [1, 0]).ok); steps(g, A.delay + A.sweep + 0.2);
  assert.ok(h0 - hq.hp >= A.dmg * 0.99, `exposed: ${(h0 - hq.hp).toFixed(0)}`);
});
