// Batch 9e, step 3: a short search again for two personalities on the new numbers: Last Fist's Turtle and the Axiarch Trickster. Resumable.
//   node audit/sim/refresh9e.js run --only lastfist:turtle [--hours 1.9] [--out DIR]     node audit/sim/refresh9e.js report [--out DIR]
// S1: the shipped setting and 15 changed ones (3 to 7 dials each) × 12 matches; S2: the shipped one and the best 4 × 24; S3: the shipped one
// and the best 1 × 72 on seeds nothing was chosen on. A new setting ships only if it won more of S3. Every setting meets the same opponents, maps,
// seeds, seats and openings (rolled by the personality's own weights). A draw counts half. Opponents: the other factions' shipped Hards on all
// eight maps; for the Trickster every second match is its own shipped Normal, as its fault was a Hard no better than that.
const fs = require('fs'), path = require('path'), { runJobs } = require('./farm'), Y = require('./styles9b'), D = require('./dial-space');
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : d; }, OUT = arg('out', 'audit/logs-p1/b9e/refresh'), f = n => path.join(OUT, n);
const read = n => fs.existsSync(f(n)) ? fs.readFileSync(f(n), 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l)) : [], add = (n, o) => fs.appendFileSync(f(n), JSON.stringify(o) + '\n');
const MAPS = ['frontier', 'classic', 'citadel', 'twolane', 'isles', 'riftcanyon', 'threelane', 'dustbasin'], SIM = require('./fast').loadFast(1, { exports: ['roster9c', 'open9d', 'OPENS9D', 'REWORK'] }), ROS = SIM.ROSTER9;
const ALL = [['lastfist', 'turtle'], ['axiarchs', 'trickster']], only = arg('only') ? ALL.filter(x => arg('only').split(',').includes(x.join(':'))) : ALL, STAGE = { S1: { n: 12, keep: 0 }, S2: { n: 24, keep: 4 }, S3: { n: 72, keep: 1 } }, NEW = 15;
const every = Object.keys(ROS).flatMap(fc => Object.keys(ROS[fc]).map(w => [fc, w])), live = { rw: SIM.REWORK };
const rng = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const pick = (R, d, v) => { if (d.c) { const o = d.c.filter(x => x !== v); return o.length ? o[Math.floor(R() * o.length)] : v; } const cl = x => +Math.min(d.hi, Math.max(d.lo, x)).toFixed(4); if (typeof v !== 'number' || R() < 0.2) return cl(d.lo + Math.floor(R() * (Math.round((d.hi - d.lo) / d.step) + 1)) * d.step); return cl(v + (R() < 0.5 ? -1 : 1) * d.step * (1 + Math.floor(R() * 3))); };
const get = (o, k) => { const [a, b] = k.split('.'); return b ? (o[a] || {})[b] : o[a]; };
function put(o, k, v, fc) { if (k === 'exPads') o.exPads = D.PADS[v]; else if (k === 'sig') o.sig = { [fc]: v }; else if (k.includes('.')) { const [a, b] = k.split('.'); o[a] = { ...(o[a] || {}), [b]: v }; } else o[k] = v; if (k === 'ferFrom') o.ferHome = Math.min(v, o.ferHome || v); }
function change(R, fc, w, set) { const S = Y.spaceOf(fc, w), keys = Object.keys(S).filter(k => k !== 'opening'), o = JSON.parse(JSON.stringify(set)), n = 3 + Math.floor(R() * 5), ch = []; while (ch.length < n) { const k = keys[Math.floor(R() * keys.length)]; if (ch.some(x => x[0] === k)) continue; const v = pick(R, S[k], get(o, k)); put(o, k, v, fc); ch.push([k, v]); } return { set: o, ch }; }
// Starting points by hand: what each one's record suggests (docs/BALANCE_AUDIT.md 33)
const HAND = {
  'lastfist:turtle': [
    { upgrades: 'greedy', refineries: 1, upgradeAt: -75 }, { upgrades: 'greedy', refineries: 1, upgradeAt: -75, turrets: 1, openAt: 0, contestAt: 300 }, { turrets: 1, waveSize: 1.1, fieldEdge: 1.2, contestAt: 300 }, { 'mix.siege': 1.6, 'units.leviathan': 1, 'units.titan': 1.2, sgFrom: 540 }, { upgrades: 'greedy', refineries: 1, upgradeAt: -75, 'units.leviathan': 1, 'units.titan': 1, taste: 'boomer', massBy: 720 },
  ],
  'axiarchs:trickster': [
    { waveSize: 1.1, contestAt: 150 }, { feint: 0, flank: 0, raid: 0, waveSize: 1.1 }, { 'units.wraithwing': 1, 'units.riftstalker': 1.2 }, { pathBarracks: 'A', 'units.riftstalker': 1 }, { taste: 'boomer', retreat: 0.5, 'units.wraithwing': 1.2 },
  ],
};
function cands() {
  let id = 0; const out = []; for (const [fc, w] of ALL) { const R = rng(0x9E000 + ALL.findIndex(x => x[0] === fc) * 7919), X = SIM.roster9c(live, fc, w), add1 = (set, ch) => out.push({ id: id++, fc, w, base: X.base, set, ch }); add1(X.set, 'shipped');
    for (const h of HAND[fc + ':' + w]) { const o = JSON.parse(JSON.stringify(X.set)); for (const k in h) put(o, k, h[k], fc); add1(o, Object.entries(h)); }
    while (out.filter(c => c.fc === fc).length < NEW + 1) { const c = change(R, fc, w, X.set); add1(c.set, c.ch); } }
  return out;
}
const pts = m => m.w === m.me ? 1 : m.w === 0 || m.w === 1 ? 0 : 0.5, keyOf = j => `${j.st}:${j.c}:${j.k}`;
function jobsOf(stage, C, ms) {
  const J = []; for (const [fc, w] of only) {
    const i = ALL.findIndex(x => x[0] === fc), mine = C.filter(c => c.fc === fc && c.w === w), foes = every.filter(x => x[0] !== fc), own = w === 'trickster', si = Object.keys(STAGE).indexOf(stage), R = rng(0x9E100 + i * 31 + si), W = SIM.OPENS9D[fc][w], K = Object.keys(W), sum = K.reduce((a, k) => a + W[k], 0); let play = mine;
    if (stage !== 'S1') { const q = stage === 'S2' ? ['S1'] : ['S1', 'S2'], in2 = stage === 'S3' ? new Set(ms.filter(m => m.st === 'S2').map(m => m.c)) : null, sc = c => { const a = ms.filter(m => m.c === c.id && q.includes(m.st)); return a.reduce((s, m) => s + pts(m), 0) / a.length; }; play = [mine[0], ...mine.slice(1).filter(c => !in2 || in2.has(c.id)).sort((a, b) => sc(b) - sc(a) || a.id - b.id).slice(0, STAGE[stage].keep)]; }
    const plan = Array.from({ length: STAGE[stage].n }, (_, k) => { let x = R() * sum, op = K[0]; for (const o of K) if ((x -= W[o]) < 0) { op = o; break; } const self = own && k % 2 === 1; return { k, op, map: MAPS[(own ? (k >> 1) + k % 2 * 3 : k) % 8], me: (own ? (k >> 2) + k : k + (k >> 3)) % 2, foe: self ? [fc, w, 'normal'] : foes[Math.floor(R() * foes.length)], seed: 1980000 + si * 10000 + i * 1000 + k }; });
    for (const c of play) for (const p of plan) J.push({ st: stage, c: c.id, ...p });
  } return J.sort((a, b) => MAPS.indexOf(a.map) - MAPS.indexOf(b.map));
}
function toFarm(j, C) { const c = C[j.c], X = SIM.open9d(c, j.op, c.fc), o = { map: j.map, f: [], p: [null, null], who: [null, null], dials: [null, null], d: ['hard', 'hard'], seed: j.seed }; o.f[j.me] = c.fc; o.p[j.me] = c.base; o.dials[j.me] = { style: c.base, ...X.set }; o.f[1 - j.me] = j.foe[0]; o.who[1 - j.me] = j.foe[1]; if (j.foe[2]) o.d[1 - j.me] = j.foe[2]; return o; }
async function run() {
  fs.mkdirSync(OUT, { recursive: true }); const until = Date.now() + +arg('hours', '1.9') * 3600000; if (!read('cands.jsonl').length) for (const c of cands()) add('cands.jsonl', c); const C = read('cands.jsonl');
  for (const st of Object.keys(STAGE)) {
    const ms = read('matches.jsonl'), done = new Set(ms.map(keyOf)), J = jobsOf(st, C, ms.filter(m => m.st !== st)), todo = J.filter(j => !done.has(keyOf(j))); if (!todo.length) continue; if (Date.now() >= until) return; let n = 0; const t0 = Date.now();
    await runJobs(todo.map(j => toFarm(j, C)), { until, onResult: (r, _, i) => { n++; add('matches.jsonl', { ...todo[i], t: r.t, w: r.w, how: r.how }); } });
    console.log(`${st}: ${n} matches in ${((Date.now() - t0) / 3600000).toFixed(2)} h; ${todo.length - n} left`); if (n < todo.length) return;
  } console.log('REFRESH DONE');
}
function report() {
  const C = read('cands.jsonl'), ms = read('matches.jsonl'), s = (c, st, ok = () => true) => { const a = ms.filter(m => m.c === c.id && m.st === st && ok(m)); return a.length ? `${a.reduce((x, m) => x + pts(m), 0)}/${a.length}` : '-'; };
  for (const [fc, w] of ALL) { console.log(`\n${fc} ${w}\n\n| | S1 | S2 | S3 | S3 v the others' Hard | S3 v its own Normal | S3 opening | what changed |\n|---|---|---|---|---|---|---|---|`); for (const c of C.filter(c => c.fc === fc && c.w === w)) console.log(`| ${c.id} | ${s(c, 'S1')} | ${s(c, 'S2')} | ${s(c, 'S3')} | ${s(c, 'S3', m => !m.foe[2])} | ${s(c, 'S3', m => m.foe[2])} | ${Object.keys(SIM.OPENS9D[fc][w]).map(o => o + ' ' + s(c, 'S3', m => m.op === o)).join(', ')} | ${c.ch === 'shipped' ? c.ch : c.ch.map(x => x.join(' ')).join(', ')} |`); }
}
module.exports = { cands, jobsOf, toFarm }; if (require.main === module) (process.argv[2] === 'run' ? run() : report());
