// Batch 9a, step 3 (v3.20): the fast headless loader and match runner. Nothing here changes a match: the same SIM source, the same
// ticks, the same seeded dice; tests/fast-9a.test.js and audit/sim/fast-proof.js check that the results are identical to
// audit/sim/load.js's. What makes it fast:
//   1. The SIM runs as an ordinary function instead of inside a vm context (every global lookup there goes through a slow path).
//   2. Every unit starts with the same list of fields (audit/sim/fast-keys.json, the optional ones as undefined), and every unit
//      definition has the same fields in the same order, so the engine keeps its compiled code.
//   3. FAST.on (src/sim/rework-2b.js): each unit's definition for a match is worked out once, and a side's view is updated only
//      where a circle of sight moved (visFast in src/sim/fog-update.js).
//   4. One process plays many matches (compiling the SIM costs 5-8 s, a third of a short match), one process per core, no drawing.
// loadFast(opts) has loadSim's shape: opts.file (another build), opts.instrument (code run in the SIM's own scope), opts.map.
const fs = require('fs'), path = require('path');
const L = require('./load');
const KEYS = JSON.parse(fs.readFileSync(path.join(__dirname, 'fast-keys.json'), 'utf8'));
const UPAT = 'corrT: 0, burstCd: 0 };', BPAT = 'shp: 0, maxShp: d.shp || 0, shpT: -99, shpHit: -99 }; // Axiarch', BPAT9 = 'shp: 0, maxShp: bHp9c(g, type, d.shp) || 0, shpT: -99, shpHit: -99 }; // Axiarch';
const FLAGS = ['--single-threaded', '--min-semi-space-size=16', '--max-semi-space-size=32']; // node flags for a match process: one core each, fewer clean-ups
function fastSource(file, keys = true) { // keys false: units keep their own field order (the save's text is then the game's, letter for letter)
  let src = L.simSource(file); if (!keys) return src;
  const add = (pat, ks) => { if (!src.includes(pat)) throw new Error('fast.js: a unit or building literal moved: ' + pat); src = src.split(pat).join(pat.replace(' };', ', ' + ks.map(k => k + ': undefined').join(', ') + ' };')); };
  add(UPAT, KEYS.u); add(src.includes(BPAT) ? BPAT : BPAT9, KEYS.b);
  return src;
}
const BUILD = `;(function () {
  FAST.build = g => { // every definition of game g, each with the same fields in the same order
    const T = Object.keys(UDEF), raw = T.map(t => rwD0(g, t)), same = T.map((t, i) => raw[i] === UDEF[t]), ks = new Set();
    for (const o of [...raw, ...T.map(t => UDEF[t])]) for (const q of Object.keys(o)) ks.add(q);
    const mk = new Function('return function D(o){' + [...ks].map(q => 'this.' + q + '=o.' + q + ';').join('') + '}')();
    const U = T.map(t => new mk(UDEF[t])), m = {};
    T.forEach((t, i) => { m[t] = same[i] ? U[i] : new mk(raw[i]); }); T.forEach((t, i) => { UDEF[t] = U[i]; });
    return m;
  };
  FAST.on = true;
})();`;
function loadFast(seed, opts = {}) {
  Math.random = L.mulberry(seed | 0); // as load.js: only RNG.legacy games and unseeded ones read it
  const names = L.EXPORTS.concat(opts.exports || []);
  const S = new Function('EE_MAP_DATA', `${fastSource(opts.file, opts.keys)}\n${BUILD}\n${opts.instrument || ''}\n;return { ${[...new Set(names)].map(n => `${n}: typeof ${n} === 'undefined' ? undefined : ${n}`).join(', ')}, cur: () => ({ MAP, L, POP_MAX, NODE_U, MAP_LANED, NAV }) };`)(opts.map ? JSON.parse(JSON.stringify(opts.map)) : undefined);
  S.reseed = n => { Math.random = L.mulberry(n | 0); };
  return S;
}
// A game's state for comparing runs: the save without the match log, the stats and the version, fields sorted by name (the fast
// loader's units list their fields in another order).
const canon = o => Array.isArray(o) ? o.map(canon) : o && typeof o === 'object' ? Object.fromEntries(Object.keys(o).sort().map(k => [k, canon(o[k])])) : o;
function stateHash(S, g) { const o = JSON.parse(S.serialize(g, {})); delete o.log; delete o.stats; delete o.v; return require('crypto').createHash('sha256').update(JSON.stringify(canon(o))).digest('hex'); }
module.exports = { loadFast, fastSource, FLAGS, canon, stateHash };
