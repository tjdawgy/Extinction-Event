// Batch 9a, step 4: the pilot strategy search (docs/AI_SEARCH.md). Samples dial settings (audit/sim/dial-space.js), plays each against
// today's Hard personalities and the best found so far, keeps the best of every distinct style for each faction and mutates those.
//   node audit/sim/search9a.js --out audit/logs-p1/search9a --hours 4.4 [--maps frontier,classic] [--per 9] [--build FILE.html]
//   node audit/sim/search9a.js --out ... --validate 50 [--top 3]     the best settings of each faction (and today's Hard) on fresh seeds
//   node audit/sim/search9a.js --out ... --report                    tables (search and validation)
// Every match is written down as it ends (matches.jsonl), every candidate as it is made (cands.jsonl), every round's plan (rounds.jsonl):
// the same command goes on where it stopped. --hours counts time spent searching over all runs. Every candidate plays both seats on
// every seed it is given; all new candidates of a faction in a round meet the same opponents on the same seeds.
const fs = require('fs'), path = require('path'), { runJobs, HARD } = require('./farm'), D = require('./dial-space'), { wilson } = require('./seats9a');
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : d; }, FA = ['lastfist', 'bloomhost', 'axiarchs'];
const OUT = arg('out', 'audit/logs-p1/search9a'), MAPS = arg('maps', 'frontier,classic').split(','), PER = +arg('per', '9');
const f = n => path.join(OUT, n), read = n => fs.existsSync(f(n)) ? fs.readFileSync(f(n), 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l)) : [], add = (n, o) => fs.appendFileSync(f(n), JSON.stringify(o) + '\n');
const rng = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
if (arg('build')) process.env.EE_HTML = path.resolve(arg('build'));
// A match's worth: a win 1, a draw 0.3 (a draw is what Frontier has too many of), a loss 0
const worth = r => r.w === -1 ? 0.3 : r.w === r.me ? 1 : 0;
/* ---- what a candidate has shown ---- */
function book(cands, ms) {
  const B = new Map(cands.map(c => [c.id, { c, n: 0, pts: 0, by: {}, ms: [] }]));
  for (const r of ms) { const b = B.get(r.cand); if (!b || r.why === 'validate') continue; b.n++; b.pts += worth(r); b.ms.push(r); const m = b.by[r.map] || (b.by[r.map] = [0, 0]); m[0] += worth(r); m[1]++; }
  for (const b of B.values()) { b.score = (b.pts + 0.4 * 4) / (b.n + 4); b.style = styleOf(b); } // four imaginary average matches: a lucky start doesn't top the list
  return B;
}
const med = a => { a = a.filter(x => x !== null && x !== undefined).sort((x, y) => x - y); return a.length ? a[a.length >> 1] : null; };
// The style, from what it did (not from its dials): when it first attacked, how much it expanded, what it spent its army money on.
// The limits sit where the first 180 matches spread (about the lower quarter, the upper third)
function styleOf(b) {
  const s = b.ms.map(r => r.sides[r.me]); if (!s.length) return null;
  const fa = med(s.map(x => x.first)), fr = b.ms.filter(r => r.sides[r.me].ex).map(r => r.sides[r.me].ex[0]), ex = fr.length ? fr.reduce((a, x) => a + x, 0) / fr.length : 0;
  const w = k => s.reduce((a, x) => a + x[k] * x.unitV, 0) / Math.max(1, s.reduce((a, x) => a + x.unitV, 0)), air = w('air'), siege = w('siege'), cheap = w('cheap');
  return { at: fa === null ? 'never' : fa < 215 ? 'early' : fa < 270 ? 'mid' : 'late', ex: ex < 3 ? 'few' : 'many', army: air >= 0.25 ? 'air' : siege >= 0.2 ? 'siege' : cheap >= 0.45 ? 'swarm' : 'line', fa, exN: +ex.toFixed(1), air: +air.toFixed(2), siege: +siege.toFixed(2), cheap: +cheap.toFixed(2) };
}
const cell = b => `${b.style.at}/${b.style.ex}/${b.style.army}`;
function elites(B, fac) { const E = {}; for (const b of B.values()) { if (b.c.fac !== fac || !b.n || b.c.today) continue; const k = cell(b); if (!E[k] || b.score > E[k].score) E[k] = b; } return Object.values(E).sort((a, b) => b.score - a.score || a.c.id - b.c.id); }
/* ---- a round's plan: new candidates and more matches for the promising, saved before it is played ---- */
function plan(n, cands, B) {
  const R = rng(0x9A000 + n * 7919), jobs = [], fresh = []; let id = cands.reduce((a, c) => Math.max(a, c.id), 0);
  for (const [fi, fac] of FA.entries()) {
    const E = elites(B, fac), mine = [];
    if (n === 0) { for (const k of HARD) mine.push({ today: k, base: k, set: {} }); for (const [name, c] of Object.entries(D.ROSTER)) mine.push({ ...c, root: name }); }
    else for (let i = 0; i < PER; i++) {
      if (i < Math.round(PER * 0.3) || !E.length) mine.push({ ...D.sample(R), root: 'random' });
      else { const pick = () => E[Math.min(E.length - 1, Math.floor(R() * R() * Math.min(E.length, 8)))], p = pick(), m = pick(); mine.push({ ...D.mutate(R, p.c, m === p ? null : m.c), root: p.c.root, from: p.c.id }); }
    }
    for (const c of mine) { c.id = ++id; c.fac = fac; c.round = n; fresh.push(c); }
    // opponents of this round: one a map; after the first two rounds every third is the best found so far of another faction (or this one)
    const opp = k => { const of = FA[(fi + n + k) % 3]; if (n >= 2 && (n + k) % 3 === 0) { const O = elites(B, of).filter(b => b.n >= 8); if (O.length) return { of, id: O[Math.floor(R() * Math.min(3, O.length))].c.id }; } return { of, p: HARD[(n + k + fi) % 3] }; };
    const O2 = new Map(), oppOf = k => { if (!O2.has(k)) O2.set(k, opp(k)); return O2.get(k); }; // the same opponent for the same slot, whoever plays it
    const give = (c, from, to, why) => { for (let k = from; k < to; k++) for (const [mi, map] of MAPS.entries()) { const o = oppOf(k * 2 + mi), seed = 200000 + n * 1000 + fi * 100 + k * 10 + mi; for (const me of [0, 1]) jobs.push({ cand: c.id, fac, map, me, o, seed, why }); } };
    for (const c of mine) give(c, 0, 1, 'new');
    for (const b of E.filter(b => b.n < 28).slice(0, 3)) give(b.c, 1, 3, 'more'); // the three best with room for doubt: 8 more each
  }
  return { round: n, fresh, jobs };
}
const keyOf = j => `${j.why}:${j.cand}:${j.map}:${j.me}:${j.seed}:${j.o.id || j.o.of + j.o.p}`;
function toFarm(j, byId) { // a planned match as the farm plays it
  const c = byId.get(j.cand), o = j.o.id ? byId.get(j.o.id) : null, foe = 1 - j.me, f2 = [], p = [], dials = [null, null];
  f2[j.me] = c.fac; f2[foe] = j.o.of; p[j.me] = c.today || c.base; p[foe] = o ? o.base : j.o.p; if (!c.today) dials[j.me] = D.expand(c, c.fac); if (o && !o.today) dials[foe] = D.expand(o, o.fac);
  return { map: j.map, f: f2, p, dials, seed: j.seed, tag: keyOf(j) };
}
async function play(jobs, cands, until) {
  const byId = new Map(cands.map(c => [c.id, c])), done = new Set(read('matches.jsonl').map(m => m.key)), todo = jobs.filter(j => !done.has(keyOf(j))).sort((a, b) => (a.map === 'classic') - (b.map === 'classic')); // the long ones first
  await runJobs(todo.map(j => toFarm(j, byId)), { until, onResult: (r, _, i) => { const j = todo[i]; add('matches.jsonl', { key: keyOf(j), cand: j.cand, fac: j.fac, me: j.me, o: j.o, why: j.why, map: r.map, seed: r.seed, t: r.t, w: r.w, how: r.how, sides: r.sides }); } });
  return !todo.length || !until || Date.now() < until;
}
async function search(hours) {
  fs.mkdirSync(OUT, { recursive: true }); const spent = read('time.jsonl').reduce((a, x) => a + x.h, 0), t0 = Date.now(), until = t0 + (hours - spent) * 3600000; let last = t0;
  const tick = () => { const h = (Date.now() - last) / 3600000; last = Date.now(); add('time.jsonl', { h: +h.toFixed(4) }); };
  const iv = setInterval(tick, 300000);
  while (Date.now() < until) {
    let P = read('rounds.jsonl'), cands = read('cands.jsonl'), ms = read('matches.jsonl'); const seen = new Set(ms.map(m => m.key));
    let cur = P.find(r => r.jobs.some(j => !seen.has(keyOf(j))));
    if (!cur) { cur = plan(P.length, cands, book(cands, ms)); for (const c of cur.fresh) add('cands.jsonl', c); add('rounds.jsonl', { round: cur.round, jobs: cur.jobs }); cands = read('cands.jsonl'); }
    await play(cur.jobs, cands, until); tick();
    const ms2 = read('matches.jsonl'), B = book(cands, ms2); console.log(`round ${cur.round}: ${ms2.length} matches, ${cands.length} settings; ` + FA.map(fc => { const E = elites(B, fc); return `${fc} ${E.length} styles, best ${E.slice(0, 3).map(b => `#${b.c.id} ${cell(b)} ${b.score.toFixed(2)} (${b.n})`).join(', ')}`; }).join(' | '));
    if (Date.now() < until && cur.jobs.some(j => !new Set(ms2.map(m => m.key)).has(keyOf(j)))) { console.log('some matches failed; stopping'); break; }
  }
  clearInterval(iv); tick();
}
// The best of each faction, of different styles where they are close; at least 12 matches behind each
function top(B, fac, n) { const E = [...B.values()].filter(b => b.c.fac === fac && !b.c.today && b.n >= 12).sort((a, b) => b.score - a.score), out = [], used = new Set(); for (const b of E) { if (out.length < n && !used.has(cell(b))) { out.push(b); used.add(cell(b)); } } for (const b of E) if (out.length < n && !out.includes(b)) out.push(b); return out; }
async function validate(n, k) { // each on n fresh matches: half a map, both seats, today's Hard: every faction and personality in turn; today's Hard itself on the same ones
  const cands = read('cands.jsonl'), B = book(cands, read('matches.jsonl')); let pick = read('finalists.json')[0];
  if (pick && !FA.every(fc => pick[fc].length)) pick = null; // written before there was anything to pick
  if (!pick) { pick = Object.fromEntries(FA.map(fc => [fc, top(B, fc, k).map(b => b.c.id)])); if (!FA.every(fc => pick[fc].length)) throw new Error('no setting has 12 matches yet: search first'); fs.writeFileSync(f('finalists.json'), JSON.stringify(pick) + '\n'); }
  const jobs = [];
  for (let i = 0; i < Math.ceil(n / 4); i++) for (const [mi, map] of MAPS.entries()) for (const me of [0, 1]) for (const fac of FA) {
    const of = FA[i % 3], o = { of, p: HARD[(i / 3 | 0) % 3] }, seed = 500000 + i * 10 + mi, why = 'validate';
    for (const id of pick[fac]) jobs.push({ cand: id, fac, map, me, o, seed, why });
    jobs.push({ cand: cands.find(c => c.fac === fac && c.today === HARD[(i + (i / 3 | 0)) % 3]).id, fac, map, me, o, seed, why: 'today' });
  }
  await play(jobs, cands);
}
module.exports = { book, elites, cell, top, styleOf, read, worth, wilson, FA };
if (require.main === module) (async () => {
  if (process.argv.includes('--report')) return require('./search9a-report')(OUT);
  if (arg('validate')) await validate(+arg('validate'), +arg('top', '3')); else await search(+arg('hours', '4'));
})();
