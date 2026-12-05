// Batch 7b2 (v3.09), Part A: proof that making every REWORK switch permanent changes nothing. The same seeded matches (every
// map, every faction pairing, each difficulty, battlefield conditions, the shuffle option, an idle human side, a save and
// resume, Test Range skirmishes) are played on two builds and their state hashed every 600 ticks (log, stats and the save's
// switch record `rw` left out: a label, not play). The two must be identical at every checkpoint.
//   node audit/sim/identity7b2.js --record out.json [--html other/index.html]   play and write the hashes
//   node audit/sim/identity7b2.js --compare a.json b.json                        compare two recordings
const crypto = require('crypto'), fs = require('fs'), path = require('path'), { fork } = require('child_process');
const { loadSim } = require('./load');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]; };
const H = o => { delete o.log; delete o.stats; delete o.rw; delete o.v; return crypto.createHash('sha1').update(JSON.stringify(o)).digest('hex').slice(0, 16); };
const CASES = [];
const PAIRS = [['lastfist', 'bloomhost'], ['bloomhost', 'axiarchs'], ['axiarchs', 'lastfist'], ['bloomhost', 'lastfist'], ['axiarchs', 'bloomhost'], ['lastfist', 'axiarchs']];
let s = 300;
for (const map of ['classic', 'twolane', 'threelane']) for (const fac of PAIRS) CASES.push({ map, fac, seed: s++, diff: 'hard' });
CASES.push({ map: 'classic', fac: ['lastfist', 'lastfist'], seed: 401, diff: 'normal' }, { map: 'twolane', fac: ['bloomhost', 'bloomhost'], seed: 402, diff: 'easy' }, { map: 'threelane', fac: ['axiarchs', 'axiarchs'], seed: 403, diff: 'normal' });
CASES.push({ map: 'classic', fac: ['axiarchs', 'bloomhost'], seed: 411, diff: 'hard', cond: ['heavyFog', 'scarce'] }, { map: 'twolane', fac: ['lastfist', 'bloomhost'], seed: 412, diff: 'hard', cond: ['meteors', 'richCenter'] }, { map: 'threelane', fac: ['bloomhost', 'axiarchs'], seed: 413, diff: 'hard', cond: ['meteors'] });
CASES.push({ map: 'classic', fac: ['bloomhost', 'axiarchs'], seed: 421, diff: 'hard', shuffle: true }, { map: 'threelane', fac: ['lastfist', 'axiarchs'], seed: 422, diff: 'hard', shuffle: true });
CASES.push({ map: 'classic', fac: ['lastfist', 'axiarchs'], seed: 431, diff: 'hard', idle: true }, { map: 'twolane', fac: ['axiarchs', 'bloomhost'], seed: 432, diff: 'normal', idle: true }, { map: 'threelane', fac: ['bloomhost', 'lastfist'], seed: 433, diff: 'hard', idle: true });
CASES.push({ map: 'twolane', fac: ['bloomhost', 'lastfist'], seed: 441, diff: 'hard', save: true }, { map: 'threelane', fac: ['axiarchs', 'lastfist'], seed: 442, diff: 'hard', save: true });

function play(c, file) {
  const S = loadSim(c.seed, { file });
  const o = { seed: c.seed, map: c.map, autoDiff: c.diff, factions: c.fac };
  if (!c.idle) o.autoPlayer = true;
  if (c.cond) o.cond = c.cond;
  if (c.shuffle) o.shuffle7 = true;
  let g = S.newGame(c.diff, o); g.countdown = 0;
  const hs = [], maxT = c.idle ? 600 : 1810;
  for (let k = 1; !g.over && g.t < maxT; k++) {
    S.update(g, S.TICK); g.events.length = 0;
    if (k % 600 === 0) hs.push(H(JSON.parse(S.serialize(g, {}))));
    if (c.save && k === 36000) { const txt = S.serialize(g, {}); const g2 = S.deserialize(txt); if (!g2) throw new Error('resume failed'); g = g2; g.events = g.events || []; }
  }
  hs.push(H(JSON.parse(S.serialize(g, {}))));
  return { hs, t: Math.round(g.t), w: g.winner };
}
if (process.argv[2] === '--one') {
  process.on('message', ({ i, file }) => { const r = play(CASES[i], file); process.send({ i, ...r }); process.exit(0); });
} else if (arg('compare')) {
  const a = JSON.parse(fs.readFileSync(arg('compare'), 'utf8')), b = JSON.parse(fs.readFileSync(process.argv[process.argv.indexOf('--compare') + 2], 'utf8'));
  let ok = 0, cp = 0;
  for (let i = 0; i < a.length; i++) {
    const x = a[i], y = b[i], c = CASES[i], same = !!y && x.hs.length === y.hs.length && x.hs.every((h, j) => h === y.hs[j]);
    if (same) ok++; cp += x.hs.length;
    const k = !same && y ? x.hs.findIndex((h, j) => h !== y.hs[j]) : -1;
    console.log(`${String(i + 1).padStart(2)} ${c.map.padEnd(9)} ${c.fac.join('-').padEnd(19)} ${c.diff.padEnd(6)} ${[c.cond && c.cond.join('+'), c.shuffle && 'shuffle', c.idle && 'idle human', c.save && 'save+resume'].filter(Boolean).join(' ').padEnd(14)} ${String(x.t).padStart(5)} s, winner ${x.w}: ${same ? 'identical' : 'DIFFERENT (first at checkpoint ' + k + ')'}`);
  }
  const ta = a.range, tb = b.range; const rangeSame = JSON.stringify(ta) === JSON.stringify(tb);
  console.log(`${ok} of ${a.length} matches identical (${cp} checkpoints); Test Range skirmishes ${rangeSame ? 'identical' : 'DIFFERENT'} (${(ta || []).length})`);
  process.exit(ok === a.length && rangeSame ? 0 : 1);
} else {
  const out = arg('record'), file = arg('html') ? path.resolve(arg('html')) : undefined, J = +arg('jobs', '4');
  const res = new Array(CASES.length); let next = 0, live = 0;
  // Test Range: a few seeded skirmishes of every faction's units, played to the end (rangeGame / rangeStep)
  const range = [];
  for (const [a, b] of [['lastfist', 'bloomhost'], ['bloomhost', 'axiarchs'], ['axiarchs', 'lastfist']]) range.push(rangeSk(file, a, b));
  const go = () => {
    while (live < J && next < CASES.length) {
      const i = next++, c = fork(__filename, ['--one']); live++;
      c.on('message', m => { res[m.i] = { hs: m.hs, t: m.t, w: m.w }; });
      c.on('exit', () => { live--; process.stdout.write('.'); if (next < CASES.length) go(); else if (live === 0) { fs.writeFileSync(out, JSON.stringify(Object.assign({}, res, { range, length: res.length }))); console.log('\nwrote ' + out); } });
      c.send({ i, file });
    }
  };
  go();
}
// One Test Range skirmish: every unit type of faction a against every unit type of faction b, seeded, Attack on both sides
function rangeSk(file, fa, fb) {
  const vm = require('vm'), { simSource, mulberry } = require('./load');
  const ctx = vm.createContext({ console }); vm.runInContext(`Math.random = (${mulberry.toString()})(5);`, ctx);
  vm.runInContext(`${simSource(file)}\n;this.__r = { rangeGame, rangeUnits, rangeStep, rangeMode, rangeTypes };`, ctx);
  const R = ctx.__r, g = R.rangeGame({ seed: 5, factions: [fa, fb] });
  let i = 0; for (const t of R.rangeTypes(fa)) { R.rangeUnits(g, 0, t, 400 + (i % 5) * 30, -150 + Math.floor(i / 5) * 60, 1); i++; }
  i = 0; for (const t of R.rangeTypes(fb)) { R.rangeUnits(g, 1, t, 900 + (i % 5) * 30, -150 + Math.floor(i / 5) * 60, 1); i++; }
  R.rangeMode(g, 0, 'attack'); R.rangeMode(g, 1, 'attack');
  const hs = [];
  for (let k = 1; k <= 60 * 120; k++) { R.rangeStep(g); if (k % 600 === 0) hs.push(crypto.createHash('sha1').update(JSON.stringify(g.ents.map(e => [e.id, e.type, Math.round(e.u * 100), Math.round(e.v * 100), Math.round(e.hp * 100)]))).digest('hex').slice(0, 16)); }
  return hs;
}
