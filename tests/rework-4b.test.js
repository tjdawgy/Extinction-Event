// v2.87 (docs/FACTION_REWORK.md batch 4b): Part 0 (anti-air specialists and building guns track a hopping batch 4a Wraithwing),
// the Leviathan (bombing runs), the Brood Tyrant (pustules), the Worldrender (lands), the Voidcarrier (pure support) and the
// Astral Sovereign (judgement beam), behind REWORK.b4b (per game, g.rw.b4b). Played on Test Range games (the real SIM).
const test = require('node:test');
const assert = require('node:assert');
const { loadSim } = require('./load-sim');

const step = (s, g, sec) => { for (let i = 0; i < Math.round(sec * 60); i++) s.rangeStep(g); };
const until = (s, g, f, sec = 20) => { for (let i = 0; i < sec * 60; i++) { if (f()) return true; s.rangeStep(g); } return f(); };
const tough = (...es) => es.forEach(e => { e.hp = e.maxHp = 1e6; });

test('definitions: the batch\'s Leviathan, Voidcarrier and Sovereign (UDEF untouched)', () => {
  const s = loadSim();
  const on = s.rangeGame({ factions: ['lastfist', 'axiarchs'] });
  const lv = s.rwD(on, 'leviathan'); assert.ok(lv.bombRun && lv.carpet.n === 4 && lv.range === s.LEV.reach, 'P10\'s carpet kept');
  const vc = s.rwD(on, 'voidcarrier'); assert.ok(vc.weapon === 'vbolt' && vc.dmg === 18 && vc.cd === 1.4 && vc.range === 140 && vc.hitsAir && !vc.splash && !vc.preferB && vc.node.r === 120 && s.UDEF.voidcarrier.preferB, 'UDEF keeps the old Voidcarrier');
  const sv = s.rwD(on, 'sovereign'); assert.ok(sv.judge && sv.beam && sv.dmg === 260 && sv.range === 320 && sv.charge === 2.5 && !sv.hitsAir && !sv.splash);
});

test('Part 0: Hydras, Interceptors and building guns track a hopping Wraithwing (no re-acquire delay); other units still wait it out; shots in flight still miss', () => {
  const s = loadSim();
  assert.ok(s.aaTrack({ kind: 'b' }, {}) && s.aaTrack({ kind: 'u' }, s.UDEF.hydra) && s.aaTrack({ kind: 'u' }, s.UDEF.interceptor) && !s.aaTrack({ kind: 'u' }, s.UDEF.heavy) && !s.aaTrack({ kind: 'u' }, s.UDEF.rifle));
  const g = s.rangeGame({ factions: ['lastfist', 'axiarchs'] });
  const W = s.rangeUnit(g, 1, 'wraithwing', 700, 0), H = s.rangeUnit(g, 0, 'hydra', 600, 0), I = s.rangeUnit(g, 0, 'interceptor', 610, 20), V = s.rangeUnit(g, 0, 'heavy', 620, -20);
  const B = s.rangeBuilding(g, 0, 'lastfist', 'turret', 560, 0); B.built = true;
  W.wwT = g.t + 1; // just hopped
  for (const [e, ok] of [[H, true], [I, true], [V, false]]) assert.strictEqual(s.ctlCanHit(g, e, s.rwD(g, e.type), W), ok, e.type);
  const gun = s.BD('lastfist', 'turret').gun[1]; assert.ok(s.ctlCanHit(g, B, gun, W), 'a Turret');
  const foes = [W];
  assert.strictEqual(s.acquire(g, H, s.rwD(g, 'hydra'), foes).best, W, 'the Hydra keeps it'); assert.strictEqual(s.acquire(g, V, s.rwD(g, 'heavy'), foes).best, null, 'a Heavy waits');
});

test('Leviathan: a bombing run straight across its target, its carpet centred on it, on 120 beyond, a turn without bombs, back again', () => {
  const s = loadSim();
  const g = s.rangeGame({ factions: ['lastfist', 'bloomhost'] });
  const L = s.rangeUnit(g, 0, 'leviathan', 500, 0), B = s.rangeBuilding(g, 1, 'bloomhost', 'refinery', 680, 0); tough(L); B.hp = B.maxHp = 1e5; B.built = true;
  s.rangeMode(g, 0, 'attack');
  assert.ok(until(s, g, () => L.lvR, 10), 'a run starts');
  const bombs = []; let turned = false, maxPast = 0, dropsWhileTurning = 0, passes = 0;
  for (let i = 0; i < 60 * 40; i++) {
    const n0 = g.projs.length, ph0 = L.lvR && L.lvR.ph; s.rangeStep(g);
    const nb = g.projs.filter(p => p.carpet && !p.seen); nb.forEach(p => { p.seen = 1; bombs.push({ tu: p.tu, hd: L.lvR ? L.lvR.hd : 0, ph: ph0 }); if (ph0 === 1) dropsWhileTurning++; });
    if (L.lvR && L.lvR.ph === 1) turned = true;
    if (L.lvR && L.lvR.ph === 0 && L.lvR.hd > 0) maxPast = Math.max(maxPast, L.u - B.u);
    if (ph0 === 1 && L.lvR && L.lvR.ph === 0) passes++;
  }
  assert.ok(turned && passes >= 2, `it turned and came back (${passes} turns)`);
  assert.strictEqual(dropsWhileTurning, 0, 'no bombs while turning');
  assert.ok(maxPast > 100 && maxPast < 140, `on about 120 beyond (${maxPast.toFixed(0)})`);
  const first = bombs.slice(0, 4).map(b => b.tu).sort((a, b) => a - b), mid = (first[0] + first[3]) / 2;
  assert.ok(Math.abs(mid - B.u) < 6 && first[3] - first[0] > 70, `a line centred on the target (${first.map(x => x.toFixed(0))})`);
  assert.ok(B.hp < 1e5, 'it hits');
  // AI side: Interceptors escort its Leviathans whatever the stance
  const h = s.rangeGame({ factions: ['lastfist', 'lastfist'] }); h.sides[1].direct = false; h.sides[1].stance = 'hold';
  const L2 = s.rangeUnit(h, 1, 'leviathan', 900, 40), I2 = s.rangeUnit(h, 1, 'interceptor', 1300, -60); L2.po = I2.po = undefined;
  step(s, h, 8); assert.ok(Math.hypot(I2.u - L2.u, I2.v - L2.v) < 40, `the Interceptor flies with it (${Math.hypot(I2.u - L2.u, I2.v - L2.v).toFixed(0)})`);
});

test('Voidcarrier: power node kept; a light bolt (18, 1.4 s, range 140) at air and ground; no splash, no building preference', () => {
  const s = loadSim();
  const g = s.rangeGame({ factions: ['axiarchs', 'lastfist'] });
  const V = s.rangeUnit(g, 0, 'voidcarrier', 500, 0), A = s.rangeUnit(g, 1, 'aircraft', 620, 0); tough(V, A); s.rangeMode(g, 1, 'hold');
  step(s, g, 7); const d = 1e6 - A.hp; assert.ok(d > 0, 'it hits aircraft'); assert.ok(g.projs.every(p => p.weapon !== 'void'));
  const g2 = s.rangeGame({ factions: ['axiarchs', 'lastfist'] }); const V2 = s.rangeUnit(g2, 0, 'voidcarrier', 500, 0), R = s.rangeUnit(g2, 1, 'heavy', 630, 0); tough(V2, R); s.rangeMode(g2, 1, 'hold');
  step(s, g2, 7.05); const n = Math.round((1e6 - R.hp) / 18); assert.ok(n >= 4 && n <= 6, `about one bolt every 1.4 s (${((1e6 - R.hp)).toFixed(0)})`);
});

test('Sovereign: a 2.5 s charge on one ground target in 320 reach, then 260 at once; shields breaking mid-charge fail the shot and restart the cooldown; no aircraft', () => {
  const s = loadSim();
  const g = s.rangeGame({ factions: ['axiarchs', 'lastfist'] });
  const S = s.rangeUnit(g, 0, 'sovereign', 400, 0), T = s.rangeUnit(g, 1, 'tank', 700, 0), A = s.rangeUnit(g, 1, 'aircraft', 450, 0); tough(S, T, A); S.cd = 0; s.rangeMode(g, 1, 'hold'); A.cd = T.cd = 1e9;
  assert.ok(until(s, g, () => S.chT > 0, 2)); const c0 = g.t; assert.strictEqual(S.chTgt, T.id, 'never the aircraft');
  assert.ok(until(s, g, () => T.hp < 1e6, 4)); assert.ok(Math.abs(g.t - c0 - 2.5) < 0.1, `charged ${(g.t - c0).toFixed(2)} s`);
  assert.strictEqual(1e6 - T.hp, 260 * s.DMG.sovereign.vehicle); assert.ok(g.fx.some(f => f.k === 'judge'));
  const g2 = s.rangeGame({ factions: ['axiarchs', 'lastfist'] }); const S2 = s.rangeUnit(g2, 0, 'sovereign', 400, 0), T2 = s.rangeUnit(g2, 1, 'tank', 700, 0); tough(T2); S2.cd = 0; s.rangeMode(g2, 1, 'hold'); T2.cd = 1e9;
  assert.ok(until(s, g2, () => S2.chT > g2.t + 1, 2)); s.damage(g2, S2, S2.shp + 10, 'flak', 1);
  assert.ok(!S2.chT && S2.cd > 3, 'failed; the cooldown starts over'); assert.ok(g2.fx.some(f => f.k === 'sovfail'));
  step(s, g2, 2.5); assert.strictEqual(T2.hp, 1e6, 'no shot');
  // the AI aims it: the most valuable target in reach, buildings when sieging
  const g3 = s.rangeGame({ factions: ['axiarchs', 'lastfist'] }); g3.sides[0].direct = false;
  const S3 = s.rangeUnit(g3, 0, 'sovereign', 400, 0), r = s.rangeUnit(g3, 1, 'rifle', 600, 0), t = s.rangeUnit(g3, 1, 'titan', 680, 20), b = s.rangeBuilding(g3, 1, 'lastfist', 'refinery', 690, -30); b.built = true;
  const d = s.rwD(g3, 'sovereign'), foes = [r, t, b];
  assert.strictEqual(s.aim4b(g3, S3, d, r, foes), t, 'the Titan'); S3.a4bT = 0; g3.sides[0].bbOn = true; assert.strictEqual(s.aim4b(g3, S3, d, r, foes), b, 'sieging: the building');
});

test('AI: own scores for all five; Brood Tyrants aim at economy and defences; Worldrenders pick valuable buildings; Voidcarriers over the army', () => {
  const s = loadSim();
  const g = s.rangeGame({ factions: ['bloomhost', 'lastfist'] }); g.sides[0].direct = false;
  const T = s.rangeUnit(g, 0, 'broodtyrant', 500, 0), hab = s.rangeBuilding(g, 1, 'lastfist', 'barracks', 600, 0), ref = s.rangeBuilding(g, 1, 'lastfist', 'refinery', 620, 60); hab.built = ref.built = true;
  assert.strictEqual(s.aim4b(g, T, s.rwD(g, 'broodtyrant'), hab, [hab, ref]), ref, 'the Refinery over the Barracks');
  ref.pus = 3; ref.puS = 0; T.a4bT = 0; assert.strictEqual(s.aim4b(g, T, s.rwD(g, 'broodtyrant'), hab, [hab, ref]), hab, 'one already full of pustules counts less');
  const W = s.rangeUnit(g, 0, 'worldrender', 400, 0); assert.ok(s.aim4b(g, W, s.rwD(g, 'worldrender'), null, [hab, ref]), 'a Worldrender picks a building to land on');
  for (const t of ['broodtyrant', 'worldrender', 'voidcarrier', 'sovereign']) assert.ok(s.RW4B_TASTE[t], t);
  const h = s.rangeGame({ factions: ['axiarchs', 'lastfist'] }); const V = s.rangeUnit(h, 1, 'voidcarrier', 1200, 0), mine = [V];
  for (let i = 0; i < 4; i++) mine.push(s.rangeUnit(h, 1, 'shardling', 900 - i * 20, i * 10));
  s.aiRework4b(h, 1, mine); assert.ok(h.sides[1].vc4 && Math.abs(h.sides[1].vc4[0] - 910) < 60, `over the front of its army (${h.sides[1].vc4 && h.sides[1].vc4[0].toFixed(0)})`);
});
