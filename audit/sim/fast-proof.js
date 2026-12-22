// Batch 9a, step 3: proof that the fast headless loader (audit/sim/fast.js) plays exactly the game's matches: tests/fingerprints.js's
// seven whole matches (every map family) through it must give the pinned fingerprints, letter for letter, and the same matches
// with the uniform unit fields on (the search's setting) and played one after another in one process must end in the same state.
//   node audit/sim/fast-proof.js [--jobs 4] [--only 0,1]
const { fork } = require('child_process'), crypto = require('crypto'), path = require('path');
const { ALL7 } = require('../../tests/fingerprints');
const F = require('./fast');
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : d; };
const RW = JSON.parse(arg('rw', '{}'));
function play(S, [map, fac]) {
  S.reseed(2024); Object.assign(S.REWORK, RW);
  const g = S.newGame('hard', { seed: 7, map, autoPlayer: true, autoDiff: 'hard', factions: fac }); g.countdown = 0;
  for (let i = 0; i < 60 * 1700 && !g.over; i++) { S.update(g, S.TICK); g.events.length = 0; }
  return g;
}
// The pinned fingerprints' own hash (tests/fingerprints.js modern): label = the save's switch record as the pinned version wrote it
function pinHash(S, g, label) { const o = JSON.parse(S.serialize(g, {})); delete o.log; delete o.stats; delete o.v; delete o.tc; if (label) o.rw = label; return crypto.createHash('sha256').update(JSON.stringify(o) + JSON.stringify({ over: g.over, winner: g.winner })).digest('hex'); }
module.exports = { play, pinHash };
if (require.main === module) {
  const one = arg('one', null), label = JSON.parse(arg('label', 'null'));
  if (one !== null) {
    const m = ALL7[+one], S = F.loadFast(1, { keys: false }), g = play(S, m), pin = pinHash(S, g, label), st = F.stateHash(S, g);
    const S2 = F.loadFast(1); const a = F.stateHash(S2, play(S2, m)); play(S2, ALL7[0]); const b = F.stateHash(S2, play(S2, m)); // again in the same process, after another match
    process.send({ i: +one, pin, same: a === st, again: b === st });
  } else {
    const want = JSON.parse(arg('want', 'null')), ids = (arg('only', '') || ALL7.map((_, i) => i).join()).split(',').map(Number), out = []; let live = 0, k = 0; const t0 = Date.now();
    const go = () => { while (live < +arg('jobs', '4') && k < ids.length) { live++; const c = fork(__filename, ['--one', String(ids[k++]), '--rw', JSON.stringify(RW), '--label', JSON.stringify(label)], { execArgv: F.FLAGS }); c.on('message', r => { out[r.i] = r; console.log(ALL7[r.i][0], r.pin, r.same ? 'same' : 'DIFFERENT', r.again ? 'same again' : 'DIFFERENT AGAIN', ((Date.now() - t0) / 60000).toFixed(1) + ' min'); }); c.on('exit', () => { live--; go(); if (!live && k >= ids.length) console.log(JSON.stringify(out.map(r => r && r.pin))); }); } };
    go();
  }
}
