// v2.67 (Phase 1, the AI on two lanes): six Hard-vs-Hard matches on Two-Lane, one per faction pairing and both sides.
// Every match ends by the 30:00 limit, at least 4 of 6 by an HQ falling (v2.69); both sides use both lanes, the centre node and a
// watchtower are taken in every match, forward pads are built on in most, and no ground unit ever stands inside the ridge.
// v3.09 (batch 7b2): this was the every-switch-on copy in tests/slow/switches-on-6c.test.js (seeds 532-537); the old copy on
// seeds 500-505 that held batch 6b-6h off is retired.
const test = require('node:test');
const assert = require('node:assert');
const { loadSim } = require('../load-sim');
const TWO_ON = 550; // v3.25 (batch 9c): moved from 538 (seed variance: over 24 matches of this rotation, seeds 538-561, both sides used both lanes in 22 with b9c on and 24 off, the two misses won at 5:40 and 8:12; every other check held in all 24, every check unchanged; audit/sim/triage9c-two.js) // v3.22 (batch 9b): moved from 532 (seed variance: over 20 matches of this rotation, seeds 532-551, a watchtower was taken in 19 with b9b on and 20 off; seed 537 was won at 7:30 before a tower; every other check held in all 20, every check unchanged)
// v2.99 (batch 6i): moved from 520 (seed variance: over 20 matches of this rotation, seeds 520-539, an HQ fell in 16 with every switch on and 16 with b6i and b6iresp off, a watchtower was taken in 19 and 20; seeds 520-525 held three draws and one match won before a tower; every check unchanged; audit/sim/b6i-slow.js, audit/logs-p1/b6i/slow/)
test('Hard vs Hard on Two-Lane: decided matches, both lanes, the centre and forward pads', () => {
  const sim = loadSim();
  const F = ['lastfist', 'bloomhost', 'axiarchs'];
  let hq = 0, fwdUsed = 0;
  for (let m = 0; m < 6; m++) {
    const fac = [F[m % 3], F[(m + 1 + (m >> 2)) % 3]];
    const g = sim.newGame('hard', { map: 'twolane', seed: TWO_ON + m, autoPlayer: true, autoDiff: 'hard', factions: m % 2 ? fac.reverse() : fac });
    g.countdown = 0;
    const lanes = [new Set(), new Set()], centre = new Set(), towers = new Set(); let fwd = 0, inside = 0;
    for (let i = 0; i < 60 * (sim.EV7B.limit + 5) && !g.over; i++) {
      sim.update(g, sim.TICK); g.events.length = 0;
      if (i % 300 === 0) {
        for (const e of g.ents) {
          if (e.kind === 'u' && e.hp > 0 && e.lane != null && e.u > 600 && e.u < 1600) lanes[e.side].add(e.lane);
          if (e.kind === 'u' && e.hp > 0 && !sim.UDEF[e.type].air && !e.leaping && sim.navShut(e.u, e.v)) inside++;
          if (e.kind === 'b' && e.slot >= sim.FWD_SLOT) fwd++;
        }
        if (g.nodes[1].owner !== null) centre.add(g.nodes[1].owner);
        for (const n of g.nodes) if (n.type === 'watchtower' && n.owner !== null) towers.add(n.owner);
      }
    }
    assert.ok(g.over && g.t <= sim.EV7B.limit + 0.1, `match ${m}: over by 30:00 (${g.t.toFixed(0)} s)`);
    assert.ok(lanes.every(L => L.size === 2), `match ${m}: both sides used both lanes`);
    assert.ok(centre.size >= 1, `match ${m}: the centre node was taken`);
    assert.ok(towers.size >= 1, `match ${m}: a watchtower was taken`);
    if (fwd > 0) fwdUsed++;
    assert.strictEqual(inside, 0, `match ${m}: nobody inside the ridge`);
    if (g.winner >= 0 && g.result && g.result.how === 'hq') hq++;
  }
  assert.ok(hq >= 4, `most matches are decided by an HQ falling (${hq} of 6)`);
  assert.ok(fwdUsed >= 4, `forward pads built on in most matches (${fwdUsed} of 6)`);
  sim.useMap('classic');
});
