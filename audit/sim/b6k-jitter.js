// Batch 6k (v3.05), Part A and Part C: unit body jitter, measured on the real SIM (index.html's SIM section, loadSim).
// For every unit that has finished moving (its order is Hold, or an AI unit standing at its spot), is attacking in place
// (it has a target at the end of the tick) or is in the crowd around the target it was sent at (within its reach + 80 px), every tick:
//   - direction reversals per second: its tick-to-tick displacement (screen metric: u, v × DY) of at least EPS px turning
//     back on the last such displacement (a negative dot product)
//   - average speed (px/s on screen): it should be near 0 when settled
//   - sprite facing flips per second (u.face changing sign)
// and, to find the causes, the displacement is split into the body pass's push (body6h is wrapped: positions before and after
// it) and the unit's own steering (the rest). A reversal is then 'push/push' (a push undone by the next push: overcorrection),
// 'walk back' (its own steering against the push before: walking back to the spot it was pushed off) or 'other'. Spots shared:
// settled units whose own destination (hold spot, move spot, AI rally spot) lies inside another settled unit's body.
// Melee: attackers of one target pushing each other. Facing flips: while attacking (facing a target) or idle (no target).
// Scenes (10 seeds each):
//   marines   Test Range, 40 Marines, one move order to one point; measured over the 20 s after 15 s
//   tanks     Test Range, 28 Tanks vs 19 Bastions, both attacking (batch 6h's scene); measured 4-34 s
//   skit      Test Range, 60 Skitterlings attacking one Tank (made unkillable, not firing back); measured 8-28 s
//   hold-2l   Two-Lane, 30 mixed units moved into the ridge's crossing, then Hold; measured the 20 s after the Hold (at 25 s)
//   hold-3l   Three-Lane, the same at the north wall's gap
//   rally     Classic, 20 mixed units trained for an AI side (Retreat: they gather at its rally point); measured 20-40 s
//   rally-p   Classic, 20 mixed units trained for the player (direct control: they gather at the base rally point); 20-40 s
//   node audit/sim/b6k-jitter.js [--seeds 10] [--b6k off|on|both] [--only scene] [--html file] [--out file.md] [--json file]
const { loadSim } = require('./load'), fs = require('fs'), path = require('path');
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : d; };
const N = +arg('seeds', '10'), ONLY = arg('only', null), MODE = arg('b6k', 'both');
const EPS = 0.02; // px per tick: smaller moves are not a direction
const H = `this.__sim.J = { rangeGame, rangeUnits, rangeStep, command, directControl, spawnUnit, ctlHold, arriveOrders, ctlEnt, TICK, DY, NAV, navShut, rallyU, dirOf, body6hR, UDEF, ctlBase };
{ const J = this.__sim.J; J.pre = null; const _b = body6h; body6h = function (g, dt) { if (J.hook) J.hook(g, 0); _b(g, dt); if (J.hook) J.hook(g, 1); }; }`;
const MIX = [['skitterling', 10], ['rifle', 6], ['tank', 6], ['bulwark', 4], ['titan', 2], ['dreadthorn', 2]];
const RALLY = [['rifle', 6], ['heavy', 4], ['tank', 4], ['flame', 2], ['sniper', 2], ['artillery', 2]];
const sideIds = (g, s) => g.ents.filter(e => e.kind === 'u' && e.side === s && e.hp > 0).map(e => e.id);

function mkGame(S, seed, rw, o) { // a match on a map, both AIs idle
  const g = S.newGame('hard', { seed, map: o.map, factions: o.f, countdown: 0, rework: rw }); g.countdown = 0;
  for (const s of g.sides) s.aiT = 1e9;
  return g;
}
const SC = {
  marines: { T: 35, from: 15, range: true, f: ['lastfist', 'lastfist'],
    setup(S, J, g) { const us = J.rangeUnits(g, 0, 'rifle', 450, 0, 40); return { us, step: t => { if (t === 0) J.command(g, 0, us.map(e => e.id), 'go', 800, 10); } }; } },
  tanks: { T: 34, from: 4, range: true, f: ['lastfist', 'axiarchs'],
    setup(S, J, g) { const a = J.rangeUnits(g, 0, 'tank', 520, 0, 28), b = J.rangeUnits(g, 1, 'bastion', 880, 0, 19); g.sides[0].mode = 'attack'; g.sides[1].mode = 'attack'; return { us: a.concat(b) }; } },
  skit: { T: 28, from: 8, range: true, f: ['bloomhost', 'lastfist'],
    setup(S, J, g) { const a = J.rangeUnits(g, 0, 'skitterling', 560, 0, 60), b = J.rangeUnits(g, 1, 'tank', 820, 0, 1); b[0].hp = b[0].maxHp = 1e9; g.sides[0].mode = 'attack'; g.sides[1].hush = true; return { us: a }; } },
  'hold-2l': { T: 45, from: 25, map: 'twolane', f: ['bloomhost', 'lastfist'], at: [1100, 0], start: [1100, -260] },
  'hold-3l': { T: 45, from: 25, map: 'threelane', f: ['bloomhost', 'lastfist'], at: [1125, -210], start: [1125, -420] },
  rally: { T: 40, from: 20, map: 'classic', f: ['lastfist', 'lastfist'], rally: 'ai' },
  'rally-p': { T: 40, from: 20, map: 'classic', f: ['lastfist', 'lastfist'], rally: 'player' },
};
function holdSetup(S, J, g, sc) {
  J.directControl(g, 0);
  const at = sc.at;
  const [fu, fv] = sc.start, us = []; let k = 0;
  for (const [t, n] of MIX) for (let i = 0; i < n; i++, k++) { let u = fu + ((k % 6) - 2.5) * 18, v = fv + (Math.floor(k / 6) - 2) * 22; if (J.navShut(u, v)) { u = fu; v = fv; } const e = J.spawnUnit(g, 0, t, u, v); J.ctlHold(e, e.u, e.v); us.push(e); }
  return { us, at, step: t => { if (t === 0) J.command(g, 0, us.map(e => e.id), 'go', at[0], at[1]); if (t === 20 * 60) J.command(g, 0, us.map(e => e.id), 'hold'); } };
}
function rallySetup(S, J, g, sc) {
  const s = 0, player = sc.rally === 'player'; if (player) J.directControl(g, s);
  const side = g.sides[s]; if (!player) side.stance = 'retreat';
  const bar = g.ents.find(e => e.kind === 'b' && e.side === s && e.type === 'hq'), us = []; let k = 0;
  for (const [t, n] of RALLY) for (let i = 0; i < n; i++, k++) { // as if trained: at the HQ's door, one every 0.5 s
    us.push({ t, at: k * 30 });
  }
  const live = [];
  return { us: live, step: t => { for (const x of us) if (x.at === t) { const e = J.spawnUnit(g, s, x.t, bar.u + J.dirOf(s) * 40, bar.v + ((x.at / 30) % 5 - 2) * 10); J.arriveOrders(g, e); live.push(e); } } };
}

function settledOf(e, g, sc) { // finished moving, or attacking in place
  if (e.hp <= 0 || e.gone || e.leaping || e.lt || e.ltH) return false;
  if (e.tgt) return true;
  const side = g.sides[e.side];
  if (side.direct) {
    if (!e.po || e.po.o === 'hold') return true;
    if (e.po.o === 'target' && sc.J.UDEF[e.type].melee) { const T = sc.J.ctlEnt(g, e.po.id); return !!T && T.hp > 0 && Math.hypot(T.u - e.u, (T.v - e.v) * sc.J.DY) <= sc.J.UDEF[e.type].range + 80; } // in the crowd around its target
    return false;
  }
  return true; // an AI unit at its rally spot (the scene measures after they have gathered)
}
function destOf(e, g, J) { // where it is trying to stand (screen metric), or null
  if (e.po && e.po.o === 'hold' && e.holdU !== undefined) return [e.holdU, e.holdV];
  if (e.po && e.po.o === 'go') return [e.po.u, e.po.v];
  if (!g.sides[e.side].direct && !e.tgt) return [J.rallyU(e.side, g) + e.rallyOff * J.dirOf(e.side), e.laneV];
  return null;
}

function run(name, b6k, seed) {
  const sc = SC[name], S = loadSim(seed, { instrument: H, file: arg('html') }), J = S.J;
  const rw = Object.assign({}, S.REWORK); if (b6k !== null) rw.b6k = b6k;
  const g = sc.range ? J.rangeGame({ seed, factions: sc.f, rework: rw }) : mkGame(S, seed, rw, sc);
  sc.J = J;
  const X = sc.range ? sc.setup(S, J, g) : sc.rally ? rallySetup(S, J, g, sc) : holdSetup(S, J, g, sc);
  const st = new Map(); // per unit: last significant displacement, last push
  const A = { n: 0, dist: 0, rev: 0, flip: 0, flipAtk: 0, flipIdle: 0, revPP: 0, revWB: 0, revO: 0, pushT: 0, steerT: 0, shared: 0, sharedN: 0, meleeP: 0, units: new Set(), over: 0, overN: 0 };
  const pre = new Map(), mid = new Map();
  J.hook = (gg, k) => { if (gg !== g) return; const M = k ? mid : pre; if (!k) { pre.clear(); mid.clear(); } for (const e of X.us) M.set(e.id, [e.u, e.v]); };
  const nT = Math.round(sc.T * 60), from = Math.round(sc.from * 60);
  for (let t = 0; t < nT; t++) {
    if (X.step) X.step(t);
    const before = X.us.map(e => [e.u, e.v, e.face]);
    pre.clear(); mid.clear();
    if (sc.range) J.rangeStep(g); else { S.update(g, J.TICK); g.events.length = 0; }
    if (t < from) continue;
    const DY = J.DY;
    for (let i = 0; i < X.us.length; i++) {
      const e = X.us[i]; if (!settledOf(e, g, sc)) { st.delete(e.id); continue; }
      const [u0, v0, f0] = before[i], du = e.u - u0, dv = (e.v - v0) * DY, d = Math.hypot(du, dv);
      const p0 = pre.get(e.id), p1 = mid.get(e.id), pu = p0 && p1 ? p1[0] - p0[0] : 0, pv = p0 && p1 ? (p1[1] - p0[1]) * DY : 0, su = du - pu, sv = dv - pv;
      A.n++; A.dist += d; A.units.add(e.id); A.pushT += Math.hypot(pu, pv); A.steerT += Math.hypot(su, sv);
      if (Math.sign(e.face) !== Math.sign(f0)) { A.flip++; if (e.tgt) A.flipAtk++; else A.flipIdle++; }
      let q = st.get(e.id); if (!q) st.set(e.id, q = { lu: 0, lv: 0, lpu: 0, lpv: 0 });
      if (d >= EPS) {
        if (q.lu * du + q.lv * dv < 0) {
          A.rev++;
          const curPush = Math.hypot(pu, pv) >= Math.hypot(su, sv);
          if (curPush && q.lpu * pu + q.lpv * pv < 0) A.revPP++;
          else if (!curPush && q.lpu * su + q.lpv * sv < 0) A.revWB++;
          else A.revO++;
        }
        q.lu = du; q.lv = dv;
      }
      if (Math.hypot(pu, pv) >= EPS) { q.lpu = pu; q.lpv = pv; }
    }
    if (t % 30 === 0) { // every half second: shared spots, melee crowding, overlaps (bodies on top of each other)
      const set = X.us.filter(e => settledOf(e, g, sc));
      const ds = set.map(e => ({ e, p: destOf(e, g, J), r: J.body6hR(e.type) }));
      for (const a of ds) { if (!a.p) continue; A.sharedN++; if (ds.some(b => b !== a && b.p && !J.UDEF[b.e.type].air === !J.UDEF[a.e.type].air && Math.hypot(a.p[0] - b.p[0], (a.p[1] - b.p[1]) * DY) < Math.min(a.r, b.r))) A.shared++; }
      for (const a of set) for (const b of set) if (a.id < b.id && !J.UDEF[a.type].air === !J.UDEF[b.type].air) {
        const dd = Math.hypot(a.u - b.u, (a.v - b.v) * DY), rr = J.body6hR(a.type) + J.body6hR(b.type);
        if (dd < rr) { A.overN++; if (dd < rr * 0.5) A.over++; if (a.tgt && a.tgt === b.tgt && J.UDEF[a.type].melee) A.meleeP++; }
      }
    }
  }
  const secs = A.n / 60;
  return { name, b6k, seed, units: A.units.size, unitSec: +secs.toFixed(1), rev: A.rev / secs, speed: A.dist / A.n * 60, flip: A.flip / secs, flipAtk: A.flipAtk / secs, flipIdle: A.flipIdle / secs,
    revPP: A.rev ? A.revPP / A.rev : 0, revWB: A.rev ? A.revWB / A.rev : 0, revO: A.rev ? A.revO / A.rev : 0, pushShare: A.pushT / Math.max(1e-9, A.pushT + A.steerT),
    shared: A.sharedN ? A.shared / A.sharedN : 0, touching: A.overN, stacked: A.over, meleeTouch: A.meleeP };
}
const names = Object.keys(SC).filter(n => !ONLY || ONLY.split(',').includes(n));
const modes = MODE === 'both' ? [false, true] : MODE === 'on' ? [true] : MODE === 'off' ? [false] : [null];
const R = [];
for (const name of names) for (const b of modes) for (let s = 1; s <= N; s++) { const r = run(name, b, 7000 + s); R.push(r); process.stderr.write(`${name} b6k=${b} seed ${7000 + s}: rev ${r.rev.toFixed(2)}/s speed ${r.speed.toFixed(2)} flips ${r.flip.toFixed(3)}/s\n`); }
const mean = (a, k) => a.reduce((x, r) => x + r[k], 0) / a.length;
const lines = ['# Batch 6k: unit body jitter', '', `${N} seeds a scene (7001-${7000 + N}); per settled unit (finished moving, or attacking in place). Speed in screen px/s (u, v × DY). Reversals: a tick's displacement (≥ ${EPS} px) turning back on the last one. Causes: reversal shares push/push (a push undone by the next: overcorrection), walk back (own steering against the last push), other; push share: of all settled movement, the share from the body pass; shared spots: settled units whose destination lies inside another's body; touching / stacked: pairs of settled units closer than their bodies / half their bodies (summed over the half-second samples); melee touching: of those, melee attackers of one target.`, '',
  '| scene | b6k | units | reversals /s | speed px/s | facing flips /s (attacking / idle) | push/push | walk back | other | push share | shared spots | touching | stacked | melee touching |', '|---|---|---|---|---|---|---|---|---|---|---|---|---|---|'];
const pc = x => (x * 100).toFixed(0) + '%';
for (const name of names) for (const b of modes) {
  const a = R.filter(r => r.name === name && r.b6k === b);
  lines.push(`| ${name} | ${b === null ? '-' : b ? 'on' : 'off'} | ${(mean(a, 'units')).toFixed(0)} | ${mean(a, 'rev').toFixed(3)} | ${mean(a, 'speed').toFixed(2)} | ${mean(a, 'flip').toFixed(3)} (${mean(a, 'flipAtk').toFixed(3)} / ${mean(a, 'flipIdle').toFixed(3)}) | ${pc(mean(a, 'revPP'))} | ${pc(mean(a, 'revWB'))} | ${pc(mean(a, 'revO'))} | ${pc(mean(a, 'pushShare'))} | ${pc(mean(a, 'shared'))} | ${mean(a, 'touching').toFixed(0)} | ${mean(a, 'stacked').toFixed(0)} | ${mean(a, 'meleeTouch').toFixed(0)} |`);
}
if (modes.length === 2) {
  lines.push('', '## Change with b6k on (per settled unit)', '', '| scene | reversals /s off → on | change | facing flips /s off → on | change | speed px/s off → on |', '|---|---|---|---|---|---|');
  for (const name of names) {
    const a = R.filter(r => r.name === name && r.b6k === false), b = R.filter(r => r.name === name && r.b6k === true);
    const r0 = mean(a, 'rev'), r1 = mean(b, 'rev'), f0 = mean(a, 'flip'), f1 = mean(b, 'flip');
    lines.push(`| ${name} | ${r0.toFixed(3)} → ${r1.toFixed(3)} | ${r0 ? ((r1 / r0 - 1) * 100).toFixed(0) + '%' : '-'} | ${f0.toFixed(3)} → ${f1.toFixed(3)} | ${f0 ? ((f1 / f0 - 1) * 100).toFixed(0) + '%' : '-'} | ${mean(a, 'speed').toFixed(2)} → ${mean(b, 'speed').toFixed(2)} |`);
  }
}
const out = arg('out', null); if (out) { fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, lines.join('\n') + '\n'); }
const js = arg('json', null); if (js) { fs.mkdirSync(path.dirname(js), { recursive: true }); fs.writeFileSync(js, JSON.stringify(R, null, 1)); }
console.log(lines.join('\n'));
