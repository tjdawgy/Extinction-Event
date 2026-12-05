// v2.70 (Phase 1, Three-Lane): six Hard-vs-Hard matches on Three-Lane, one per faction pairing and both sides (seeds 606-611).
// Every match ends by the 30:00 limit, most by an HQ falling; the centre (a Supply Cache since 7a: taken once, then depleted) and a
// watchtower are taken; nobody stands inside a wall; forward pads and two capture groups at once in most matches. Every faction but
// the Axiarchs uses all three lanes; the Axiarch AI keeps one army on a focus lane at a time (batch 6e) and moves it between lanes
// (two lanes at least). v3.09 (batch 7b2): this was tests/slow/switches-on-6e.test.js; the old copy that held batches 6e, 7a and
// 7b off is retired, and so is tests/slow/switches-on-7a.test.js (the same matches and checks with batch 6e's lane play held off).
const test = require('node:test');
const assert = require('node:assert');
const { loadSim } = require('../load-sim');

const sim = loadSim();
const F = ['lastfist', 'bloomhost', 'axiarchs'];
test('Hard vs Hard on Three-Lane: decided matches; the other factions use all three lanes, the Axiarchs move one army between lanes; the crossings and the centre', () => {
  let hq = 0, both = 0, fwdUsed = 0;
  for (let m = 0; m < 6; m++) {
    const fac = [F[m % 3], F[(m + 1 + (m >> 2)) % 3]];
    const g = sim.newGame('hard', { map: 'threelane', seed: 606 + m, autoPlayer: true, autoDiff: 'hard', factions: m % 2 ? fac.reverse() : fac });
    g.countdown = 0;
    assert.ok(g.n7 && g.nodes[1].t7 === 'cache', 'the centre is a Supply Cache');
    const lanes = [new Set(), new Set()], centre = new Set(), towers = new Set(); let fwd = 0, inside = 0, two = 0;
    for (let i = 0; i < 60 * (sim.EV7B.limit + 5) && !g.over; i++) {
      sim.update(g, sim.TICK); g.events.length = 0;
      if (i % 300 === 0) {
        for (const e of g.ents) {
          if (e.kind === 'u' && e.hp > 0 && e.lane != null && e.u > 700 && e.u < 1600) lanes[e.side].add(e.lane);
          if (e.kind === 'u' && e.hp > 0 && !sim.UDEF[e.type].air && !e.leaping && sim.navShut(e.u, e.v)) inside++;
          if (e.kind === 'b' && e.slot >= sim.FWD_SLOT) fwd++;
        }
        if (g.nodes[1].owner !== null) centre.add(g.nodes[1].owner);
        if (g.nodes[1].dp7) centre.add('taken'); // v3.07 (b7a): Three-Lane's centre is a Supply Cache: taken once, then depleted with no owner
        for (const n of g.nodes) if (n.type === 'watchtower' && n.owner !== null) towers.add(n.owner);
        if (g.sides.some(s => s.capT && s.capT2)) two++;
      }
    }
    assert.ok(g.over && g.t <= sim.EV7B.limit + 0.1, `match ${m}: over by 30:00 (${g.t.toFixed(0)} s)`);
    g.sides.forEach((sd, s) => {
      if (sd.faction === 'axiarchs') assert.ok(lanes[s].size >= 2, `match ${m}: the Axiarch side moved its army between lanes (${[...lanes[s]]})`);
      else assert.strictEqual(lanes[s].size, 3, `match ${m}: ${sd.faction} used all three lanes (${[...lanes[s]]})`);
    });
    assert.ok(centre.size >= 1 && towers.size >= 1, `match ${m}: the centre and a watchtower were taken`);
    assert.strictEqual(inside, 0, `match ${m}: nobody inside a wall`);
    if (fwd > 0) fwdUsed++;
    if (two > 0) both++;
    if (g.winner >= 0 && g.result && g.result.how === 'hq') hq++;
  }
  assert.ok(hq >= 4, `most matches are decided by an HQ falling (${hq} of 6)`);
  assert.ok(fwdUsed >= 4, `forward pads built on in most matches (${fwdUsed} of 6)`);
  assert.ok(both >= 4, `two capture groups at once in most matches (${both} of 6)`);
});
