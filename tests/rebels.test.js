// v3.33: the Mars rebels (src/sim/rebels.js): five units of their own fac, for campaign mission 2. Each moves, fights and dies; the
// burning patch hurts only enemies on the ground, and ends; the Tractor's strip, its riders and the two who jump off; they never show up
// in a normal match's menus, the Codex or the AI; save and load with them on the field.
const test = require('node:test');
const assert = require('node:assert');
const { loadSim } = require('./load-sim');
const { findPlaywright, NARROW, openPage } = require('./browser-kit');
const sim = loadSim(), { UDEF, RBU, RBF, RBR } = sim;
const field = (seed = 7) => sim.rangeGame({ seed });
const steps = (g, s, each) => { for (let i = 0; i < s * 60; i++) { sim.rangeStep(g); if (each && each(g)) return g.t; } return null; };
const alive = (g, side, t) => g.ents.filter(e => e.side === side && e.hp > 0 && (!t || e.type === t));
const calm = e => { e.cd = 1e9; return e; }; // never fires

test('the five units and their numbers (v3.36)', () => {
  const want = { rbhand: [45, 'light', 4, 0.9, 20, 46, 25], rbrifle: [40, 'light', 6, 1.9, 185, 34, 40], rbflame: [40, 'light', 6, 3.0, 130, 36, 65], rbtruck: [150, 'vehicle', 3, 0.3, 150, 62, 130], rbtractor: [550, 'vehicle', 24, 1.8, 26, 30, 260] };
  assert.deepStrictEqual(RBU, Object.keys(want));
  for (const t of RBU) { const d = UDEF[t]; assert.deepStrictEqual([d.hp, d.armor, d.dmg, d.cd, d.range, d.speed, d.cost.c], want[t], t); assert.strictEqual(d.fac, 'rebels'); assert.ok(d.noTrain && d.noCap); }
  assert.deepStrictEqual(RBU.filter(t => UDEF[t].hitsAir), ['rbrifle', 'rbtruck']);
});

test('each one moves, fights and dies', () => {
  for (const t of RBU) {
    const g = field(), r = sim.rangeUnit(g, 1, t, 900, 0), m = calm(sim.rangeUnit(g, 0, 'heavy', 620, 0)); m.hp = m.maxHp = 4000;
    sim.rangeMode(g, 1, 'attack');
    steps(g, 14);
    assert.ok(r.u < 890, `${t} moved (${r.u})`); assert.ok(m.hp < 4000, `${t} hurt its target`);
    sim.damage(g, r, 1e5, 'cannon', 0); assert.ok(r.dead, `${t} died`); steps(g, 0.1); assert.ok(!g.ents.includes(r));
  }
});

test('the Rifleman and the Gun Truck hit aircraft; the others never do', () => {
  for (const t of RBU) {
    const g = field(), a = calm(sim.rangeUnit(g, 0, 'aircraft', 760, 0)); a.hp = a.maxHp = 5000; a.msl = 0;
    const r = sim.rangeUnit(g, 1, t, 860, 0); sim.rangeMode(g, 1, 'attack'); steps(g, 5);
    assert.strictEqual(a.hp < 5000, ['rbrifle', 'rbtruck', 'rbtractor'].includes(t), t); // (the Tractor: its riders' rifles)
  }
});

test('the Gun Truck fires while it drives, on a Move too, and holds its fire on a Retreat', () => {
  const g = field(), m = calm(sim.rangeUnit(g, 0, 'heavy', 800, 60)); m.hp = m.maxHp = 9000;
  const r = sim.rangeUnit(g, 1, 'rbtruck', 920, 0); g.sides[1].manual = true; g.sides[0].manual = true;
  sim.command(g, 1, [r.id], 'go', 620, 0);
  let shots = 0, still = 0, last = r.u; steps(g, 3, () => { shots = Math.max(shots, 9000 - m.hp); if (Math.abs(r.u - last) < 0.2) still++; last = r.u; });
  assert.ok(shots > 8, `hurt it on the way (${shots})`); assert.ok(still < 3, `never stopped (${still} ticks)`); assert.ok(r.u < 760, 'drove past');
  const h = field(), n = calm(sim.rangeUnit(h, 0, 'heavy', 1000, 20)); const q = sim.rangeUnit(h, 1, 'rbtruck', 940, 0); h.sides[1].manual = h.sides[0].manual = true;
  sim.command(h, 1, [q.id], 'retreat'); steps(h, 1); assert.strictEqual(n.hp, n.maxHp);
});

test('the burning patch: enemies on the ground only, at most two a thrower, and it ends', () => {
  const g = field(), thr = sim.rangeUnit(g, 1, 'rbflame', 900, 0); g.sides[0].manual = g.sides[1].manual = true;
  const foe = calm(sim.rangeUnit(g, 0, 'heavy', 790, 0)); foe.hp = foe.maxHp = 9000;
  assert.ok(steps(g, 6, () => g.acid.length > 0), 'a bottle landed');
  const a = g.acid[0]; assert.strictEqual(a.kind, 'rbfire'); assert.strictEqual(a.side, 1); assert.strictEqual(a.own, thr.id);
  calm(thr); foe.hp = 9000; foe.u = foe.holdU = a.u; foe.v = foe.holdV = a.v;
  const near = calm(sim.rangeUnit(g, 0, 'rifle', a.u + RBF.r + 25, a.v)), own = calm(sim.rangeUnit(g, 1, 'rbhand', a.u - 24, a.v)), air = calm(sim.rangeUnit(g, 0, 'aircraft', a.u, a.v));
  for (const e of [near, own, air]) e.hp = e.maxHp = 900;
  foe.u = foe.holdU = a.u; foe.v = foe.holdV = a.v;
  const t0 = g.t; steps(g, 1); const hurt = 9000 - foe.hp; assert.ok(Math.abs(hurt - RBF.dps) < 1.2, `about ${RBF.dps} a second (${hurt})`);
  const end = steps(g, 8, () => g.acid.length === 0); assert.ok(end, 'it went out'); assert.ok(Math.abs(end - a.t0 - RBF.life) < 0.1, `after ${RBF.life} s`);
  assert.deepStrictEqual([near.hp, own.hp, air.hp], [900, 900, 900], 'outside it, its own side and aircraft unhurt');
  const h0 = foe.hp; steps(g, 1); assert.strictEqual(foe.hp, h0, 'nothing once it is out');
  let most = 0; thr.cd = 0; steps(g, 12, () => { thr.cd = Math.min(thr.cd, 0.4); most = Math.max(most, g.acid.length); return false; }); assert.strictEqual(most, RBF.max);
});

test('the Tractor: the blade hits a short strip ahead for half', () => {
  const g = field(), T = sim.rangeUnit(g, 1, 'rbtractor', 800, 0); T.rd = [1e9, 1e9]; g.sides[0].manual = true;
  const at = (u, v, s = 0) => { const e = calm(sim.rangeUnit(g, s, 'rbhand', u, v)); e.hp = e.maxHp = 900; return e; };
  const first = at(778, 0), back = at(762, 6), far = at(700, 0), side = at(778, 70), behind = at(830, 0), own = at(764, -8, 1);
  T.cd = 0; sim.update(g, 1 / 60); // one tick: the blow
  const d = UDEF.rbtractor.dmg, mul = (900 - first.hp) / d; assert.ok(mul > 0, 'the first one is hit');
  assert.ok(Math.abs((900 - back.hp) - d * RBR.half * mul) < 0.01, `half for the one behind it (${900 - back.hp})`);
  assert.deepStrictEqual([far.hp, side.hp, behind.hp, own.hp], [900, 900, 900, 900]);
});

test('the Tractor: two rifles on top while it drives, and the two jump off as Riflemen when it is destroyed', () => {
  const g = field(), m = calm(sim.rangeUnit(g, 0, 'heavy', 600, 0)); m.hp = m.maxHp = 9000;
  const T = sim.rangeUnit(g, 1, 'rbtractor', 800, 0); sim.rangeMode(g, 1, 'attack');
  assert.ok(steps(g, 6, () => m.hp < 9000)); assert.ok(T.moving && Math.abs(T.u - m.u) > 60, `shot from ${Math.round(T.u - m.u)} away, still driving`);
  const seen = new Set(); steps(g, 2, () => { for (const p of g.projs) if (p.weapon === 'rbrifle') seen.add(Math.round(p.z)); });
  sim.damage(g, T, 1e5, 'cannon', 0); steps(g, 0.02);
  const two = alive(g, 1, 'rbrifle'); assert.strictEqual(two.length, 2); assert.ok(two.every(e => Math.abs(e.u - T.u) < 60 && e.hp === UDEF.rbrifle.hp));
  calm(m); m.hp = 9000; steps(g, 5); assert.ok(m.hp < 9000, 'they keep fighting'); assert.strictEqual(alive(g, 1).length, 2, 'two, once');
});

test('never in a normal match: factions, training groups and the AI know nothing of them', () => {
  assert.ok(!('rebels' in sim.FACTIONS));
  for (const G of Object.values(sim.UGROUPS)) for (const t of RBU) assert.ok(!JSON.stringify(G).includes(`"${t}"`), t);
  const g = sim.newGame('hard', { seed: 5, factions: ['lastfist', 'bloomhost'] });
  for (let i = 0; i < 60 * 300 && !g.over; i++) sim.update(g, 1 / 60);
  assert.ok(g.ents.length > 10 && !g.ents.some(e => RBU.includes(e.type)) && !('rbq' in g));
  for (const b of Object.values(sim.BDEFS)) assert.ok(!/"rb(hand|rifle|flame|truck|tractor)"/.test(JSON.stringify(b)));
});

test('save and load with rebels on the field: the same fight goes on', () => {
  const g = sim.newGame('normal', { seed: 11, factions: ['lastfist', 'axiarchs'] });
  for (const [t, u, v] of [['rbhand', 900, 0], ['rbrifle', 940, 20], ['rbflame', 900, -20], ['rbtruck', 960, 40], ['rbtractor', 900, -40]]) { const r = sim.spawnUnit(g, 1, t, u, v); r.hp = r.maxHp = 400; }
  for (let i = 0; i < 4; i++) { const h = sim.spawnUnit(g, 0, 'heavy', 790, -30 + i * 20); h.hp = h.maxHp = 900; }
  g.sides[1].aiT = 1e9; g.sides[1].stance = 'attack'; // (the AI would fall back first)
  for (let i = 0; i < 60 * 20 && !g.acid.some(a => a.kind === 'rbfire'); i++) sim.update(g, 1 / 60);
  assert.ok(g.acid.some(a => a.kind === 'rbfire'), 'a patch burns as it is saved');
  const h = sim.deserialize(sim.serialize(g)), key = x => JSON.stringify(x.ents.map(e => [e.id, e.type, +e.u.toFixed(3), +e.v.toFixed(3), +e.hp.toFixed(3)])) + x.acid.length;
  assert.ok(h); assert.deepStrictEqual(h.ents.filter(e => RBU.includes(e.type)).length, g.ents.filter(e => RBU.includes(e.type)).length);
  assert.ok(h.acid.some(a => a.kind === 'rbfire'));
  for (let i = 0; i < 60 * 6; i++) { sim.update(g, 1 / 60); sim.update(h, 1 / 60); }
  assert.strictEqual(key(h), key(g));
});

const pw = findPlaywright();
test('the browser: a fourth choice in the Test Range only; no buildings; not in the setup or the Codex', { skip: !pw && 'playwright not installed' }, async () => {
  const browser = await pw.chromium.launch();
  try {
    const { page, errors } = await openPage(browser, NARROW), none = /Farmhand|Rifleman|Bottle Thrower|Gun Truck|Mars rebel/;
    assert.doesNotMatch(await page.evaluate(() => document.body.textContent.replace(/<script[\s\S]*/, '') && document.getElementById('box').textContent), none);
    for (const tab of ['lastfist', 'bloomhost', 'axiarchs', 'howto', 'neutral']) { await page.evaluate(t => openCodex(t), tab); assert.doesNotMatch(await page.evaluate(() => document.getElementById('box').textContent), none, tab); }
    await page.evaluate(() => openCodex('lastfist', 'stats')); assert.doesNotMatch(await page.evaluate(() => document.getElementById('box').textContent), none);
    await page.reload(); await page.waitForTimeout(300);
    await page.click('#bRange'); await page.waitForTimeout(200);
    assert.deepStrictEqual(await page.evaluate(() => [...document.querySelectorAll('#trPf button')].map(b => b.textContent)), ['Red Oath', 'Thrum', 'Axiarchs', 'Mars rebels']);
    await page.click('#trPf button[data-k="rebels"]');
    assert.deepStrictEqual(await page.evaluate(() => [...document.querySelectorAll('#trU button')].map(b => b.dataset.type)), RBU);
    assert.strictEqual(await page.evaluate(() => document.querySelectorAll('#trB button').length), 0);
    await page.click('#trPs button[data-k="1"]'); await page.click('#trPn button[data-k="1"]'); await page.click('#trU button[data-type="rbtractor"]');
    await page.mouse.click(420, 190); await page.waitForTimeout(100); await page.mouse.click(420, 185); await page.waitForTimeout(150);
    assert.deepStrictEqual(await page.evaluate(() => [game.ents.map(e => e.type), game.sides[1].faction in FACTIONS, $('infoName').textContent, $('infoSub').textContent]), [['rbtractor'], true, 'Tractor', 'Right · Mars rebels']);
    await page.click('#infoX'); await page.evaluate(() => trPlace([0], 700, 0, { kind: 'u', type: 'rifle', fac: 'lastfist' }, 0, 5));
    await page.click('#trGo'); await page.waitForTimeout(2500); await page.click('#trGo'); await page.click('#trReset');
    assert.deepStrictEqual(await page.evaluate(() => game.ents.length), 6, 'Reset puts them back');
    assert.deepStrictEqual(errors, []);
  } finally { await browser.close(); }
});
