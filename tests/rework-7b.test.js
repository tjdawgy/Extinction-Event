// Batch 7b (v3.08, docs/MAPS.md "7b"): per-map extinction events and the 30-minute limit (src/sim/rework-7b.js, permanent since v3.09).
// Scripted checks: the stages fire on time on every map (from the data table), the 30:00 end is a draw for both sides, dormant nodes pay nothing and come back, hazards never touch buildings or
// HQs, each side's closest Refinery stays dry and free of meteors, the Stage 3 HQ bonus, the AI's moves (consumed lanes, out of
// lava, off meteor markers), the player's units stay put and Retreat plans a dry path, warp-ins never in lava.
const test = require('node:test');
const assert = require('node:assert');
const { loadSim } = require('./load-sim.js');

const sim = loadSim();
const MAPS3 = ['classic', 'twolane', 'threelane'];
// A quiet game: no AI decisions, no countdown, only the HQs and what a test places
function quiet(map, o) {
  const g = sim.newGame((o && o.diff) || 'hard', Object.assign({ seed: 5, map, factions: ['lastfist', 'bloomhost'] }, o || {}));
  g.countdown = 0; for (const s of g.sides) { s.aiT = 1e9; s.stance = 'hold'; }
  g.ents = g.ents.filter(e => e.kind === 'b' && e.type === 'hq');
  return g;
}
const steps = (g, s) => { for (let i = 0; i < Math.round(s / sim.TICK); i++) { for (const sd of g.sides) sd.aiT = 1e9; sim.update(g, sim.TICK); } };
const put = (g, s, type, u, v) => { const e = sim.spawnUnit(g, s, type, u, v); e.moving = false; e.holdU = u; e.holdV = v; return e; };
const at = (g, t) => { g.t = t; }; // jump the clock (the event reads it; nothing else in a quiet game cares)
const T = m => sim.EV7B.T[m];

test('7b on: every map has a timeline row: Warning 45 s before Stage 1, Stage 2 and 3 four minutes apart, Stage 1 near the v3.07 medians', () => {
  for (const m of MAPS3) {
    const R = T(m); assert.ok(R, m);
    assert.strictEqual(R.s1 - R.warn, 45); assert.strictEqual(R.s2 - R.s1, 240); assert.strictEqual(R.s3 - R.s2, 240); assert.ok(R.s3 < sim.EV7B.limit);
  }
  assert.strictEqual(T('classic').s1, 585); assert.strictEqual(T('twolane').s1, 1080); assert.strictEqual(T('threelane').s1, 1140);
  assert.strictEqual(sim.EV7B.limit, 1800);
});

test('7b on: the stages fire on time on every map, each with its banner text', () => {
  for (const m of MAPS3) {
    const g = quiet(m); assert.ok(g.x7b, m);
    for (const [k, key] of [[1, 'warn'], [2, 's1'], [3, 's2'], [4, 's3']]) {
      at(g, T(m)[key] - 0.3); steps(g, 0.2); assert.strictEqual(g.x7b.st, k - 1, `${m} before ${key}`);
      g.events.length = 0; steps(g, 0.2); assert.strictEqual(g.x7b.st, k, `${m} at ${key}`);
      const e = g.events.find(x => x.type === 'ev7b' && x.st === k); assert.ok(e, `${m}: the ${key} event`);
      const txt = sim.ev7bText(g, k); assert.ok(txt.length > 10, `${m} ${key}: ${txt}`);
      if (k === 4) assert.match(txt, /25% more damage/);
    }
    if (m === 'twolane') assert.match(sim.ev7bText(g, 1), new RegExp(`${g.map.lanes[g.x7b.lane].id} lane in 45 s`));
  }
});

test('7b on: 30:00 ends the match in a Draw for both sides (and 27:00 no longer does); a fallen HQ still ends it at once', () => {
  for (const m of MAPS3) {
    const g = quiet(m);
    at(g, 1621); steps(g, 0.5); assert.ok(!g.over, `${m}: still playing after 27:00`);
    at(g, 1799.8); steps(g, 0.5);
    assert.ok(g.over, m); assert.strictEqual(g.winner, -1); assert.strictEqual(g.result.how, 'draw'); assert.strictEqual(g.result.by, 'extinction');
    for (const s of [0, 1]) assert.strictEqual(sim.logLines(g, s).at(-1).txt, 'Match ended: draw (the Extinction Event)', `${m}: the match log, side ${s}`);
  }
  const g = quiet('classic'); at(g, 1500); g.sides[1].hq.hp = 0; steps(g, 0.1);
  assert.ok(g.over); assert.strictEqual(g.winner, 0); assert.strictEqual(g.result.how, 'hq');
});

test('7b on: no building storm: buildings keep their health after 20:00 and still self-repair', () => {
  const g = quiet('classic'); const hq = g.sides[0].hq; at(g, sim.EXT.start + 30);
  const h0 = hq.hp; steps(g, 3); assert.ok(hq.hp >= h0); assert.ok(!sim.stormOn(g));
});

test('7b on: the lava lane is rolled at the Warning from the match seed (both lanes over 20 seeds), the other lane stays dry', () => {
  const lanes = new Set();
  for (let seed = 1; seed <= 20; seed++) { const g = quiet('twolane', { seed }); at(g, T('twolane').warn - 0.1); steps(g, 0.2); lanes.add(g.x7b.lane); assert.ok(g.x7b.lane === 0 || g.x7b.lane === 1); const h = quiet('twolane', { seed }); at(h, T('twolane').warn - 0.1); steps(h, 0.2); assert.strictEqual(h.x7b.lane, g.x7b.lane, 'replays'); }
  assert.strictEqual(lanes.size, 2);
  const g = quiet('twolane'); at(g, T('twolane').s3 + 120); steps(g, 0.3);
  const Z = g.x7b.z; assert.strictEqual(Z.length, 1); assert.strictEqual(Z[0].k, g.x7b.lane);
  const dry = 1 - g.x7b.lane, ln = g.map.lanes[dry];
  for (let x = 700; x <= 1500; x += 50) assert.strictEqual(sim.hazZ7b(g, Z, x, sim.laneY(ln, x)), 0);
});

test('7b on: lava spreads from the middle, faster in Stage 2, and stops at the closest-Refinery zone; the band ahead leads it', () => {
  const g = quiet('twolane'), R = T('twolane'), d = t => sim.zones7b(g, t)[0].d;
  at(g, R.warn + 1); steps(g, 0.1);
  const a1 = d(R.s1 + 60) - d(R.s1), a2 = d(R.s2 + 60) - d(R.s2);
  assert.ok(a1 > 0 && a2 > a1, `Stage 1 ${a1}/min, Stage 2 ${a2}/min`);
  assert.strictEqual(d(1790), g.x7b.hw); assert.ok(d(R.s3) < g.x7b.hw && d(R.s3 + 60) === g.x7b.hw, 'it reaches the zone in Stage 3 and stops');
  at(g, R.s1 + 30); steps(g, 0.3); assert.ok(g.x7b.za[0].d > g.x7b.z[0].d, 'the band ahead');
});

test('7b on: the flood rises in steps of 10 s: shallow outer lanes, then deep with shallows spreading, then deep to the Refineries and the centre shallow', () => {
  const g = quiet('threelane'), R = T('threelane'), z = t => sim.zones7b(g, t);
  const lane = (t, k) => z(t).find(Z => Z.k === k) || { s: 0, d: 0 };
  assert.ok(lane(R.s1 + 5, 0).s > 0 && lane(R.s1 + 5, 0).s < lane(R.s1 + 10, 0).s, 'rising over 10 s');
  assert.strictEqual(lane(R.s1 + 60, 0).d, 0); assert.strictEqual(lane(R.s1 + 60, 1).s, 0);
  assert.ok(lane(R.s2 + 60, 0).d > 0 && lane(R.s2 + 60, 0).s > lane(R.s2 + 60, 0).d); assert.strictEqual(lane(R.s2 + 60, 1).s, 0);
  assert.strictEqual(lane(R.s3 + 60, 0).d, g.x7b.hw); assert.strictEqual(lane(R.s3 + 60, 2).d, g.x7b.hw);
  assert.ok(lane(R.s3 + 60, 1).s > 0 && lane(R.s3 + 60, 1).d === 0, 'the centre: shallow only');
  // shallow water slows, deep water hurts (8%/s), aircraft untouched
  at(g, R.s2 + 30); steps(g, 0.1);
  const mid = g.map.size.w / 2, y = sim.laneY(g.map.lanes[0], mid);
  const w = put(g, 0, 'tank', mid, y), a = put(g, 0, 'aircraft', mid, y);
  steps(g, 2); const lost = 1 - w.hp / w.maxHp;
  assert.ok(lost > 0.12 && lost < 0.2, `deep water: ${lost} in 2 s`); assert.strictEqual(a.hp, a.maxHp); assert.strictEqual(w.wt7, 2);
});

test('7b on: each side\'s closest Refinery and its base stay dry at the end, and no meteor lands on it or inside an HQ\'s cover', () => {
  for (const m of MAPS3) {
    const g = quiet(m); at(g, T(m).warn); steps(g, 0.1);
    const zEnd = sim.zones7b(g, sim.EV7B.limit), lanes = g.map.lanes.length;
    for (let s = 0; s < 2; s++) {
      const n = sim.homeRef7b(g, s); assert.ok(n && (!n.t7 || n.t7 === 'ref'), `${m}: side ${s} has a closest Refinery`);
      for (let a = 0; a < 16; a++) { const r = (n.r || 70) + 20, u = n.u + Math.cos(a / 16 * 6.283) * r, v = (n.v || 0) + Math.sin(a / 16 * 6.283) * r; for (let k = 0; k < lanes; k++) { const Z = zEnd.map(z => Object.assign({}, z, { k })); assert.strictEqual(sim.hazZ7b(g, Z, u, v), 0, `${m}: dry around the Refinery`); } }
      const hq = g.sides[s].hq; for (let k = 0; k < lanes; k++) { const Z = zEnd.map(z => Object.assign({}, z, { k })); assert.strictEqual(sim.hazZ7b(g, Z, hq.u, hq.v), 0); }
    }
    if (m === 'classic') {
      at(g, T(m).s3 + 1); steps(g, 0.1); const refs = [sim.homeRef7b(g, 0), sim.homeRef7b(g, 1)], M = sim.EV7B.meteor;
      for (let i = 0; i < 400; i++) sim.meteor7b(g, g.t, i % 5 === 0);
      for (const q of g.x7b.mt) {
        for (const n of refs) assert.ok(Math.hypot(n.u - q.u, (n.v || 0) - q.v) >= sim.EV7B.keep + q.r - 1e-6, 'off the Refinery');
        for (let s = 0; s < 2; s++) assert.ok(Math.abs(q.u - g.sides[s].hq.u) >= M.cover - 1e-6, 'outside the HQ cover');
      }
    }
  }
});

test('7b on: dormant nodes pay nothing, can\'t be captured, and come back with their holder when the water leaves', () => {
  const g = quiet('twolane'), R = T('twolane');
  at(g, R.warn); steps(g, 0.1); const k = g.x7b.lane, ln = g.map.lanes[k];
  const n = g.nodes.find(x => x.t7 && x.t7 !== 'cache' && !x.type && x.id !== 1); // a paying node, moved into the lava lane's middle
  n.u = g.map.size.w / 2; n.v = sim.laneY(ln, n.u); n.owner = 0; n.prog = 100;
  const inc0 = sim.income(g, 0).c;
  at(g, R.s1 + 1); steps(g, 0.3);
  assert.ok(n.dm7 && n.owner === null && n.dmO === 0); assert.ok(sim.income(g, 0).c < inc0, 'no income while dormant');
  put(g, 1, 'rifle', n.u + 5, n.v); const p0 = n.prog; steps(g, 2); assert.strictEqual(n.prog, p0, 'no capture'); assert.strictEqual(n.owner, null);
  g.x7b.sh = -1000; steps(g, 0.3); // the water leaves (the event's clock before Stage 1)
  assert.ok(!n.dm7); assert.strictEqual(n.owner, 0); assert.strictEqual(sim.income(g, 0).c, inc0);
});

test('7b on: hazards never touch HQs or buildings; lava burns ground units 10%/s, not aircraft', () => {
  const g = quiet('twolane'), R = T('twolane'); at(g, R.s3 + 90); steps(g, 0.3);
  const ln = g.map.lanes[g.x7b.lane], mid = g.map.size.w / 2, y = sim.laneY(ln, mid);
  const b = sim.mkBuilding(g, 0, 'turret', -1); b.u = mid; b.v = y; b.built = true; b.progress = 1; b.hp = b.maxHp;
  const t = put(g, 0, 'tank', mid + 30, y), a = put(g, 0, 'aircraft', mid - 30, y);
  steps(g, 2);
  assert.strictEqual(b.hp, b.maxHp); assert.strictEqual(a.hp, a.maxHp);
  const lost = 1 - t.hp / t.maxHp; assert.ok(lost > 0.17 && lost < 0.23, `lava ${lost} in 2 s`);
  // a meteor on an HQ: the HQ untouched; a Marine dies, a Tank loses about 15% (v3.08's 70 + 3%: b7b2 held off; on: below)
  const c = quiet('classic', { rework: { b7b2: false, b7c: false, b7d: false } }); // v3.10: b7c held off (its meteor: tests/rework-7c.test.js) at(c, T('classic').s1 + 1); steps(c, 0.1);
  const hq = c.sides[0].hq, h0 = hq.hp, mr = put(c, 0, 'rifle', hq.u + 10, hq.v), tk = put(c, 1, 'tank', hq.u - 10, hq.v);
  sim.impact7b(c, { u: hq.u, v: hq.v, r: 40 });
  assert.strictEqual(hq.hp, h0); assert.ok(mr.hp <= 0, 'the Marine dies');
  const tl = 1 - tk.hp / tk.maxHp; assert.ok(tl > 0.13 && tl < 0.18, `a Tank loses ${tl}`);
});
test('7b with b7b2 on (v3.09): a meteor on an HQ leaves it untouched; a Marine and a Tank lose 50 + 8% of max health', () => {
  const c = quiet('classic', { rework: { b7c: false, b7d: false } }); assert.strictEqual(c.rw.b7b2, true); // v3.10: b7c held off (counterpart: tests/rework-7c.test.js) at(c, T('classic').s1 + 1); steps(c, 0.1);
  const hq = c.sides[0].hq, h0 = hq.hp, mr = put(c, 0, 'rifle', hq.u + 10, hq.v), tk = put(c, 1, 'tank', hq.u - 10, hq.v);
  sim.impact7b(c, { u: hq.u, v: hq.v, r: 40 });
  assert.strictEqual(hq.hp, h0);
  for (const e of [mr, tk]) assert.ok(Math.abs(e.maxHp - e.hp - (50 + 0.08 * e.maxHp)) < 1e-9, `${e.type}: ${e.maxHp} -> ${e.hp}`);
});

test('7b on: in Stage 3 both HQs take 25% more damage', () => {
  const g = quiet('classic'), hq = g.sides[1].hq, w = sim.UDEF.tank.weapon;
  at(g, T('classic').s2 + 5); steps(g, 0.1); let h0 = hq.hp; sim.damage1(g, hq, 100, w, 0); const d3 = h0 - hq.hp;
  at(g, T('classic').s3 + 5); steps(g, 0.1); h0 = hq.hp; sim.damage1(g, hq, 100, w, 0); const d4 = h0 - hq.hp;
  assert.ok(d3 > 0); assert.ok(Math.abs(d4 / d3 - 1.25) < 1e-9, `${d4} / ${d3}`);
});

test('7b on: the Attack lane picker states: a lane being consumed, then closed; the dry lane open', () => {
  const g = quiet('twolane'), R = T('twolane');
  at(g, R.warn - 1); steps(g, 0.1); assert.deepStrictEqual([0, 1].map(k => sim.laneState7b(g, k)), [0, 0]);
  at(g, R.warn + 1); steps(g, 0.1); const k = g.x7b.lane;
  assert.strictEqual(sim.laneState7b(g, k), 1); assert.strictEqual(sim.laneState7b(g, 1 - k), 0);
  at(g, R.s3); steps(g, 0.3); assert.strictEqual(sim.laneState7b(g, k), 2);
  const f = quiet('threelane'); at(f, T('threelane').s3 + 60); steps(f, 0.3);
  assert.deepStrictEqual([0, 1, 2].map(j => sim.laneState7b(f, j)), [2, 0, 2]);
});

test('7b on: the AI moves its army off a consumed lane, pulls units out of lava after its reaction time; the player\'s units stay put', () => {
  const g = quiet('twolane'), R = T('twolane'); at(g, R.s3 + 90); steps(g, 0.3);
  const k = g.x7b.lane, ln = g.map.lanes[k], mid = g.map.size.w / 2;
  sim.directControl(g, 0);
  const ai = [0, 1, 2].map(i => { const e = put(g, 1, 'skitterling', mid + 40 + i * 8, sim.laneY(ln, mid)); e.lane = k; return e; });
  const me = put(g, 0, 'rifle', mid - 260, sim.laneY(ln, mid - 260)); me.lane = k; sim.command(g, 0, [me.id], 'hold');
  steps(g, 0.3);
  sim.ai7b(g, 1, { label: 'Hard' }, ai, [], false, 500, 0);
  assert.ok(ai.every(e => e.lane === 1 - k), 'to the dry lane');
  assert.ok(ai.every(e => e.ex7 && Math.abs(e.ex7.at - g.t - 1) < 0.01), 'out after 1 s (Hard)');
  const u0 = me.u, v0 = me.v;
  steps(g, 6); assert.ok(ai.every(e => e.hp > 0 && !(e.wt7 >= 2)), 'out of the lava');
  assert.ok(me.hp <= 0 || (Math.abs(me.u - u0) < 1 && Math.abs(me.v - v0) < 1), 'the player\'s unit stayed where it was told');
});

test('7b on: a player\'s Retreat plans a dry path around the lava; units and warp-ins never appear in lava', () => {
  const g = quiet('twolane'), R = T('twolane'); at(g, R.s3 + 90); steps(g, 0.3);
  sim.directControl(g, 0);
  const k = g.x7b.lane, ln = g.map.lanes[k], mid = g.map.size.w / 2, hw = g.x7b.hw;
  const e = put(g, 0, 'rifle', mid + hw + 80, sim.laneY(ln, mid + hw + 80)); e.lane = k;
  sim.command(g, 0, [e.id], 'retreat');
  let worst = 0; for (let i = 0; i < 40 * 60 && e.hp > 0; i++) { for (const sd of g.sides) sd.aiT = 1e9; sim.update(g, sim.TICK); worst = Math.max(worst, sim.haz7b(g, e.u, e.v)); }
  assert.ok(e.hp > 0, 'alive'); assert.ok(worst < 2, 'never in lava');
  assert.ok(!sim.warpOk(g, 1, mid, sim.laneY(ln, mid))); assert.ok(!sim.dry7b(g, mid, sim.laneY(ln, mid))); assert.ok(sim.dry7b(g, mid, sim.laneY(g.map.lanes[1 - k], mid)));
});

for (const [nm, o7b2] of [[' (b7b2 off: v3.08\'s meteors)', { b7b2: false }], [' (b7b2 on)', {}]]) {
test(`7b on${nm}: Classic meteors: markers before impact by stage; the AI moves its group off a marker after its reaction time, the player\'s units don\'t move`, () => {
  const g = quiet('classic', { diff: 'hard', rework: Object.assign({ b7c: false, b7d: false }, o7b2 || {}) }), R = T('classic'); // v3.10: b7c held off
  at(g, R.s1 - 0.1); steps(g, 0.2); const n0 = g.x7b.nmet || 0; assert.ok(n0 >= 1, 'one at the start of Stage 1'); steps(g, 12.2); assert.strictEqual(g.x7b.nmet - n0, 2, 'one every 6 s in Stage 1');
  at(g, R.s2 + 0.1); g.x7b.nm = R.s2; steps(g, 6.1); assert.ok(g.x7b.nmet - n0 >= 4);
  sim.directControl(g, 0);
  g.x7b.mt = []; g.x7b.dg = [];
  const ai = [0, 1, 2].map(i => put(g, 1, 'rifle', 850 + i * 6, 0)), mine = [0, 1].map(i => put(g, 0, 'rifle', 850 + i * 6, 6));
  sim.command(g, 0, mine.map(e => e.id), 'hold'); g.x7b.nm = 1e9; g.x7b.nb = 1e9;
  sim.meteor7b(g, sim.te7b(g), false); const m = g.x7b.mt[0]; m.u = 856; m.v = 2;
  assert.ok(g.x7b.dg.some(d => d.s === 1), 'the Hard AI decides to move');
  steps(g, 3);
  assert.ok(ai.every(e => e.hp > 0), 'the AI group moved off');
  assert.ok(mine.every(e => g.rw.b7b2 ? e.hp < e.maxHp - 50 : e.hp <= 0), 'the player\'s units took the hit ' + mine.map(e => e.hp)); // v3.08: a Marine dies; b7b2: 55.6 of its 70 (and the AI's Marines beside them shoot)
});
}

test('7b on: save and resume carries the event; a save from before 7b resumes without it', () => {
  const g = quiet('twolane'); at(g, T('twolane').s1 + 30); steps(g, 0.5);
  const h = sim.deserialize(sim.serialize(g, {})); assert.deepStrictEqual(h.x7b, JSON.parse(JSON.stringify(g.x7b)));
  const o = JSON.parse(sim.serialize(g, {})); delete o.x7b; const k = sim.deserialize(JSON.stringify(o)); assert.ok(!k.x7b);
});
