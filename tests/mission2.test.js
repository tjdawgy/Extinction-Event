// v3.36, v3.38, v3.39: campaign mission 2, "Keeping Order" (src/sim/mission2.js, src/ui/mission2.js): the count from 200 to 0, a field's garrison, a raid, the push by
// number and by time, losing, the barn, the home guard, capping the drill, saving and continuing, what the player can build and train.
const test = require('node:test');
const assert = require('node:assert');
const { loadSim } = require('./load-sim');
const { findPlaywright, NARROW, openPage } = require('./browser-kit');
const sim = loadSim(), { M2, m2Game, m2Join, m2Barn, m2Left, m2Count, m2Field, m2Cap, UDEF, update, TICK } = sim;
const run = (g, s, stop) => { for (let i = 0; i < s * 60; i++) { update(g, TICK); if (stop && stop(g)) return true; g.events.length = 0; } return false; };
const reb = (g, f) => g.ents.filter(e => e.side === 1 && e.kind === 'u' && e.hp > 0 && (!f || f(e)));
const mine = g => g.ents.filter(e => e.side === 0 && e.hp > 0);
const kill = (g, es) => { for (const e of es) sim.damage(g, e, 1e6, 'cannon', 0); };
const home = g => reb(g, e => e.m2h), barn = g => g.ents.find(e => e.type === 'rbbarn'), dist = e => Math.hypot(e.u - e.m2s[0], e.v - e.m2s[1]);
const safe = g => { for (const e of mine(g)) { e.hp = e.maxHp = 1e7; e.cd = 1e9; } };

test('200 people, 4 more Riflemen for the push and a home guard of 30 at the start, each death counted, down to 0; the last one dead: won, the match not over', () => {
  const g = m2Game(3); assert.strictEqual(m2Count(g), 234); assert.strictEqual(m2Join(g), 200); assert.ok(m2Field(g) - home(g).length <= M2.max);
  safe(g); kill(g, [reb(g, e => e.type === 'rbhand')[0]]); run(g, 0.1); assert.strictEqual(m2Count(g), 233);
  const T = sim.spawnUnit(g, 1, 'rbtractor', 1300, 0); g.m2.pool.rbtractor--; assert.strictEqual(m2Count(g), 233); kill(g, [T]); run(g, 1.5);
  const after = m2Count(g); assert.ok(after <= 232 && after >= 230, 'the riders count while they live: ' + after);
  let last = after; for (let i = 0; i < 1400 && !g.m2.won; i++) { kill(g, reb(g)); run(g, 0.5); const n = m2Count(g); assert.ok(n <= last, `never up (${last} to ${n})`); last = n; }
  assert.strictEqual(m2Count(g), 0); assert.ok(g.m2.won > 0 && !g.over);
});

test('a field: its garrison behind the sandbags, 30% less from guns; it falls and the last ones run home', () => {
  const g = m2Game(4), F = g.m2.F.find(f => f.k === 'west'), G = () => reb(g, e => e.m2f === F.n); safe(g);
  assert.deepStrictEqual(g.m2.F.map(f => [f.k, reb(g, e => e.m2f === f.n).length]), [['west', 14], ['centre', 20], ['east', 25]]); assert.strictEqual(g.nodes.length, 3);
  for (const f of g.m2.F) { const A = reb(g, e => e.m2f === f.n); for (const a of A) for (const b of A) if (a !== b) assert.ok(Math.hypot(a.u - b.u, a.v - b.v) > 20, 'each one can be seen'); assert.ok(A.every(e => e.u > f.bu), 'behind the sandbags'); }
  const e = G().find(x => x.type === 'rbrifle'); assert.ok(sim.m2Cover(g, e, 'rifle')); e.hp = e.maxHp = 1000; sim.damage(g, e, 100, 'rifle', 0); const in1 = 1000 - e.hp; e.u += 400; e.hp = 1000; sim.damage(g, e, 100, 'rifle', 0); const out = 1000 - e.hp; e.u -= 400;
  assert.ok(Math.abs(in1 / out - 0.7) < 0.02, `${in1} / ${out}`);
  const before = m2Count(g); kill(g, G().slice(0, 10)); run(g, 1); assert.ok(F.fell > 0); assert.strictEqual(before - m2Count(g), 10); assert.ok(g.m2.up === 1 && g.m2.next <= g.t + M2.raid.soon, 'the next raid sooner and bigger');
  const r = reb(g, x => x.m2x); assert.strictEqual(r.length, 4); const u0 = r.map(x => x.u); run(g, 4); assert.ok(r.every((x, i) => x.u > u0[i] + 40), 'running for the farm');
});

test('raids: none in the first 90 s, then mixed, together, bigger each time', () => {
  const g = m2Game(5); safe(g); run(g, 89); assert.strictEqual(g.m2.raids, 0);
  run(g, 2); assert.strictEqual(g.m2.raids, 1); const R = reb(g, e => e.m2r === 2); assert.strictEqual(R.length, 7); assert.ok(new Set(R.map(e => e.type)).size > 1);
  run(g, 9); const us = R.filter(e => e.hp > 0).map(e => e.u); assert.ok(Math.max(...us) - Math.min(...us) < 260, 'a pack: ' + us.map(Math.round));
  const n = l => l.reduce((a, b, i) => a + b * [1, 1, 1, 2, 3][i], 0); M2.raid.list.reduce((a, l) => { assert.ok(n(l) >= a); return n(l); }, 0); assert.deepStrictEqual([n(M2.raid.list[0]), n(M2.raid.list.at(-1))], [7, 24]);
});

test('on a march no rebel stops before the fight starts; the push is a wave, over 300 deep and as wide as the lane', () => {
  for (const how of ['raids', 'push']) {
    const g = m2Game(5), last = new Map(); safe(g); if (how === 'push') { g.m2.next = 1e9; g.t = M2.push.at - 2; }
    let seen = 0, deep = 0, wide = 0;
    for (let i = 0; i < 60 * (how === 'push' ? 40 : 260); i++) {
      update(g, TICK); g.events.length = 0;
      for (const e of reb(g, e => e.m2r)) {
        const R = g.m2.R.find(r => r.id === e.m2r), p = last.get(e.id); last.set(e.id, e.u);
        if (!e.m2v || R.free || e.tgt || p === undefined || e.u > 1680) continue; // m2v: it has its order; tgt: it shoots, the fight is on
        seen++; assert.ok((p - e.u) / TICK > R.sp * 0.9, `${how}: a ${e.type} at ${e.u | 0}, ${e.v | 0} stops at ${g.t.toFixed(1)} s`);
      }
      const W = how === 'push' ? reb(g, e => e.m2r === 1 && e.m2b !== undefined) : []; if (g.m2.push && !g.m2.q.length && !deep) { const u = W.map(e => e.u), v = W.map(e => e.v); deep = Math.max(...u) - Math.min(...u); wide = Math.max(...v) - Math.min(...v); }
    }
    assert.ok(seen > 5000, how); if (how === 'push') assert.ok(deep >= 300 && wide >= 200, `${deep} deep, ${wide} wide`);
  }
});

test('the push: at 70 left, with all three fields his for 20 s, or at 10:00; everyone but the guard and the posts comes, the pipe rings once', () => {
  for (const how of ['number', 'fields', 'time']) {
    const g = m2Game(6); safe(g); let rings = 0;
    if (how === 'number') { g.m2.pool.rbhand = 0; g.m2.pool.rbrifle = 0; g.m2.pool.rbflame = 0; kill(g, reb(g, e => !e.m2h && e.type !== 'rbpost' && e.type !== 'rbbarn').slice(0, 20)); while (m2Join(g) > 70) { if (g.m2.pool.rbtractor > 2) g.m2.pool.rbtractor--; else kill(g, [reb(g, e => !e.m2h && e.type !== 'rbpost' && e.type !== 'rbbarn')[0]]); } } else { g.m2.next = 1e9; if (how === 'time') g.t = M2.push.at - 2; else { kill(g, reb(g, e => e.m2f !== undefined)); for (const F of g.m2.F) { const n = g.nodes[F.n]; n.owner = 0; n.prog = 100; } run(g, 17); assert.ok(!g.m2.push, 'not before 20 s'); } }
    run(g, how === 'fields' ? 30 : 26, x => { rings += x.events.filter(e => e.type === 'm2push').length; return false; });
    assert.ok(g.m2.push > 0 && (how === 'number' ? g.m2.push < 5 : how === 'fields' ? g.m2.push < 23 : g.m2.push >= M2.push.at), how); assert.strictEqual(rings, 1);
    assert.strictEqual(Object.values(g.m2.pool).reduce((a, b) => a + b, 0), 0, 'nobody left in the farm'); assert.strictEqual(reb(g, e => e.type === 'rbpost').length, 2, 'the crews stay up'); assert.strictEqual(home(g).length, 30);
    run(g, 14); assert.ok(reb(g, e => !e.m2h && e.type !== 'rbbarn').every(e => e.u < 1560), 'nobody stays behind'); assert.ok(home(g).every(e => dist(e) < 30), 'the home guard does');
  }
});

test('the push is as strong and as quick as in v3.38: 200 people, the same machines, the same pace', () => {
  const g = m2Game(6); safe(g); g.m2.next = 1e9; g.t = M2.push.at - 1; run(g, 2, x => x.m2.push > 0); const n = {}; for (const q of g.m2.q) n[q[1]] = (n[q[1]] || 0) + 1; for (const e of reb(g, e => e.m2r === 1)) n[e.type] = (n[e.type] || 0) + 1;
  // everyone in the farm at 10:00 (v3.38: 56 Riflemen in the pool and the posts' 4 from above), the garrisons on the field join as it passes
  assert.deepStrictEqual(n, { rbhand: 46, rbrifle: 30, rbflame: 9, rbtruck: 13, rbtractor: 10 }); assert.strictEqual(m2Join(g), 200);
  assert.strictEqual(g.m2.R.find(r => r.id === 1).sp, Math.min(...['rbhand', 'rbrifle', 'rbflame', 'rbtruck', 'rbtractor'].map(t => UDEF[t].speed)));
});

test('the barn: unarmed, nobody in it; damaged before the push it starts the push; a raid walks past it', () => {
  const g = m2Game(12), B = barn(g); safe(g); assert.strictEqual(M2.people.rbbarn, 0); assert.strictEqual(UDEF.rbbarn.range, 0); assert.ok(!UDEF.rbbarn.weapon); assert.strictEqual(UDEF.rbbarn.armor, UDEF.rbpost.armor);
  run(g, 20); assert.ok(!g.m2.push); sim.damage(g, B, 30, 'rifle', 0); run(g, 0.5); assert.ok(g.m2.push > 0, 'the push starts at once'); const at = [B.u, B.v]; run(g, 30); assert.deepStrictEqual([B.u, B.v], at, 'nobody shoves it');
  const h = m2Game(13); h.ents = h.ents.filter(e => e.side !== 1 || e.type === 'rbbarn'); for (const t in h.m2.pool) h.m2.pool[t] = 0; const A = mine(h).filter(e => e.kind === 'u'); A.forEach((e, i) => { e.u = 1420 + i * 9; e.v = (i % 3) * 20; }); run(h, 0.1); sim.command(h, 0, A.map(e => e.id), 'target', barn(h).id);
  run(h, 60); assert.ok(h.m2.barn.st, 'foot soldiers reach it from the lane and bring it down');
});

test('won only when every rebel is dead and the barn is down, in either order; the counter says Barn', () => {
  const clear = g => { for (const t in g.m2.pool) g.m2.pool[t] = 0; g.m2.q = []; for (let i = 0; i < 4; i++) { kill(g, reb(g, e => e.type !== 'rbbarn')); run(g, 1); } };
  const g = m2Game(14); safe(g); clear(g); assert.strictEqual(m2Count(g), 0); assert.ok(!g.m2.won); assert.strictEqual(m2Left(g), 'Barn'); assert.ok(!m2Cap(g)); assert.ok(m2Barn(g) > 0);
  kill(g, [barn(g)]); run(g, 1); assert.ok(g.m2.won > 0); assert.strictEqual(m2Left(g), 0);
  const h = m2Game(15); safe(h); kill(h, [barn(h)]); run(h, 1); assert.ok(h.m2.barn.st && !h.m2.won); assert.ok(m2Left(h) > 200); clear(h); assert.ok(h.m2.won > 0);
});

test('the home guard: 30 at the barn and the drill, each to be seen; never in a raid or the push; fights near the farm, not further, and walks back', () => {
  const g = m2Game(16), H = home(g); safe(g); const n = {}; for (const e of H) n[e.type] = (n[e.type] || 0) + 1; assert.deepStrictEqual(n, { rbrifle: 14, rbflame: 4, rbhand: 12 });
  for (const a of H) for (const b of H) if (a !== b) assert.ok(Math.hypot(a.u - b.u, a.v - b.v) > 30, 'each one can be seen');
  assert.strictEqual(H.filter(e => Math.abs(e.u - M2.barn[0]) < 110).length, 15, 'half before the barn');
  run(g, 200); assert.ok(g.m2.raids >= 2); assert.ok(H.every(e => e.hp > 0 && !e.m2r && dist(e) < 30), 'home through the raids');
  // someone near the drill: they go for him; he is gone: back to their places
  g.m2.next = 1e9; const e = sim.spawnUnit(g, 0, 'rifle', 1330, 40); e.hp = e.maxHp = 1e7; e.cd = 1e9; sim.command(g, 0, [e.id], 'hold'); let far = 0; run(g, 10, () => { far = Math.max(far, ...H.map(dist)); return false; }); assert.ok(H.some(x => x.tgt === e.id || dist(x) > 30), 'they fight'); assert.ok(far <= M2.home.r + 30, 'not further than that: ' + far);
  e.hp = 0; e.dead = true; run(g, 25); assert.ok(H.every(x => dist(x) < 30), 'home again');
  // shot from out of reach: nobody stands and takes it
  const x = H.reduce((a, b) => a.u < b.u ? a : b), s = sim.spawnUnit(g, 0, 'tank', x.u - 330, 0); s.hp = s.maxHp = 1e7; s.cd = 1e9; sim.command(g, 0, [s.id], 'hold'); x.hp = x.maxHp = 1e6; const u0 = x.u; let moved = 0;
  run(g, 8, () => { if (g.m2.k % 30 === 0) sim.damage(g, x, 1, 'rifle', 0); moved = Math.max(moved, Math.abs(x.u - u0)); return false; }); assert.ok(moved > 40, 'moved ' + moved); assert.ok(home(g).length === 30);
});

test('no shooting at the start (v3.40): an idle player loses nothing in the first 60 s and nobody walks off; a garrison fights who passes the line, and back when attacked', () => {
  const rb = sim.MAP.bases[0], safeU = M2.calm; for (const p of [rb.rally, rb.sigPad, ...rb.pads]) assert.ok(p[0] + 32 < safeU, 'inside the safe ground: ' + p);
  const g = m2Game(21), A = mine(g), at = A.map(e => [e.u, e.v]); run(g, 60, () => { for (const e of A) assert.ok(e.hp === e.maxHp && !(e.lastHurt > 0), 'nobody hurt'); return false; });
  A.forEach((e, i) => assert.ok(Math.hypot(e.u - at[i][0], e.v - at[i][1]) < 30, 'nobody walks off'));
  const S = m2Game(22), west = reb(S, e => e.m2f === S.m2.F[0].n), M = mine(S).filter(e => e.kind === 'u'); S.m2.next = 1e9; for (const e of mine(S)) e.hp = e.maxHp = 1e6;
  for (const e of M.slice(1)) { e.hp = 0; e.dead = true; } const x = M[0]; x.cd = 1e9; const put = u => { x.u = u; x.v = 0; sim.command(S, 0, [x.id], 'hold'); };
  put(safeU - 2); run(S, 8); assert.ok(!(x.lastHurt > 0), 'at the line: left alone'); put(safeU + 15); run(S, 8); assert.ok(x.lastHurt > 0, 'past it: shot at');
  put(safeU - 30); run(S, 3); const t0 = S.t; run(S, 8); assert.ok(x.lastHurt < t0, 'behind it again: left alone');
  // someone of that garrison is hit from the safe ground: they shoot back, for M2.wake s, and only that garrison
  sim.damage(S, west[0], 5, 'rifle', 0, x); const t1 = S.t; run(S, 4); assert.ok(x.lastHurt > t1, 'attacked: they fight back'); run(S, M2.wake + 4); const t2 = S.t; run(S, 8); assert.ok(x.lastHurt < t2, 'quiet again'); assert.ok(west.every(e => e.hp <= 0 || Math.hypot(e.u - e.m2s[0], e.v - e.m2s[1]) < 40), 'back in their places');
  sim.damage(S, reb(S, e => e.m2f === S.m2.F[1].n)[0], 5, 'rifle', 0, x); const t3 = S.t; run(S, 4); assert.ok(x.lastHurt < t3, 'another garrison\'s fight is not theirs');
});

test('no time limit; the HQ lost: the match is over and lost', () => {
  const g = m2Game(7); safe(g); g.m2.next = 1e9; g.m2.push = 1; for (const e of reb(g)) e.po = null; g.t = 1900; run(g, 3); assert.ok(!g.over, 'nothing ends it at 30:00');
  const h = m2Game(8); kill(h, mine(h).filter(e => e !== h.sides[0].hq)); run(h, 0.2); h.sides[0].hq.shielded = false; kill(h, [h.sides[0].hq]); run(h, 1); assert.ok(h.over && h.winner !== 0);
});

test('the drill: capped only once the last one is dead, and once', () => {
  const g = m2Game(9); assert.ok(!m2Cap(g)); for (const t in g.m2.pool) g.m2.pool[t] = 0; safe(g); for (let i = 0; i < 4; i++) { kill(g, reb(g)); run(g, 1); } /* the two on a watch post jump off when it falls */ assert.ok(g.m2.won); run(g, 1); assert.ok(!g.over);
  assert.ok(m2Cap(g)); const t = g.m2.cap; run(g, 1); assert.ok(!m2Cap(g)); assert.strictEqual(g.m2.cap, t);
});

test('saved in the middle of a raid and continued: the same battle', () => {
  const g = m2Game(10); run(g, 100); const s = sim.serialize(g), h = sim.deserialize(s);
  assert.strictEqual(m2Count(h), m2Count(g)); assert.deepStrictEqual(h.m2.pool, g.m2.pool); assert.ok(h.noStorm && !h.ents.includes(h.sides[1].hq));
  run(h, 80); assert.ok(h.m2.raids >= 2 && !h.over);
  const n = sim.newGame('normal', { seed: 1 }); assert.ok(!n.m2 && !/"m2"/.test(sim.serialize(n)), 'a normal match knows nothing of it');
});

test('only the mission\'s buildings and units, no upgrades, no abilities', () => {
  const g = m2Game(11), A = g.sides[0]; A.res.c = A.res.e = 9999;
  for (const t of ['refinery', 'factory', 'turret']) assert.ok(sim.tryBuild(g, 0, t).ok, t);
  for (const t of ['techlab', 'sigA', 'sigB']) assert.ok(!sim.tryBuild(g, 0, t).ok, t);
  for (const e of mine(g)) if (e.kind === 'b') { e.built = true; e.progress = 1; }
  assert.deepStrictEqual(sim.UNIT_ORDER.filter(t => sim.canTrain(g, 0, t)).sort(), [...M2.train].sort());
  assert.ok(!sim.tryUpgrade(g, 0, mine(g).find(e => e.type === 'barracks')).ok);
});

test('on the screen: cards, counter, its own save, Continue, the loss screen, the haze, an old save, the lines, the barn, the drill', { skip: !findPlaywright() && 'playwright not installed' }, async () => {
  const b = await findPlaywright().chromium.launch(), { page, errors } = await openPage(b, { ...NARROW, width: 844, height: 390 }, {});
  try {
    await page.evaluate(() => { localStorage.setItem('colonyMobile.save', 'mine'); m2Start('again'); });
    const cards = t => page.evaluate(t => { document.querySelector(`.tabs [data-tab=${t}]`).click(); refreshUI(true); return [...document.querySelectorAll('#cards > *')].filter(e => e.offsetParent && e.dataset.type).map(e => e.dataset.type); }, t);
    assert.deepStrictEqual((await cards('build')).sort(), ['barracks', 'factory', 'habitat', 'reactor', 'refinery', 'turret']);
    for (const t of await cards('train')) assert.ok(['rifle', 'heavy', 'tank'].includes(t), t);
    assert.deepStrictEqual(await page.evaluate(() => [document.getElementById('vR').textContent, !!document.getElementById('rbN').offsetParent, !!document.getElementById('abil').offsetParent]), ['234', true, false]);
    // leaving: saved under its own key, the normal match's save untouched; Continue
    const r = await page.evaluate(() => { for (let i = 0; i < 600; i++) update(game, TICK); const t = game.t; pauseGame(); const s = localStorage.getItem('colonyMobile.save'), k = !!localStorage.getItem(M2_SAVE); m2Start('continue'); return { s, k, same: Math.abs(game.t - t) < 0.2 && game.t > 9 && !M2V.intro, tc: game.tc.join() }; });
    assert.deepStrictEqual(r, { s: 'mine', k: true, same: true, tc: 'oath,reb' });
    // the haze is drawn (v3.40); a tap on the barn (nothing selected): its card; a battle saved by an older version is not continued: a new one, no error
    assert.deepStrictEqual(await page.evaluate(() => { HAZE.writes = 0; HAZE.F = null; render(ctx, game, 1, null, -1); drawMinimap(document.createElement('canvas').getContext('2d'), game, 300, 24); return [HAZE.writes > 0, hazeOn(game), nodeKnown(game)[game.m2.F[2].n][0]]; }), [true, true, null]);
    assert.deepStrictEqual(await page.evaluate(() => { selClear(); cam.x = 1500; clampCam(); const B = game.ents.find(e => e.type === 'rbbarn'), w = P(B.u, B.v), x = (w.x + 30 - cam.x) * V.S + V.cw / 2, y = (w.y - 40 - YB()) * V.S + V.A; ctlFieldTap(x, y); const a = [$('infoName').textContent, !$('info').classList.contains('hide')]; hideInfo(); selAll(); ctlFieldTap(x, y); const o = myUnits()[0].po; return [...a, o.o === 'target' || o.o === 'attack']; }), ['The barn', true, true]);
    assert.deepStrictEqual(await page.evaluate(() => { const o = JSON.parse(localStorage.getItem(M2_SAVE)); delete o.m2.v; delete o.m2.barn; o.ents = o.ents.filter(e => e.type !== 'rbbarn' && !e.m2h); localStorage.setItem(M2_SAVE, JSON.stringify(o)); m2Start('continue'); return [game.t < 1, m2Count(game), game.m2.v === M2.v]; }), [true, 234, true]);
    // the HQ lost
    await page.evaluate(() => { game.sides[0].hq.shielded = false; for (const e of game.ents) if (e.side === 0 && e.kind === 'b' && e !== game.sides[0].hq) { e.hp = 0; e.dead = true; } damage(game, game.sides[0].hq, 1e6, 'cannon', 1); });
    await page.waitForSelector('#bM2Again', { timeout: 6000 }); assert.strictEqual(await page.textContent('#box h1'), 'The HQ is lost'); assert.ok(await page.evaluate(() => !localStorage.getItem(M2_SAVE) && localStorage.getItem('colonyMobile.save') === 'mine'));
    await page.click('#bM2Again'); assert.ok(await page.evaluate(() => game.m2 && !game.over && game.t < 1 && !M2V.intro && !paused));
    // the first field: three lines, once each; the last rebel: the counter says Barn; the barn down: Cap it, the button, the drill
    await page.evaluate(() => { window.said = []; new MutationObserver(() => { const t = document.getElementById('m2r').textContent; if (t && said[said.length - 1] !== t) said.push(t); }).observe(document.getElementById('m2r'), { childList: true, subtree: true }); for (const e of game.ents) if (e.side === 1 && e.type !== 'rbbarn') { e.hp = 0; e.dead = true; } const n = game.nodes[game.m2.F[0].n]; n.owner = 0; n.prog = 100; });
    await page.waitForFunction(() => said.length === 3, null, { timeout: 20000 }).catch(async e => { throw new Error(JSON.stringify(await page.evaluate(() => [said, game.m2.said, M2V.q.length, M2V.cd, M2V.cur, game.t, paused, running, game.over, game.nodes[game.m2.F[0].n].owner, M2V.left]))); });
    await page.evaluate(() => { const e = myUnits()[0]; e.u = 1330; e.v = 0; e.hp = e.maxHp = 1e7; }); await page.waitForFunction(() => said.length === 5, null, { timeout: 20000 }); // the drill, seen for the first time
    await page.evaluate(() => { for (const t in game.m2.pool) game.m2.pool[t] = 0; game.m2.q = []; for (const e of game.ents) if (e.side === 1 && e.type !== 'rbbarn') { e.hp = 0; e.dead = true; } });
    await page.waitForFunction(() => document.getElementById('vR').textContent === 'Barn', null, { timeout: 8000 });
    await page.evaluate(() => { for (const e of game.ents) if (e.side === 1) { e.hp = 0; e.dead = true; } });
    await page.waitForSelector('#m2c:not(.hide)', { timeout: 20000 });
    assert.deepStrictEqual(await page.evaluate(() => said), ['Soldier: They\'re growing tomatoes up here.', 'Dunn: Any good?', 'Soldier: Yeah.', 'Soldier: That\'s a drill.', 'Dunn: They found ice.', 'Dravec: Cap it.']);
    assert.strictEqual(await page.textContent('#m2c'), 'Cap the drill'); await page.waitForTimeout(1500); assert.ok(await page.evaluate(() => { const r = $('m2c').getBoundingClientRect(), d = P(...M2A.drill), x = (d.x - cam.x) * V.S + V.cw / 2, y = k => (d.y - M2A.top * k - YB()) * V.S + V.A; return r.left >= 0 && r.right <= innerWidth && (r.right < x - 10 * V.S || r.left > x + 10 * V.S) && r.top + r.height / 2 > y(1) && r.top + r.height / 2 < y(0.5); }), 'beside the drill, level with its upper half'); await page.click('#m2c');
    assert.deepStrictEqual(await page.evaluate(() => [game.m2.cap > 0, !!localStorage.getItem(M2_SAVE), JSON.parse(localStorage.getItem('ga-camp')).m2.done, document.getElementById('ov').classList.contains('hide')]), [true, false, 1, true]);
    assert.deepStrictEqual(errors, []);
  } finally { await b.close(); }
});
