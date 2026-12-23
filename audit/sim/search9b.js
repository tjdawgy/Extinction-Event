// Batch 9b, steps 2-4: the full strategy search (docs/AI_SEARCH.md "9b"). Every personality of the approved roster (audit/sim/styles9b.js)
// is searched inside its own style by successive halving: many settings on a few matches, the weaker half dropped, the survivors play more.
//   node audit/sim/search9b.js --out audit/logs-p1/search9b --hours 1.9 [--commit]      goes on where it stopped; --hours: this run
//   node audit/sim/search9b.js --out ... --standings                                     the best of every personality so far
// Rounds (ROUNDS): A1 8 settings a personality × 8 matches, A2 the best 4 × 8, A3 the best 2 × 16; then B1 the best one and 5 new ones made from the
// best (its own and its faction's) × 8, B2 the best 3 × 8, B3 the best 2 × 16. Four maps, both seats on every seed. Every setting of a
// personality in a round meets the same opponents on the same seeds. A draw counts as a loss. Opponents: today's Hard (nine kinds in turn);
// from A2 a quarter, from B1 a third are the best settings found so far. A round's plan is saved before it is played (plans.jsonl), every
// match as it ends (matches.jsonl). --commit: git-commits and pushes the results folder about every 50 minutes.
const fs = require('fs'), path = require('path'), { runJobs, HARD } = require('./farm'), Y = require('./styles9b'), { execSync } = require('child_process');
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : d; }, FA = ['lastfist', 'bloomhost', 'axiarchs'];
const OUT = arg('out', 'audit/logs-p1/search9b'), MAPS = ['frontier', 'dustbasin', 'riftcanyon', 'classic'];
const f = n => path.join(OUT, n), read = n => fs.existsSync(f(n)) ? fs.readFileSync(f(n), 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l)) : [], add = (n, o) => fs.appendFileSync(f(n), JSON.stringify(o) + '\n');
const rng = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const ROUNDS = [['A1', 0, 1], ['A2', 4, 1], ['A3', 2, 2], ['B1', 1, 1], ['B2', 3, 1], ['B3', 2, 2]]; // name, how many go on into it, seeds a map (each from both seats)
const PAIRS = FA.flatMap(fac => Object.keys(Y.STYLE[fac]).map(who => [fac, who]));
// How a setting did in some rounds: wins over matches (a draw is a loss), then, between equals, its share of the damage
function book(ms, rounds) { const B = new Map(); for (const m of ms) { if (rounds && !rounds.includes(m.r)) continue; const b = B.get(m.cand) || { n: 0, w: 0, d: 0, dm: 0 }; b.n++; if (m.w === m.me) b.w++; if (m.w === -1) b.d++; const a = m.sides[m.me].dmg, o = m.sides[1 - m.me].dmg; b.dm += a / Math.max(1, a + o); B.set(m.cand, b); } for (const b of B.values()) b.score = b.w / b.n + 0.05 * b.dm / b.n; return B; }
const rank = (cs, B) => cs.filter(c => B.has(c.id)).sort((a, b) => B.get(b.id).score - B.get(a.id).score || a.id - b.id);
// The settings of a personality still in, best first, after round i (0: A1): judged on the matches they all played (this stage's)
function alive(i, fac, who, plans, cands, ms) { const st = ROUNDS[i][0][0], ids = new Set(plans[i].jobs.map(j => j.cand)), B = book(ms, ROUNDS.slice(0, i + 1).map(r => r[0]).filter(r => r[0] === st)); return rank(cands.filter(c => c.fac === fac && c.who === who && ids.has(c.id)), B); }
function bestOf(fac, plans, cands, ms) { // the faction's best settings so far, one a personality, by how sure a good result is (a few imaginary average matches)
  const i = plans.length - 1; if (i < 0) return []; const st = ROUNDS[i][0][0], B = book(ms, ROUNDS.slice(0, i + 1).map(r => r[0]).filter(r => r[0] === st)), s = c => { const b = B.get(c.id); return (b.w + 3) / (b.n + 6); };
  return Object.keys(Y.STYLE[fac]).map(w => alive(i, fac, w, plans, cands, ms)[0]).filter(Boolean).sort((a, b) => s(b) - s(a));
}
function plan(i, plans, cands, ms) {
  const [name, keep, seeds] = ROUNDS[i], R = rng(0x9B000 + i * 7919), fresh = [], jobs = []; let id = cands.length;
  const top = i ? Object.fromEntries(FA.map(fc => [fc, bestOf(fc, plans, cands, ms)])) : null, share = name[0] === 'B' ? 3 : 4;
  for (const [fi, fac] of FA.entries()) {
    const slots = []; // one opponent a map and seed, the same for every setting of the faction
    for (let k = 0; k < seeds; k++) MAPS.forEach((map, mi) => { const q = i * 8 + k * 4 + mi, of = FA[(fi + q + (q / 9 | 0)) % 3]; let o = { of, p: HARD[((q / 3 | 0) + fi) % 3] }; if (top && (mi + k + i) % share === 0 && top[of].length) { const c = top[of][Math.floor(R() * Math.min(3, top[of].length))]; o = { of, id: c.id }; } slots.push({ map, o, seed: 1200000 + i * 1000 + fi * 100 + k * 10 + mi }); });
    for (const who of Object.keys(Y.STYLE[fac])) {
      let play = [];
      if (i === 0) { const S = Y.seeds(R, fac, who); while (S.length < 8) S.push({ ...Y.mutate(R, fac, who, S[Math.floor(R() * Math.min(3, S.length))], S.length > 3 && R() < 0.3 ? S[Math.floor(R() * S.length)] : null), from: 'seed' }); play = S.slice(0, 8); }
      else {
        const A = alive(i - 1, fac, who, plans, cands, ms); play = A.slice(0, keep);
        if (name === 'B1') { // a "maybe" clearly behind its faction's best stops here
          const B = book(ms, ['A1', 'A2', 'A3']); if (Y.STYLE[fac][who].maybe && B.get(A[0].id).w / B.get(A[0].id).n < B.get(top[fac][0].id).w / B.get(top[fac][0].id).n - 0.2) { console.log(`${fac} ${who}: a maybe, dropped after stage A`); continue; }
          const mates = [...A.slice(1, 2), ...top[fac].filter(c => c.who !== who).slice(0, 3)];
          for (let k = 0; k < 5; k++) { const p = k < 4 || !A[1] ? A[0] : A[1], m = k % 2 ? mates[Math.floor(R() * mates.length)] : null; play.push({ ...Y.mutate(R, fac, who, p, m), from: p.id, mate: m ? m.id : undefined }); }
        }
      }
      for (const c of play) if (!c.id) { c.id = ++id; c.fac = fac; c.who = who; c.stage = name; fresh.push(c); }
      for (const c of play) for (const s of slots) for (const me of [0, 1]) jobs.push({ r: name, cand: c.id, fac, who, me, ...s });
    }
  }
  return { name, fresh, jobs };
}
const keyOf = j => `${j.r}:${j.cand}:${j.map}:${j.me}:${j.seed}`;
function toFarm(j, byId) { const c = byId.get(j.cand), o = j.o.id ? byId.get(j.o.id) : null, foe = 1 - j.me, fs2 = [], p = [], dials = [null, null]; fs2[j.me] = c.fac; fs2[foe] = j.o.of; p[j.me] = c.base; p[foe] = o ? o.base : j.o.p; dials[j.me] = Y.expand(c, c.fac); if (o) dials[foe] = Y.expand(o, o.fac); return { map: j.map, f: fs2, p, dials, seed: j.seed, tag: keyOf(j) }; }
const slim = r => ({ t: r.t, w: r.w, how: r.how, sides: r.sides.map(({ bBuilt, end, army, hq, ...s }) => s) });
function commit(msg) { try { execSync(`git add ${OUT} && git commit -q -m "${msg}" -m "Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>" -m "Claude-Session: https://claude.ai/code/session_01AVQk52ve7d3ztugAV68VB9" -- ${OUT} && git push -q -u origin HEAD`, { stdio: 'pipe' }); console.log('saved: ' + msg); } catch (e) { console.log('commit failed: ' + String(e.stderr || e).slice(0, 300)); } }
const cost = { frontier: 0, dustbasin: 1, riftcanyon: 2, classic: 3 }; // the long ones first
async function main() {
  fs.mkdirSync(OUT, { recursive: true }); const until = Date.now() + +arg('hours', '1.9') * 3600000, save = process.argv.includes('--commit'); let last = Date.now(), lastC = Date.now();
  const tick = () => { add('time.jsonl', { h: +((Date.now() - last) / 3600000).toFixed(4) }); last = Date.now(); }, iv = setInterval(() => { tick(); if (save && Date.now() - lastC > 50 * 60000) { lastC = Date.now(); commit(`Batch 9b search: progress, ${read('matches.jsonl').length} matches`); } }, 300000);
  while (Date.now() < until) {
    const plans = read('plans.jsonl'), cands = read('cands.jsonl'), ms = read('matches.jsonl'), done = new Set(ms.map(keyOf)); let P = plans.find(p => p.jobs.some(j => !done.has(keyOf(j))));
    if (!P) { if (plans.length >= ROUNDS.length) { console.log('SEARCH DONE'); break; } P = plan(plans.length, plans, cands, ms); for (const c of P.fresh) add('cands.jsonl', c); add('plans.jsonl', { name: P.name, jobs: P.jobs }); console.log(`round ${P.name}: ${P.fresh.length} new settings, ${P.jobs.length} matches`); continue; }
    const byId = new Map(cands.map(c => [c.id, c])), todo = P.jobs.filter(j => !done.has(keyOf(j))).sort((a, b) => cost[a.map] - cost[b.map]), t0 = Date.now();
    await runJobs(todo.map(j => toFarm(j, byId)), { until, onResult: (r, _, i) => add('matches.jsonl', { ...todo[i], ...slim(r) }) });
    const now = read('matches.jsonl').length; console.log(`${P.name}: ${now - ms.length} matches in ${((Date.now() - t0) / 3600000).toFixed(2)} h; ${todo.length - (now - ms.length)} left in the round`);
    if (Date.now() < until && now - ms.length < todo.length) { console.log('some matches failed; stopping'); break; }
    if (now - ms.length === todo.length) standings(P.name);
  }
  clearInterval(iv); tick(); if (save) commit(`Batch 9b search: ${read('matches.jsonl').length} matches`);
}
function standings() {
  const plans = read('plans.jsonl'), cands = read('cands.jsonl'), ms = read('matches.jsonl'), i = plans.length - 1; if (i < 0) return; const st = ROUNDS[i][0][0], B = book(ms, ROUNDS.slice(0, i + 1).map(r => r[0]).filter(r => r[0] === st));
  for (const [fac, who] of PAIRS) { const A = alive(i, fac, who, plans, cands, ms); if (A.length) console.log(`${fac} ${who}: ` + A.slice(0, 4).map(c => { const b = B.get(c.id); return `#${c.id} ${b.w}-${b.n - b.w - b.d}-${b.d}`; }).join('  ')); }
}
module.exports = { read, book, alive, ROUNDS, PAIRS, FA, commit, rng };
if (require.main === module) (process.argv.includes('--standings') ? Promise.resolve(standings()) : main());
