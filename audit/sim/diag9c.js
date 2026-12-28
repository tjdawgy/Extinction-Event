// Batch 9c: the measuring runs behind the re-balance. Resumable: each part appends to its own file and skips what is there.
//   node audit/sim/diag9c.js rr      every new Hard personality against every one of the other two factions on all eight maps, with the counters of
//                                    diag9c-inst.js (--both: both seats, 1,184 matches, the rounds' check; without: one seat, alternating, 592)
//   node audit/sim/diag9c.js none    the rr matches of one seat again with one side never building a signature building (--n matches a faction)
//   node audit/sim/diag9c.js rush  [--times n: n times, fresh seeds]    the scripted rushes (rush9c.js) against the 12 greedy openers and the 2 defensive ones, --maps all|a,b
//   node audit/sim/diag9c.js same    the counters change nothing: 6 matches with and without them
//   [--out DIR] [--hours 1.9] [--rw k=v,…] [--has faction] [--top n] [--maps a,b: rr on these maps only (batch 9e)]   (batch 9d; EE_CODE='js' in the environment tries settings)
const fs = require('fs'), path = require('path'), { runJobs } = require('./farm');
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : d; }, has = n => process.argv.includes('--' + n);
const FA = ['lastfist', 'bloomhost', 'axiarchs'], MAPS = ['frontier', 'dustbasin', 'citadel', 'isles', 'riftcanyon', 'threelane', 'twolane', 'classic'], OUT = arg('out', 'audit/logs-p1/b9c/base');
const GREEDY = { lastfist: ['armor', 'siege', 'combined', 'boomer'], bloomhost: ['trickster', 'armor', 'swarm', 'combined'], axiarchs: ['economist', 'trickster', 'air', 'combined'] }, FORT = { lastfist: ['turtle'], axiarchs: ['turtle'] };
// Batch 9d: openings vary, so a rush meets a named one: greedy = the greedy opening of every personality that has it, fort = the Turtles' own mix
const RW = arg('rw') ? Object.fromEntries(arg('rw').split(',').map(x => { const [k, v] = x.split('='); return [k, v !== '0']; })) : {};
const ROS = require('./fast').loadFast(1).ROSTER9, all = FA.flatMap(f => Object.keys(ROS[f] || {}).map(w => [f, w]));
const job = (map, a, b, me, seed, tag, x) => { const o = { map, f: [], p: [null, null], who: [], seed, tag, me, rw: RW, ...x }; o.f[me] = a[0]; o.who[me] = a[1]; o.f[1 - me] = b[0]; o.who[1 - me] = b[1]; return o; };
function rr(both) { // 9b's own matches (final9b.js rr: the same seeds), so a round is compared match for match
  const J = []; MAPS.forEach((m, mi) => all.forEach(([f, w], i) => all.forEach(([g, v], k) => { if (k <= i || f === g) return; for (const me of both ? [0, 1] : [(i + k + mi) % 2]) J.push(job(m, [f, w], [g, v], me, 1600000 + mi * 1000 + i * 30 + k, `${f}:${w}:${g}:${v}:${m}:${me}`)); }))); return J;
}
const shuffle = (J, s0 = 7) => { let s = s0; const r = () => ((s = Math.imul(s ^ (s >>> 15), 2246822507) + 0x9E3779B9 | 0) >>> 0) / 4294967296; for (let i = J.length - 1; i > 0; i--) { const k = Math.floor(r() * (i + 1)); [J[i], J[k]] = [J[k], J[i]]; } return J; }; // so a part-finished run is a fair sample
const PARTS = {
  rr: () => shuffle(rr(has('both'))),
  none() { const n = +arg('n', 96), J = shuffle(rr(false)), out = []; for (const f of FA) out.push(...J.filter(j => j.f.includes(f)).slice(0, n).map(j => ({ ...j, tag: `none:${f}|${j.tag}`, sig: j.f.map(x => x === f ? 'none' : null) }))); return out; },
  rush() {
    const J = [], maps = arg('maps', 'all') === 'all' ? MAPS : arg('maps').split(','); let k = 0;
    for (let q = 0; q < +arg('times', 1); q++) for (const m of maps) for (const f of FA) for (const [set, kind] of [[GREEDY, 'greedy'], [FORT, 'fort']]) for (const g of Object.keys(set)) for (const w of set[g]) { k++; const me = (k + q) % 2; J.push(job(m, [f, 'combined'], [g, kind === 'greedy' && RW.b9d !== false ? w + ':greedy' : w], me, 1700000 + k, `${f}>${g}:${w}:${m}${q ? ':' + q : ''}`, { kind, maxT: 1200, bot: { s: me } })); }
    return shuffle(J);
  },
};
async function same() {
  const J = shuffle(rr(false)).slice(0, 6), key = r => JSON.stringify([r.t, r.w, r.sides]); const a = await runJobs(J), b = await runJobs(J, { env: { EE_DIAG: '1' } });
  a.forEach((r, i) => console.log(J[i].tag, key(r) === key(b[i]) ? 'same' : 'DIFFERENT')); if (a.some((r, i) => key(r) !== key(b[i]))) process.exit(1);
}
(async () => {
  const part = process.argv[2]; if (part === 'same') return same();
  const file = path.join(OUT, part + '.jsonl'), until = Date.now() + +arg('hours', '1.9') * 3600000; fs.mkdirSync(OUT, { recursive: true });
  const fac = arg('fac'), mp = part === 'rr' && arg('maps') ? arg('maps').split(',') : null, done = new Set(fs.existsSync(file) ? fs.readFileSync(file, 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l).tag) : []), J = PARTS[part]().filter(j => !done.has(j.tag) && (!fac || j.f[j.me] === fac) && (!arg('has') || j.f.includes(arg('has'))) && (!mp || mp.includes(j.map))).slice(0, +arg('top', 1e9)), t0 = Date.now(); let n = 0;
  await runJobs(J, { until, env: part === 'rush' ? {} : { EE_DIAG: '1' }, workers: +arg('workers', '4'), onResult: (r, j) => { n++; fs.appendFileSync(file, JSON.stringify({ tag: j.tag, kind: j.kind, op: r.op, me: j.me, map: j.map, f: j.f, who: j.who, seed: j.seed, t: r.t, w: r.w, how: r.how, bot: r.bot, sides: r.sides, a9: r.a9 }) + '\n'); } });
  console.log(`${part}: ${n} matches in ${((Date.now() - t0) / 3600000).toFixed(2)} h; ${J.length - n} left${J.length === n ? ' DONE' : ''}`);
})();
module.exports = { MAPS, FA, GREEDY, FORT };
