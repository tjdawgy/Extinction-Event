// v3.36, v3.38: campaign mission 2, "Keeping Order" (src/sim/mission2.js, src/ui/mission2.js): the count from 200 to 0, a field's garrison, a raid, the push by
// number and by time, losing, capping the well, saving and continuing, what the player can build and train.
const test = require('node:test');
const assert = require('node:assert');
const { loadSim } = require('./load-sim');
const { findPlaywright, NARROW, openPage } = require('./browser-kit');
const sim = loadSim(), { M2, m2Game, m2Count, m2Field, m2Cap, UDEF, update, TICK } = sim;
const run = (g, s, stop) => { for (let i = 0; i < s * 60; i++) { update(g, TICK); if (stop && stop(g)) return true; g.events.length = 0; } return false; };
const reb = (g, f) => g.ents.filter(e => e.side === 1 && e.kind === 'u' && e.hp > 0 && (!f || f(e)));
const mine = g => g.ents.filter(e => e.side === 0 && e.hp > 0);
const kill = (g, es) => { for (const e of es) sim.damage(g, e, 1e6, 'cannon', 0); };
const safe = g => { for (const e of mine(g)) { e.hp = e.maxHp = 1e7; e.cd = 1e9; } };

test('200 people at the start, each death counted, down to 0; the last one dead: won, the match not over', () => {
  const g = m2Game(3); assert.strictEqual(m2Count(g), 200); assert.ok(m2Field(g) <= M2.max);
  safe(g); kill(g, [reb(g, e => e.type === 'rbhand')[0]]); run(g, 0.1); assert.strictEqual(m2Count(g), 199);
  const T = sim.spawnUnit(g, 1, 'rbtractor', 1300, 0); g.m2.pool.rbtractor--; assert.strictEqual(m2Count(g), 199); kill(g, [T]); run(g, 1.5);
  const after = m2Count(g); assert.ok(after <= 198 && after >= 196, 'the riders count while they live: ' + after);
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

test('the push: at 70 left, with all three fields his for 20 s, or at 10:00; everyone comes, the pipe rings once', () => {
  for (const how of ['number', 'fields', 'time']) {
    const g = m2Game(6); safe(g); let rings = 0;
    if (how === 'number') { g.m2.pool.rbhand = 0; g.m2.pool.rbrifle = 0; g.m2.pool.rbflame = 0; kill(g, reb(g).slice(0, 20)); while (m2Count(g) > 70) { if (g.m2.pool.rbtractor > 2) g.m2.pool.rbtractor--; else kill(g, [reb(g, e => e.type !== 'rbpost')[0]]); } } else { g.m2.next = 1e9; if (how === 'time') g.t = M2.push.at - 2; else { kill(g, reb(g, e => e.m2f !== undefined)); for (const F of g.m2.F) { const n = g.nodes[F.n]; n.owner = 0; n.prog = 100; } run(g, 17); assert.ok(!g.m2.push, 'not before 20 s'); } }
    run(g, how === 'fields' ? 30 : 26, x => { rings += x.events.filter(e => e.type === 'm2push').length; return false; });
    assert.ok(g.m2.push > 0 && (how === 'number' ? g.m2.push < 5 : how === 'fields' ? g.m2.push < 23 : g.m2.push >= M2.push.at), how); assert.strictEqual(rings, 1);
    assert.strictEqual(Object.values(g.m2.pool).reduce((a, b) => a + b, 0), 0, 'nobody left in the farm'); assert.ok(!reb(g, e => e.type === 'rbpost').length, 'nor on the posts');
    run(g, 14); assert.ok(reb(g).every(e => e.u < 1560), 'nobody stays behind');
  }
});

test('no time limit; the HQ lost: the match is over and lost', () => {
  const g = m2Game(7); safe(g); g.m2.next = 1e9; g.m2.push = 1; for (const e of reb(g)) e.po = null; g.t = 1900; run(g, 3); assert.ok(!g.over, 'nothing ends it at 30:00');
  const h = m2Game(8); kill(h, mine(h).filter(e => e !== h.sides[0].hq)); run(h, 0.2); h.sides[0].hq.shielded = false; kill(h, [h.sides[0].hq]); run(h, 1); assert.ok(h.over && h.winner !== 0);
});

test('the well: capped only once the last one is dead, and once', () => {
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

test('on the screen: cards, counter, its own save, Continue, the loss screen, the lines, the well', { skip: !findPlaywright() && 'playwright not installed' }, async () => {
  const b = await findPlaywright().chromium.launch(), { page, errors } = await openPage(b, { ...NARROW, width: 844, height: 390 }, {});
  try {
    await page.evaluate(() => { localStorage.setItem('colonyMobile.save', 'mine'); m2Start('again'); });
    const cards = t => page.evaluate(t => { document.querySelector(`.tabs [data-tab=${t}]`).click(); refreshUI(true); return [...document.querySelectorAll('#cards > *')].filter(e => e.offsetParent && e.dataset.type).map(e => e.dataset.type); }, t);
    assert.deepStrictEqual((await cards('build')).sort(), ['barracks', 'factory', 'habitat', 'reactor', 'refinery', 'turret']);
    for (const t of await cards('train')) assert.ok(['rifle', 'heavy', 'tank'].includes(t), t);
    assert.deepStrictEqual(await page.evaluate(() => [document.getElementById('vR').textContent, !!document.getElementById('rbN').offsetParent, !!document.getElementById('abil').offsetParent]), ['200', true, false]);
    // leaving: saved under its own key, the normal match's save untouched; Continue
    const r = await page.evaluate(() => { for (let i = 0; i < 600; i++) update(game, TICK); const t = game.t; pauseGame(); const s = localStorage.getItem('colonyMobile.save'), k = !!localStorage.getItem(M2_SAVE); m2Start('continue'); return { s, k, same: Math.abs(game.t - t) < 0.2 && game.t > 9 && !M2V.intro, tc: game.tc.join() }; });
    assert.deepStrictEqual(r, { s: 'mine', k: true, same: true, tc: 'oath,reb' });
    // the HQ lost
    await page.evaluate(() => { game.sides[0].hq.shielded = false; for (const e of game.ents) if (e.side === 0 && e.kind === 'b' && e !== game.sides[0].hq) { e.hp = 0; e.dead = true; } damage(game, game.sides[0].hq, 1e6, 'cannon', 1); });
    await page.waitForSelector('#bM2Again', { timeout: 6000 }); assert.strictEqual(await page.textContent('#box h1'), 'The HQ is lost'); assert.ok(await page.evaluate(() => !localStorage.getItem(M2_SAVE) && localStorage.getItem('colonyMobile.save') === 'mine'));
    await page.click('#bM2Again'); assert.ok(await page.evaluate(() => game.m2 && !game.over && game.t < 1 && !M2V.intro && !paused));
    // the first field: three lines, once each; the last rebel: Cap it, the button, the well
    await page.evaluate(() => { window.said = []; new MutationObserver(() => { const t = document.getElementById('m2r').textContent; if (t && said[said.length - 1] !== t) said.push(t); }).observe(document.getElementById('m2r'), { childList: true, subtree: true }); for (const e of game.ents) if (e.side === 1) { e.hp = 0; e.dead = true; } const n = game.nodes[game.m2.F[0].n]; n.owner = 0; n.prog = 100; });
    await page.waitForFunction(() => said.length === 3, null, { timeout: 20000 }).catch(async e => { throw new Error(JSON.stringify(await page.evaluate(() => [said, game.m2.said, M2V.q.length, M2V.cd, M2V.cur, game.t, paused, running, game.over, game.nodes[game.m2.F[0].n].owner, M2V.left]))); });
    await page.evaluate(() => { for (const t in game.m2.pool) game.m2.pool[t] = 0; for (const e of game.ents) if (e.side === 1) { e.hp = 0; e.dead = true; } });
    await page.waitForSelector('#m2c:not(.hide)', { timeout: 20000 });
    assert.deepStrictEqual(await page.evaluate(() => said), ['Soldier: They\'re growing tomatoes up here.', 'Dunn: Any good?', 'Soldier: Yeah.', 'Dravec: Cap it.']);
    await page.waitForTimeout(1500); await page.click('#m2c');
    assert.deepStrictEqual(await page.evaluate(() => [game.m2.cap > 0, !!localStorage.getItem(M2_SAVE), JSON.parse(localStorage.getItem('ga-camp')).m2.done, document.getElementById('ov').classList.contains('hide')]), [true, false, 1, true]);
    assert.deepStrictEqual(errors, []);
  } finally { await b.close(); }
});
