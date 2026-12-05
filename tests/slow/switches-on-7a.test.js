// Batch 7a (v3.07): the switches-on counterpart of tests/slow/threelane-match.test.js, which holds b7a and b7ring off. The same
// six Hard-vs-Hard Three-Lane matches (seeds 606-611, batch 6e's lane play off as there) with batch 7a on: every match ends by
// 27:00, both sides use all three lanes, the centre (a Supply Cache: taken once, then depleted) and a watchtower are taken,
// nobody stands inside a wall, forward pads and two capture groups in most matches. With node types fewer Three-Lane matches end
// at an HQ (13 of 20 on against 18 of 20 off, seeds 600-619, audit/logs-p1/b7a/classify/threelane-*.log), so the bar is half.
const test = require('node:test');
const assert = require('node:assert');
const { loadSim } = require('../load-sim');

const sim = loadSim(); sim.REWORK.b6elane = false;
const F = ['lastfist', 'bloomhost', 'axiarchs'];
test('on (7a): Hard vs Hard on Three-Lane with node types: decided matches, all three lanes, the crossings and the centre', () => {
  assert.ok(sim.REWORK.b7a && sim.REWORK.b7ring, 'batch 7a on');
  let hq = 0, both = 0, fwdUsed = 0;
  for (let m = 0; m < 6; m++) {
    const fac = [F[m % 3], F[(m + 1 + (m >> 2)) % 3]];
    const g = sim.newGame('hard', { map: 'threelane', seed: 606 + m, autoPlayer: true, autoDiff: 'hard', factions: m % 2 ? fac.reverse() : fac });
    g.countdown = 0;
    assert.ok(g.n7 && g.nodes[1].t7 === 'cache', 'the centre is a Supply Cache');
    const lanes = [new Set(), new Set()], towers = new Set(); let centre = false, fwd = 0, inside = 0, two = 0;
    for (let i = 0; i < 60 * ((sim.REWORK.b7b ? sim.EV7B.limit : sim.EXT.limit) + 5) && !g.over; i++) {
      sim.update(g, sim.TICK); g.events.length = 0;
      if (i % 300 === 0) {
        for (const e of g.ents) {
          if (e.kind === 'u' && e.hp > 0 && e.lane != null && e.u > 700 && e.u < 1600) lanes[e.side].add(e.lane);
          if (e.kind === 'u' && e.hp > 0 && !sim.UDEF[e.type].air && !e.leaping && sim.navShut(e.u, e.v)) inside++;
          if (e.kind === 'b' && e.slot >= sim.FWD_SLOT) fwd++;
        }
        if (g.nodes[1].owner !== null || g.nodes[1].dp7) centre = true;
        for (const n of g.nodes) if (n.type === 'watchtower' && n.owner !== null) towers.add(n.owner);
        if (g.sides.some(s => s.capT && s.capT2)) two++;
      }
    }
    assert.ok(g.over && g.t <= (sim.REWORK.b7b ? sim.EV7B.limit : sim.EXT.limit) + 0.1, `match ${m}: over by 27:00 (${g.t.toFixed(0)} s)`);
    assert.ok(lanes.every(L => L.size === 3), `match ${m}: both sides used all three lanes`);
    assert.ok(centre && towers.size >= 1, `match ${m}: the centre and a watchtower were taken`);
    assert.strictEqual(inside, 0, `match ${m}: nobody inside a wall`);
    if (fwd > 0) fwdUsed++;
    if (two > 0) both++;
    if (g.winner >= 0 && g.result && g.result.how === 'hq') hq++;
  }
  assert.ok(hq >= 3, `half the matches are decided by an HQ falling (${hq} of 6)`);
  assert.ok(fwdUsed >= 4, `forward pads built on in most matches (${fwdUsed} of 6)`);
  assert.ok(both >= 4, `two capture groups at once in most matches (${both} of 6)`);
});
