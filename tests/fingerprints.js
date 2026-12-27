// v3.19 (batch 8a): the seeded fingerprint matches: one match per map family, hashed whole at its end. v3.20 (batch 9a): the whole
// matches are in the slow suite, one file a set (tests/slow/determinism-v318, -v319, -v320, -v322), played through the fast loader
// (audit/sim/fast.js, letter for letter the game's); npm test plays the first SHORT s of each through the plain loader (tests/determinism.test.js).
//   node tests/fingerprints.js --print [b8a=0] [b9a=0] [b9b=0] [fixTap=0] [b9c=0] [b9d=0] [b9e=0] [--short]     the hashes of every match on this build (four matches at a time)
const crypto = require('crypto');
const { loadSim } = require('./load-sim');
function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const MATCHES2 = [['classic', ['lastfist', 'bloomhost']], ['twolane', ['axiarchs', 'lastfist']]], RIFT = ['riftcanyon', ['bloomhost', 'axiarchs']], ISLES = ['isles', ['lastfist', 'axiarchs']], CIT = ['citadel', ['axiarchs', 'bloomhost']]; // v3.10: Rift Canyon in FP_V310; v3.11: Shattered Isles in FP_V311
const SHORT = 150, digest = (sim, g, rwLabel) => { const o = JSON.parse(sim.serialize(g, {})); delete o.log; delete o.stats; delete o.v; delete o.tc; if (rwLabel) o.rw = rwLabel; return crypto.createHash('sha256').update(JSON.stringify(o) + JSON.stringify({ over: g.over, winner: g.winner })).digest('hex'); };
function short(rw, rwLabel, matches = ALL7, sim = loadSim({ random: mulberry(2024) })) { // the first SHORT s of each, the plain loader (or another)
  const out = []; Object.assign(sim.REWORK, rw);
  for (const [map, fac] of matches) { const g = sim.newGame('hard', { seed: 7, map, autoPlayer: true, autoDiff: 'hard', factions: fac }); g.countdown = 0; for (let i = 0; i < 60 * SHORT && !g.over; i++) { sim.update(g, sim.TICK); g.events.length = 0; } out.push(digest(sim, g, rwLabel).slice(0, 24)); }
  return out;
}
function modern(rw, rwLabel, matches = MATCHES2) {
  const out = [];
  for (const [map, fac] of matches) {
    const sim = require('../audit/sim/fast').loadFast(2024, { keys: false }); sim.reseed(2024); Object.assign(sim.REWORK, rw); // the live switches of the set
    const g = sim.newGame('hard', { seed: 7, map, autoPlayer: true, autoDiff: 'hard', factions: fac }); g.countdown = 0;
    for (let i = 0; i < 60 * 1700 && !g.over; i++) { sim.update(g, sim.TICK); g.events.length = 0; }
    for (const l of Array.isArray(rwLabel) ? rwLabel : [rwLabel]) out.push(digest(sim, g, l)); // rwLabel (v3.09): the save's switch record as the set's version wrote it (a label, not play); tc: team colours (never in a SIM-only game; never part of the state)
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
const RW324_LABEL = { b8a: true, b9a: true, fixTap: true, b9b: true }; // v3.24's own order
const RW325_LABEL = { b8a: true, b9a: true, fixTap: true, b9c: true, b9b: true }; // v3.25's
const RW327_LABEL = { b8a: true, b9a: true, fixTap: true, b9c: true, b9d: true, b9b: true }; // v3.27's
const SETS = { v318: [{ b9e: false, b9d: false, b9c: false, fixTap: false, b8a: false, b9a: false, b9b: false }, RW318_LABEL], v319: [{ b9e: false, b9d: false, b9c: false, fixTap: false, b9a: false, b9b: false }, { b8a: true }], v320: [{ b9e: false, b9d: false, b9c: false, fixTap: false, b9b: false }, { b8a: true, b9a: true }], v322: [{ b9e: false, b9d: false, b9c: false, fixTap: false }, { b8a: true, b9a: true, b9b: true }], v324: [{ b9e: false, b9d: false, b9c: false }, RW324_LABEL], v325: [{ b9e: false, b9d: false }, RW325_LABEL], v327: [{ b9e: false }, RW327_LABEL], v328: [{}, null] }; // each version's switches and the switch record it saved
module.exports = { modern, short, mulberry, ALL7, RW318_LABEL, SETS, SHORT };
if (require.main === module) {
  const { fork } = require('child_process'), i = process.argv.indexOf('--one'), [rw, label] = SETS[process.argv.includes('b8a=0') ? 'v318' : process.argv.includes('b9a=0') ? 'v319' : process.argv.includes('b9b=0') ? 'v320' : process.argv.includes('fixTap=0') ? 'v322' : process.argv.includes('b9c=0') ? 'v324' : process.argv.includes('b9d=0') ? 'v325' : process.argv.includes('b9e=0') ? 'v327' : 'v328'];
  if (process.argv.includes('--short')) console.log(JSON.stringify(short(rw, label)));
  else if (i > 0) process.stdout.write(modern(rw, label, [ALL7[+process.argv[i + 1]]])[0]);
  else if (process.argv.includes('--print')) {
    const out = []; let k = 0, live = 0;
    const go = () => { while (live < +(process.env.EE_JOBS || 4) && k < ALL7.length) { const n = k++; live++; const c = fork(__filename, ['--one', String(n), ...process.argv.slice(3)], { silent: true }); let t = ''; c.stdout.on('data', d => { t += d; }); c.on('close', () => { out[n] = t; live--; if (k >= ALL7.length && !live) console.log(JSON.stringify(out)); else go(); }); } };
    go();
  }
}
