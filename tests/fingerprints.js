// v3.19 (batch 8a): the seeded fingerprint matches, shared by determinism.test.js (FP_V318) and determinism-v319.test.js (FP_V319), in
// two files so npm test runs them side by side. One match per map family, hashed whole at its end.
//   node tests/fingerprints.js --print [b8a=0]     the hashes of every match on this build (four matches at a time)
const crypto = require('crypto');
const { loadSim } = require('./load-sim');
function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const MATCHES2 = [['classic', ['lastfist', 'bloomhost']], ['twolane', ['axiarchs', 'lastfist']]], RIFT = ['riftcanyon', ['bloomhost', 'axiarchs']], ISLES = ['isles', ['lastfist', 'axiarchs']], CIT = ['citadel', ['axiarchs', 'bloomhost']]; // v3.10: Rift Canyon in FP_V310; v3.11: Shattered Isles in FP_V311
function modern(rw, rwLabel, matches = MATCHES2) {
  const out = [];
  for (const [map, fac] of matches) {
    const sim = loadSim({ random: mulberry(2024) }); Object.assign(sim.REWORK, rw); // the live switches of the set
    const g = sim.newGame('hard', { seed: 7, map, autoPlayer: true, autoDiff: 'hard', factions: fac }); g.countdown = 0;
    for (let i = 0; i < 60 * 1700 && !g.over; i++) { sim.update(g, sim.TICK); g.events.length = 0; }
    const o = JSON.parse(sim.serialize(g, {})); delete o.log; delete o.stats; delete o.v; delete o.tc; if (rwLabel) o.rw = rwLabel; // rwLabel (v3.09): the save's switch record as the set's version wrote it (a label, not play); tc: team colours (never in a SIM-only game; never part of the state)
    out.push(crypto.createHash('sha256').update(JSON.stringify(o) + JSON.stringify({ over: g.over, winner: g.winner })).digest('hex'));
    sim.useMap('classic');
  }
  return out;
}

// v3.19 (batch 8a, Part A): every switch from 7b2 to 7h is permanent; the sets that held one of them off (FP_V308 to FP_V317) are
// retired with those paths. FP_V318 is the baseline. The save's switch record is a label, not play: v3.18 wrote its eight switches
// there, so the check puts v3.18's record back before hashing; everything else is hashed as recorded.
const DUST = ['dustbasin', ['bloomhost', 'axiarchs']];
const FRONT = ['frontier', ['lastfist', 'bloomhost']];
const ALL7 = [...MATCHES2, RIFT, ISLES, CIT, DUST, FRONT];
const RW318_LABEL = Object.fromEntries(['b7b2', 'b7c', 'b7d', 'b7e', 'b7f', 'b7f2', 'b7g', 'b7h'].map(k => [k, true]));
module.exports = { modern, mulberry, ALL7, RW318_LABEL };
if (require.main === module) {
  const { fork } = require('child_process'), i = process.argv.indexOf('--one'), off = process.argv.includes('b8a=0');
  if (i > 0) process.stdout.write(modern(off ? { b8a: false } : {}, off ? RW318_LABEL : null, [ALL7[+process.argv[i + 1]]])[0]);
  else if (process.argv.includes('--print')) {
    const out = []; let k = 0, live = 0;
    const go = () => { while (live < +(process.env.EE_JOBS || 4) && k < ALL7.length) { const n = k++; live++; const c = fork(__filename, ['--one', String(n), ...(off ? ['b8a=0'] : [])], { silent: true }); let t = ''; c.stdout.on('data', d => { t += d; }); c.on('close', () => { out[n] = t; live--; if (k >= ALL7.length && !live) console.log(JSON.stringify(out)); else go(); }); } };
    go();
  }
}
