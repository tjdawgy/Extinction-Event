// v3.14 (batch 7f1): the Dust Basin smoke run, one Hard-vs-Hard match per call (every switch on): errors, stuck ground units (an
// order to move, under 8 px in 10 s), the first fight, how it ended and when. No balance bars (7f2).
//   node audit/sim/b7f-smoke.js <i>   (i 0-17: the 9 ordered faction pairs × seeds 1, 2) → one JSON line
const S = require('../../tests/load-sim.js').loadSim();
const F = ['lastfist', 'bloomhost', 'axiarchs'], i = +process.argv[2], pair = i % 9, seed = 1 + Math.floor(i / 9), f0 = F[Math.floor(pair / 3)], f1 = F[pair % 3];
const out = { i, f0, f1, seed, err: null };
try {
  const g = S.newGame('hard', { seed, map: 'dustbasin', autoPlayer: true, autoDiff: 'hard', factions: [f0, f1] }); g.countdown = 0;
  const pos = {}, stuck = new Map(); let fight = null;
  while (!g.over && g.t < 1810) {
    for (let k = 0; k < 60; k++) S.update(g, S.TICK);
    for (const e of g.ents) if (e.kind === 'u' && e.hp > 0 && !S.UDEF[e.type].air) {
      const p = pos[e.id]; if (!p || Math.hypot(p.u - e.u, p.v - e.v) > 8 || !e.moving) { pos[e.id] = { u: e.u, v: e.v, t: g.t }; continue; }
      const d = g.t - p.t; if (d > 10) stuck.set(e.id, { type: e.type, u: Math.round(e.u), v: Math.round(e.v), s: Math.round(Math.max(d, (stuck.get(e.id) || {}).s || 0)), t: Math.round(g.t) });
    }
    if (fight == null && g.ents.some(e => e.kind === 'u' && e.hp > 0 && e.hp < e.maxHp)) fight = Math.round(g.t);
  }
  Object.assign(out, { over: !!g.over, winner: g.winner, t: Math.round(g.t), why: g.result ? g.result.how : null, fight, stuck: [...stuck.values()], hq: g.sides.map(s => Math.round(s.hq.hp)), nodes: g.nodes.map(n => n.owner == null ? '.' : n.owner).join(''), st7: S.NAV.st7 });
} catch (e) { out.err = String(e && e.stack || e).slice(0, 400); }
console.log(JSON.stringify(out));
