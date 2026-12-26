// Batch 9a, step 3 (v3.20): the match farm: plays AI-vs-AI matches as fast as this machine can (audit/sim/fast.js), one long-lived
// process per core, no drawing, no sound. Used by the AI search (audit/sim/search9a.js) and the seat checks.
//   const { runJobs } = require('./farm');  await runJobs(jobs, { workers, onResult, until })
// v3.21 (batch 9b): d: [west, east] difficulties (hard when absent); who: [west, east] personalities of the new roster (ROSTER9), or null.
// A job: { map, f: [west, east], p: [persona, persona], seed, rw?, dials?: [d, d] (src/sim/ai-dials.js), maxT?, tag? }; the same job always gives
// the same result, whichever process plays it and whatever it played before (tests/fast-9a.test.js). A result: see summary.
//   node audit/sim/farm.js --bench frontier,classic [--n 8] [--old]     matches an hour on this machine (--old: audit/sim/load.js, one process per match)
const { fork } = require('child_process'), os = require('os');
const F = require('./fast');
const HARD = ['boomer', 'economist', 'turtle'];

function playJob(S, j) {
  S.reseed(j.seed); const RW0 = Object.assign({}, S.REWORK); Object.assign(S.REWORK, j.rw || {});
  try {
    const d = j.d || ['hard', 'hard'], g = S.newGame(d[1], { seed: j.seed, map: j.map, autoPlayer: true, autoDiff: d[0], factions: j.f, autoPersona: j.p[0], persona: j.p[1], ...(j.dials ? { dials: j.dials } : {}), ...(j.who ? { who9: j.who } : {}) }); g.countdown = 0; if (globalThis.A9) globalThis.A9.reset(); if (j.sig) j.sig.forEach((k, i) => { if (k) g.sides[i].sig7 = k; }); // v3.24 (batch 9c): the diagnosis' counters; a signature building set from outside ('none': never one)
    const bot = j.bot ? require('./rush9c').bot(S, g, j.bot) : null; // a scripted side (audit/sim/rush9c.js)
    const maxT = j.maxT || 1810, watch = j.stuck ? stuckWatch() : null;
    while (!g.over && g.t < maxT) { S.update(g, S.TICK); g.events.length = 0; if (bot) bot(); if (watch) watch.tick(S, g); }
    return { ...summary(S, g), ...(bot && bot.info ? { bot: bot.info } : {}), ...(globalThis.A9 ? { a9: globalThis.A9.take(g) } : {}), ...(watch ? { stuck: watch.list } : {}) };
  } finally { Object.assign(S.REWORK, RW0); }
}
// A unit is stuck when it wants to walk and hasn't got 8 away from one spot for over 10 s (audit6a.js's rule, stk7)
function stuckWatch() {
  const m = new Map(), list = []; let next = 0;
  return { list, tick(S, g) {
    if (g.t < next) return; next = g.t + 1;
    for (const e of g.ents) {
      if (e.kind !== 'u' || e.hp <= 0 || e.side > 1 || S.UDEF[e.type].air || e.bur || e.gone || e.lt) continue;
      let w = m.get(e.id);
      if (!w || !e.moving || Math.hypot(e.u - w.u, e.v - w.v) > 8) { m.set(e.id, w = { u: e.u, v: e.v, t: g.t, r: null }); continue; }
      const s = g.t - w.t; if (s > 10) { if (!w.r) { w.r = { side: e.side, type: e.type, u: Math.round(e.u), v: Math.round(e.v), s: 0, t: Math.round(g.t) }; list.push(w.r); } w.r.s = Math.round(s); }
    }
  } };
}
function summary(S, g) {
  const r = v => Math.round(v * 10) / 10, r2 = v => Math.round(v * 100) / 100;
  return { map: g.map.id, op: g.sides.map(s => (s.persona || {}).op9 || null), f: g.sides.map(s => s.faction), p: g.sides.map(s => (s.persona || {}).kind), seed: g.seed, t: r(g.t), w: g.over ? (g.winner === 0 || g.winner === 1 ? g.winner : -1) : -1, how: g.result ? g.result.how || null : null,
    sides: [0, 1].map(s => {
      const T = g.stats.sides[s], sd = g.sides[s], sp = { all: 0, cheap: 0, siege: 0, air: 0 };
      for (const [t, n] of Object.entries(T.built)) { const d = S.UDEF[t]; if (!d || !d.cost) continue; const v = n * (d.cost.c + d.cost.e); sp.all += v; const k = S.mixOf9 ? S.mixOf9(t) : null; if (d.air) sp.air += v; else if (k === 'siege' || k === 'cheap') sp[k] += v; } // the mix dials' own groups (src/sim/ai-dials.js)
      const at = (sd.aiLog || {}), n = Math.max(1, T.army.length), hq = g.sides[s].hq;
      return { first: at.firstAttack == null ? null : Math.round(at.firstAttack), attacks: at.attacks || 0, unitV: Math.round(sp.all), cheap: r2(sp.cheap / (sp.all || 1)), siege: r2(sp.siege / (sp.all || 1)), air: r2(sp.air / (sp.all || 1)), built: T.built, bBuilt: T.bBuilt,
        ex: g.ex7s ? [g.ex7s.built[s], g.ex7s.first[s] == null ? null : Math.round(g.ex7s.first[s])] : null, k7: sd.k7s ? [sd.k7s.n, sd.k7s.off] : null, fer: sd.f7h ? sd.f7h.done : null, dmg: Math.round(T.dmg), dmgB: Math.round(T.dmgB), gc: Math.round(T.gc), army: Math.round(T.army.reduce((a, b) => a + b, 0) / n), end: T.army[T.army.length - 1] || 0, hq: r(Math.max(0, hq ? hq.hp / hq.maxHp : 0)), nodes: T.nodes.length };
    }) };
}
function runJobs(jobs, o = {}) { // o.until: ms clock time to stop handing out jobs; resolves with the results in job order (undefined: not played)
  const W = o.workers || os.cpus().length, out = new Array(jobs.length); let k = 0, live = 0;
  return new Promise((ok, bad) => {
    if (!jobs.length) return ok(out);
    const start = () => {
      const c = fork(__filename, ['--worker'], { execArgv: F.FLAGS, env: Object.assign({}, process.env, o.env || {}) }); live++; let cur = -1, n = 0;
      const next = () => { if (k >= jobs.length || (o.until && Date.now() >= o.until)) { cur = -1; c.send({ bye: 1 }); return; } cur = k++; n++; c.send({ j: jobs[cur] }); };
      c.on('message', m => { if (m.ready) return next(); if (m.err) { console.error('match failed:', JSON.stringify(jobs[cur]), m.err); } else { out[cur] = m.r; if (o.onResult) o.onResult(m.r, jobs[cur], cur); } next(); });
      c.on('exit', code => { live--; if (cur >= 0 && code) { console.error('a match process died:', code, JSON.stringify(jobs[cur])); if (k < jobs.length) start(); } if (!live) ok(out); });
    };
    for (let i = 0; i < Math.min(W, jobs.length); i++) start();
  });
}
const BOTX = ['bdOf', 'ctlEnt', 'laneAt', 'visibleTo', 'command', 'directControl', 'ctlReach', 'canMake', 'canTrain', 'padsOpen', 'padOpen', 'bdS', 'BD', 'laneY', 'effDist', 'rwD', 'trainCost', 'nodeInc', 'ctlBase', 'ctlGuns', 'treeOf', 'tryUpgrade', 'useAbility', 'abilityCheck', 'navShut', 'navPath']; // what a scripted side (rush9c.js) needs from the SIM
module.exports = { runJobs, playJob, summary, HARD, BOTX };
if (require.main === module) {
  if (process.argv.includes('--worker')) {
    const S = F.loadFast(1, { instrument: (process.env.EE_CODE || '') + (process.env.EE_DIAG ? require('./diag9c-inst') : ''), exports: BOTX }); process.send({ ready: 1 });
    process.on('message', m => { if (m.bye) process.exit(0); let r; try { r = { r: playJob(S, m.j) }; } catch (e) { r = { err: String(e && e.stack || e) }; } process.send(r); });
  } else if (process.argv.includes('--old')) {
    const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : d; }, one = arg('one', null);
    if (one) { const j = JSON.parse(one), S = require('./load').loadSim(j.seed); S.reseed = () => {}; process.send({ r: playJob(S, j) }); }
    else bench((jobs, o) => new Promise(ok => { let k = 0, live = 0; const out = []; const go = () => { while (live < 4 && k < jobs.length) { const i = k++; live++; const c = fork(__filename, ['--old', '--one', JSON.stringify(jobs[i])]); c.on('message', m => { out[i] = m.r; o.onResult(m.r); }); c.on('exit', () => { live--; if (!live && k >= jobs.length) ok(out); else go(); }); } }; go(); }));
  } else if (process.argv.includes('--bench')) bench(runJobs);
}
async function bench(run) {
  const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : d; }, FA = ['lastfist', 'bloomhost', 'axiarchs'];
  for (const map of arg('bench', 'frontier').split(',')) {
    const jobs = []; for (let i = 0; i < +arg('n', '8'); i++) jobs.push({ map, f: [FA[i % 3], FA[(i + 1 + (i / 3 | 0) % 2) % 3]], p: [HARD[i % 3], HARD[(i / 3 | 0) % 3]], seed: 900 + i });
    const t0 = Date.now(); let gt = 0; const rs = await run(jobs, { onResult: r => { gt += r.t; } }), h = (Date.now() - t0) / 3600000;
    console.log(`${map}: ${jobs.length} matches in ${(h * 60).toFixed(1)} min: ${(jobs.length / h).toFixed(0)} an hour; ${(gt / h / 3600).toFixed(0)} game hours an hour; ` + rs.map(r => r.t + ':' + r.w).join(' '));
  }
}
