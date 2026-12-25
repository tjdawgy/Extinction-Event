// Batch 9c, step 5: a short refresh of the AI's settings on the new numbers. Every personality of ROSTER9 starts from its shipped setting.
//   node audit/sim/refresh9c.js run [--hours 1.9] [--out DIR] [--only lastfist:aggressor]    resumable: goes on where it stopped (cands.jsonl, matches.jsonl in DIR)
//   node audit/sim/refresh9c.js report [--out DIR]               what each stage found, and the settings that beat the shipped ones
// S1: the shipped setting, the same with armyFirst switched, and 6 changed ones (the Aggressor 11) × 8 matches, one a map; S2: the shipped one and the
// best 2 × 16; S3: the shipped one and the best 1 × 32, on seeds and opponents nothing was chosen on. A new setting replaces the shipped one only if it
// won more of S3's matches. Every setting of a personality meets the same opponents (the shipped personalities of the other two factions) on the
// same seeds and seats. A draw counts as half.
const fs = require('fs'), path = require('path'), { runJobs } = require('./farm'), Y = require('./styles9b'), D = require('./dial-space');
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : d; }, OUT = arg('out', 'audit/logs-p1/b9c/refresh'), f = n => path.join(OUT, n);
const read = n => fs.existsSync(f(n)) ? fs.readFileSync(f(n), 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l)) : [], add = (n, o) => fs.appendFileSync(f(n), JSON.stringify(o) + '\n');
const FA = ['lastfist', 'bloomhost', 'axiarchs'], MAPS = ['frontier', 'dustbasin', 'citadel', 'isles', 'riftcanyon', 'threelane', 'twolane', 'classic'], SIM = require('./fast').loadFast(1, { exports: ['roster9c'] }), ROS = SIM.ROSTER9;
const every = FA.flatMap(fc => Object.keys(ROS[fc]).map(w => [fc, w])), all = arg('only') ? every.filter(x => arg('only').split(',').includes(x.join(':'))) : every, STAGE = { S1: { n: 8, keep: 0 }, S2: { n: 16, keep: 2 }, S3: { n: 32, keep: 1 } };
const rng = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
// a dial space for this personality, flat names (mix.air); its style's own limits hold
const spaceOf = (fc, w) => { if (Y.STYLE[fc][w]) return Y.spaceOf(fc, w); const S = { ...D.SPACE }; for (const t of Y.UNITS[fc]) S['units.' + t] = { lo: 0.4, hi: 3, step: 0.2 }; return S; };
const pick = (R, d, v) => { if (d.c) { const o = d.c.filter(x => x !== v); return o.length ? o[Math.floor(R() * o.length)] : v; } const cl = x => +Math.min(d.hi, Math.max(d.lo, x)).toFixed(4); if (typeof v !== 'number' || R() < 0.2) return cl(d.lo + Math.floor(R() * (Math.round((d.hi - d.lo) / d.step) + 1)) * d.step); return cl(v + (R() < 0.5 ? -1 : 1) * d.step * (1 + Math.floor(R() * 3))); };
const get = (o, k) => { const [a, b] = k.split('.'); return b ? (o[a] || {})[b] : o[a]; };
function put(o, k, v, fc) { if (k === 'exPads') o.exPads = D.PADS[v]; else if (k === 'sig') o.sig = { [fc]: v }; else if (k.includes('.')) { const [a, b] = k.split('.'); o[a] = { ...(o[a] || {}), [b]: v }; } else o[k] = v; if (k === 'ferFrom') o.ferHome = Math.min(v, o.ferHome || v); }
function change(R, fc, w, set) { const S = spaceOf(fc, w), keys = Object.keys(S), o = JSON.parse(JSON.stringify(set)), n = 3 + Math.floor(R() * 5), ch = []; while (ch.length < n) { const k = keys[Math.floor(R() * keys.length)]; if (ch.some(x => x[0] === k)) continue; const v = pick(R, S[k], get(o, k)); put(o, k, v, fc); ch.push([k, v]); } return { set: o, ch }; }
// The Aggressor lost 93% in round 1: it stays an early attacker, but these four build an economy behind the attack
const GROW = { upgrades: 'greedy', refineries: 1, upgradeAt: -75 }, SURE = { ...GROW, attackEdge: 1, leadEdge: 1.3, fieldEdge: 1, 'mix.cheap': 1.3, 'mix.air': 1 };
const HAND = [{ ...GROW, opening: 'pressure' }, { ...GROW, opening: 'rush' }, { ...SURE, opening: 'pressure' }, { ...SURE, opening: 'pressure', contest: 1.3, engage: 1.3, 'units.artillery': 1 }];
function cands() {
  let id = 0; const out = []; all.forEach(([fc, w], i) => {
    const R = rng(0x9C000 + i * 7919), X = SIM.roster9c({ rw: { b9c: true } }, fc, w), base = X.base, now = X.set, af = now.armyFirst === undefined ? w === 'aggressor' : now.armyFirst, flip = { ...now, armyFirst: !af }, add1 = (set, ch) => out.push({ id: id++, fc, w, base, set, ch });
    add1(now, 'shipped'); add1(flip, [['armyFirst', !af]]); const n = w === 'aggressor' ? 11 : 6;
    for (let k = 0; k < n; k++) { if (w === 'aggressor' && HAND[k]) { const o = JSON.parse(JSON.stringify(now)); for (const q in HAND[k]) put(o, q, HAND[k][q], fc); add1(o, Object.entries(HAND[k])); continue; } const from = af || k % 2 ? now : flip, c = change(R, fc, w, from); add1(c.set, from === flip ? [['armyFirst', true], ...c.ch] : c.ch); }
  }); return out;
}
function jobsOf(stage, C, ms) {
  const J = []; all.forEach(([fc, w], i) => {
    const mine = C.filter(c => c.fc === fc && c.w === w), foes = every.filter(x => x[0] !== fc); let play = mine;
    if (stage !== 'S1') { const q = stage === 'S2' ? ['S1'] : ['S1', 'S2'], in2 = stage === 'S3' ? new Set(ms.filter(m => m.st === 'S2').map(m => m.c)) : null, sc = c => { const a = ms.filter(m => m.c === c.id && q.includes(m.st)); return a.reduce((s, m) => s + pts(m), 0) / a.length; }; play = [mine[0], ...mine.slice(1).filter(c => !in2 || in2.has(c.id)).sort((a, b) => sc(b) - sc(a) || a.id - b.id).slice(0, STAGE[stage].keep)]; }
    const si = Object.keys(STAGE).indexOf(stage), step = foes.length % 7 ? 7 : 5;
    for (const c of play) for (let k = 0; k < STAGE[stage].n; k++) { const mi = k % 8, me = (k + (k >> 3) + i) % 2, foe = foes[(k * step + i * 3 + si * 5) % foes.length]; J.push({ st: stage, c: c.id, k, map: MAPS[mi], me, foe, seed: 1900000 + si * 100000 + i * 100 + k }); }
  }); return J.sort((a, b) => MAPS.indexOf(a.map) - MAPS.indexOf(b.map));
}
const pts = m => m.w === m.me ? 1 : m.w === 0 || m.w === 1 ? 0 : 0.5, keyOf = j => `${j.st}:${j.c}:${j.k}`;
function toFarm(j, C) { const c = C[j.c], o = { map: j.map, f: [], p: [null, null], who: [null, null], dials: [null, null], seed: j.seed }; o.f[j.me] = c.fc; o.p[j.me] = c.base; o.dials[j.me] = { style: c.base, ...c.set }; o.f[1 - j.me] = j.foe[0]; o.who[1 - j.me] = j.foe[1]; return o; }
async function run() {
  fs.mkdirSync(OUT, { recursive: true }); const until = Date.now() + +arg('hours', '1.9') * 3600000; if (!read('cands.jsonl').length) for (const c of cands()) add('cands.jsonl', c); const C = read('cands.jsonl');
  for (const st of Object.keys(STAGE)) {
    const ms = read('matches.jsonl'), done = new Set(ms.map(keyOf)), J = jobsOf(st, C, ms.filter(m => m.st !== st)), todo = J.filter(j => !done.has(keyOf(j))); if (!todo.length) continue; if (Date.now() >= until) return; let n = 0; const t0 = Date.now();
    await runJobs(todo.map(j => toFarm(j, C)), { until, onResult: (r, _, i) => { n++; add('matches.jsonl', { ...todo[i], t: r.t, w: r.w, how: r.how }); } });
    console.log(`${st}: ${n} matches in ${((Date.now() - t0) / 3600000).toFixed(2)} h; ${todo.length - n} left`); if (n < todo.length) return;
  } console.log('REFRESH DONE');
}
function report() {
  const C = read('cands.jsonl'), ms = read('matches.jsonl'), s = (c, st) => { const a = ms.filter(m => m.c === c.id && m.st === st); return a.length ? `${a.reduce((x, m) => x + pts(m), 0)}/${a.length}` : '-'; }, win = {};
  console.log('| personality | shipped S1, S2, S3 | best new S1, S2, S3 | kept | what changed |\n|---|---|---|---|---|');
  for (const [fc, w] of all) { const mine = C.filter(c => c.fc === fc && c.w === w), a = mine[0], b = mine.slice(1).find(c => ms.some(m => m.c === c.id && m.st === 'S3')); if (!b) { const S = mine.map(c => s(c, 'S1')).join(' '); console.log(`| ${fc} ${w} | ${S} | | | |`); continue; } const v = c => ms.filter(m => m.c === c.id && m.st === 'S3').reduce((x, m) => x + pts(m), 0), keep = v(b) > v(a); if (keep) (win[fc] = win[fc] || {})[w] = b.set; console.log(`| ${fc} ${w} | ${['S1', 'S2', 'S3'].map(x => s(a, x)).join(', ')} | ${['S1', 'S2', 'S3'].map(x => s(b, x)).join(', ')} | ${keep ? 'new' : 'shipped'} | ${b.ch.map(x => x.join(' ')).join(', ')} |`); }
  if (ms.some(m => m.st === 'S3')) fs.writeFileSync(f('winners.json'), JSON.stringify(win, null, 1));
}
module.exports = { cands, jobsOf, toFarm, all }; if (require.main === module) (process.argv[2] === 'run' ? run() : report());
