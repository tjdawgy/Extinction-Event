// v3.17 (batch 7g): the crowd scene. A Bloomhost group (Skitterlings, Spitters, Ravagers) attack-moves from the north field into
// Dust Basin's crater through its north opening, where Last Fist infantry holds just inside; units on the move that stay within 8 px
// over 10 s are counted stuck (the self-play's rule). b7g off and on, over seeds.
//   node audit/sim/b7g-crowd.js [seeds=6]      (EE_HTML: another copy of the game)
const { loadSim } = require('../../tests/load-sim.js');
const N = +(process.argv[2] || 6);
function scene(rw, seed) {
  const sim = loadSim(), g = sim.newGame('normal', { seed, map: 'dustbasin', factions: ['bloomhost', 'lastfist'], rework: Object.assign({}, sim.REWORK, rw) });
  g.countdown = 0; for (const s of g.sides) { s.aiT = 1e9; s.stance = 'hold'; }
  g.ents = g.ents.filter(e => e.kind === 'b' && e.type === 'hq'); sim.directControl(g, 0);
  for (const f of g.fog) { f.vis.fill(1); f.exp.fill(1); }
  const us = [], R = (a => () => (a = (a * 16807) % 2147483647) / 2147483647)(seed * 7 + 1);
  const add = (t, n) => { for (let i = 0; i < n; i++) { const e = sim.spawnUnit(g, 0, t, 880 + R() * 140, -430 - R() * 90); sim.ctlHold(e, e.u, e.v); e.moving = false; us.push(e); } };
  add('skitterling', 24); add('spitter', 8); add('ravager', 4);
  for (let i = 0; i < 20; i++) { const e = sim.spawnUnit(g, 1, i < 8 ? 'tank' : 'heavy', 900 + (i % 5) * 25, -110 + Math.floor(i / 5) * 25); e.moving = false; }
  sim.command(g, 0, us.map(e => e.id), 'attack', 950, 0);
  const pos = {}, stuck = new Set(); let worst = 0;
  for (let i = 0; i < 50 * 60; i++) {
    for (const sd of g.sides) sd.aiT = 1e9; sim.update(g, sim.TICK);
    if (i % 60) continue;
    for (const e of g.ents) if (e.kind === 'u' && e.side === 0 && e.hp > 0 && !sim.UDEF[e.type].air && !e.lt) {
      const p = pos[e.id]; if (!p || !e.moving || Math.hypot(p.u - e.u, p.v - e.v) > 8) { pos[e.id] = { u: e.u, v: e.v, t: g.t }; continue; }
      const d = g.t - p.t; if (d > 10) stuck.add(e.id); worst = Math.max(worst, d);
    }
  }
  const alive = s => g.ents.filter(e => e.kind === 'u' && e.side === s && e.hp > 0).length;
  return { stuck: stuck.size, worst: Math.round(worst), bh: alive(0), lf: alive(1), st: { ...sim.cur().NAV.st7g } };
}
for (const rw of [{ b7g: false }, {}]) {
  const out = []; for (let s = 1; s <= N; s++) out.push(scene(rw, s));
  const sum = k => out.reduce((a, o) => a + o[k], 0);
  console.log(`${rw.b7g === false ? 'b7g off' : 'b7g on '}  stuck units ${sum('stuck')} (scenes with any: ${out.filter(o => o.stuck).length}/${N}, longest ${Math.max(...out.map(o => o.worst))} s)  Bloomhost left ${sum('bh')}  Last Fist left ${sum('lf')}  ${JSON.stringify(out.map(o => o.stuck))} ${JSON.stringify(out[out.length - 1].st)}`);
}
