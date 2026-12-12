// Batch 6a (balance audit, v2.91, measurement only): large Hard vs Hard self-play. All six faction pairings (both side
// orders, so spawn side is covered), Classic, Two-Lane and Three-Lane, seeds 7-11: 90 matches, every REWORK switch at its
// default (on), normal play (nothing forced or spawned), stepped at the game's own TICK (1/60 s) to the end (or maxT).
// Per match it records the winner and how, the length, per side: tier times (the first non-HQ building to finish T2 and
// T3, the first unit of a T3 unlock, the first T3 aircraft), path picks per building (the first path each building role
// took, and every one taken), units trained per type, credits+energy spent per type, and (audit/sim/audit6a-instrument.js)
// damage dealt, kills and killed value per unit or building type.
//   node audit/sim/audit6a.js [--seeds 7-11] [--maps classic,twolane,threelane] [--maxT 1700] [--jobs 4] [--out dir] [--rw b6art=0,b6side=1]
//        writes <out>/matches.jsonl (one line per match) and prints progress; audit/sim/audit6a-report.js makes the tables.
//   node audit/sim/audit6a.js --identity [--seeds 7] [--maps classic]   each match twice, with and without the
//        instrumentation, the state hashed every 100 ticks: they must be identical (the counters change nothing).
const { fork } = require('child_process'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const INSTR = require('./audit6a-instrument');
const B6H = process.env.EE_B6H ? require('./b6h-instrument') : null; // v2.98 (batch 6h): read-only node-assault and swarm counters
const B6G = process.env.EE_B6G ? require('./b6g-instrument') : null, B6G_P = process.env.EE_B6G_PLAYER, B6G_F = process.env.EE_B6G_FORCE; // v2.97 (batch 6g): read-only counters; EE_B6G_PLAYER=<side> a scripted direct-control player; EE_B6G_FORCE=lfturret a Last Fist that turrets every pad (audit only)
if (process.argv[2] === '--one') {
  const [map, f0, f1, seed, maxT, ident, rwArg, p0, p1] = process.argv.slice(3); // v2.93 (batch 6c): p0, p1 force each side's personality (audit only: newGame's autoPersona / persona options)
  const RW = {}; for (const kv of (rwArg || '').split(',').filter(Boolean)) { const [k, v] = kv.split('='); RW[k] = v !== '0' && v !== 'false'; } // v2.92 (batch 6b): --rw b6art=0 etc.
  const { loadSim } = require('./load');
  const play = instr => {
    const S = loadSim(+seed, instr ? { instrument: INSTR + (B6G ? '\n' + B6G : '') + (B6H ? '\n' + B6H : '') + (process.env.EE_CODE ? '\n' + process.env.EE_CODE : '') } : {}); Object.assign(S.REWORK, RW); // v3.07 (batch 7a): the --rw switches applied again (since v2.99 this call sat inside the comment below, so every --rw run played with its default switches) // v2.99: EE_CODE, an audit's ablation (a SIM constant set before the match) if (process.env.EE_B6C && S.B6C) Object.assign(S.B6C, JSON.parse(process.env.EE_B6C)); for (const [k, V] of [['EE_B6AI', S.B6AI], ['EE_B6D', S.B6D], ['EE_B6E', S.B6E]]) if (process.env[k] && V) { const o = JSON.parse(process.env[k]); for (const f in o) if (o[f] && typeof o[f] === 'object' && !Array.isArray(o[f]) && V[f]) Object.assign(V[f], o[f]); else V[f] = o[f]; } // v2.94: EE_B6AI='{"eco":{"cap":500}}' tries batch 6d values // v2.93: EE_B6C='{"latchDps":20}' tries batch 6c numbers
    const g = S.newGame('hard', { seed: +seed, map, autoPlayer: true, autoDiff: 'hard', factions: [f0, f1], autoPersona: p0 || undefined, persona: p1 || undefined }); g.countdown = 0;
    const R = { tier: [{}, {}], paths: [{}, {}], t3u: [null, null], t3air: [null, null], peakUnits: [0, 0] };
    let k = 0, err = null; const hs = [];
    const T3 = new Set(), T2 = new Set();
    for (const t of S.UNIT_ORDER) { const tr = S.treeOf(S.UDEF[t].fac || 'lastfist', S.UDEF[t].from); if (!tr) continue; for (const P of ['A', 'B']) tr[P].steps.forEach((st, i) => { if (st && st.unlock && st.unlock.includes(t)) (i >= 3 ? T3 : T2).add(t); }); }
    const seen = [new Set(), new Set()];
    // v2.94 (batch 6d, A1): per-side time series read once a game second (read only: nothing here changes play). idle: seconds
    // a finished production building stood with an empty queue (not upgrading) while its side had supply room; float: seconds
    // with 1000+ credits banked; atk: seconds the side's stance was attack; per minute: bank, army value, own HQ-side share
    const PROD = new Set(['barracks', 'factory', 'techlab']);
    // v3.08 (batch 7b, telemetry): x7b in the result: the furthest stage reached (reach: 0 none, 1 Warning, 2-4 Stages 1-3), the lava lane, meteors, dormant nodes at the end
    R.hold7 = [{}, {}]; // v3.08 (batch 7b, telemetry): seconds each side held each node type (a dormant node counts for nobody)
    R.ser = [0, 1].map(() => ({ idle: 0, idleB: 0, float: 0, float2: 0, atk: 0, armyM: [], bankM: [], incM: [], popM: [], eM: [] })); // eM (v2.95, batch 6e B2): energy banked each minute
    try {
      while (!g.over && g.t < +maxT) {
        S.update(g, S.TICK);
        g.events.length = 0;
        if (B6G && instr && (k + 1) % 60 === 0) b6gDrive(S, g);
        if (++k % 60 === 0) { // once a game second
          const n = [0, 0];
          for (const e of g.ents) {
            if (e.hp <= 0) continue;
            if (e.kind === 'u') { n[e.side]++; if (!seen[e.side].has(e.id)) { seen[e.side].add(e.id); if (T3.has(e.type) && !e.temp) { if (R.t3u[e.side] == null) R.t3u[e.side] = g.t; if (S.UDEF[e.type].air && R.t3air[e.side] == null) R.t3air[e.side] = g.t; } } continue; }
            if (e.kind !== 'b' || !e.built || e.type === 'hq') continue;
            const T = R.tier[e.side]; for (const tt of [2, 3]) if (e.tier >= tt && T[tt] == null) T[tt] = g.t;
            if (e.path) { const P = R.paths[e.side], key = e.type + ':' + e.id; if (!P[key]) P[key] = { type: e.type, path: e.path, t: g.t, name: (S.treeOf(g.sides[e.side].faction, e.type) || {})[e.path]?.name || e.path }; }
          }
          for (let s = 0; s < 2; s++) R.peakUnits[s] = Math.max(R.peakUnits[s], n[s]);
          if (map === 'dustbasin' || map === 'citadel' || map === 'frontier') { /* v3.17 (batch 7g): Frontier too */ // v3.16 (batch 7f2): ground units on a move order that stayed within 8 px over 10 s (as the 7f1 smoke run)
            const P7 = R.pos7 || (R.pos7 = {}), ST = R.stk7 || (R.stk7 = {});
            for (const e of g.ents) if (e.kind === 'u' && e.hp > 0 && !S.UDEF[e.type].air && !e.bur && !e.gone && !e.lt) {
              const p = P7[e.id]; if (!p || Math.hypot(p.u - e.u, p.v - e.v) > 8 || !e.moving) { P7[e.id] = { u: e.u, v: e.v, t: g.t }; continue; }
              const d = g.t - p.t; if (d > 10) ST[e.id] = { side: e.side, type: e.type, u: Math.round(e.u), v: Math.round(e.v), s: Math.round(Math.max(d, (ST[e.id] || {}).s || 0)), t: Math.round(g.t) };
            }
          }
          { const BR = (S.cur().MAP || {}).backRamp; if (BR && map === 'frontier') { const U = R.br7 || (R.br7 = [0, 0]); for (const e of g.ents) if (e.kind === 'u' && e.hp > 0 && !S.UDEF[e.type].air && BR.some(p => Math.hypot(e.u - p[0], e.v - p[1]) < 50)) U[e.side]++; } } // v3.18 (batch 7h): ground unit-seconds on a back ramp (by side)
          for (const nd of g.nodes) if (nd.owner === 0 || nd.owner === 1) { const ty = nd.t7 || nd.type || 'income'; R.hold7[nd.owner][ty] = (R.hold7[nd.owner][ty] || 0) + 1; }
          for (let s = 0; s < 2; s++) {
            const Z = R.ser[s], sd = g.sides[s], room = S.popUsed(g, s) < S.popCap(g, s) - 2;
            let pb = 0, ib = 0; for (const b of g.ents) if (b.kind === 'b' && b.side === s && b.hp > 0 && b.built && PROD.has(b.type)) { pb++; if (!b.queue.length && !b.upgrading && room) ib++; }
            // v2.96 (batch 6f, Part A): an all-in base attack standing past the enemy HQ (read only). edge: seconds with half or more of
            // its ground army (value) over EDGE past the enemy HQ toward the map's edge; edgeIdle: of those, seconds with no enemy
            // building or unit it can see within 300 of any of them; edgeAt: the first such second
            if (sd.stance === 'attack' && sd.pushTo === null && (sd.pushMode === 'all' || sd.pushMode === 'siege')) {
              Z.allIn = (Z.allIn || 0) + 1;
              const dr = s === 0 ? 1 : -1, eh = S.hqU(1 - s), bz = new Set([sd.scoutId, ...(sd.capT ? sd.capT.ids : []), ...(sd.capT2 ? sd.capT2.ids : []), ...(sd.raid ? sd.raid.ids : []), ...(sd.relicG ? sd.relicG.ids : [])]);
              let tv = 0, pv = 0; const past = [];
              for (const e of g.ents) { if (e.kind !== 'u' || e.side !== s || e.hp <= 0 || e.temp || bz.has(e.id) || S.UDEF[e.type].air || S.UDEF[e.type].support) continue; const v = S.armyValue([e]); tv += v; if (dr * (e.u - eh) > 100) { pv += v; past.push(e); } }
              if (tv > 0 && pv >= tv * 0.5) { Z.edge = (Z.edge || 0) + 1; if (Z.edgeAt == null) Z.edgeAt = Math.round(g.t);
                if (!g.ents.some(x => x.side === 1 - s && x.hp > 0 && (x.kind === 'b' || x.kind === 'u') && S.visibleTo(g, s, x) && past.some(e => Math.hypot(e.u - x.u, (e.v || 0) - (x.v || 0)) < 300))) Z.edgeIdle = (Z.edgeIdle || 0) + 1; }
            }
            if (ib) Z.idle++; Z.idleB += ib; if (sd.res.c >= 1000) Z.float++; if (sd.res.c >= 2000) Z.float2++; if (sd.stance === 'attack') Z.atk++;
            if (k % 3600 === 0) { const inc = S.income(g, s); Z.bankM.push(Math.round(sd.res.c)); Z.eM.push(Math.round(sd.res.e)); Z.incM.push(Math.round(inc.c + inc.e)); Z.popM.push([S.popUsed(g, s), S.popCap(g, s)]);
              let v = 0; for (const e of g.ents) if (e.kind === 'u' && e.side === s && e.hp > 0 && !e.temp) { const c = S.rwD(g, e.type).cost; v += c.c + c.e; } Z.armyM.push(v); }
          }
        }
        if (ident === '1' && k % 100 === 0) { const o = JSON.parse(S.serialize(g, {})); delete o.log; delete o.stats; hs.push(crypto.createHash('sha1').update(JSON.stringify(o)).digest('hex').slice(0, 12)); }
      }
    } catch (e) { err = String(e && e.stack || e); }
    return { S, g, R, err, hs };
  };
  if (ident === '1') {
    const a = play(false), b = play(true);
    const same = a.g.t === b.g.t && a.g.winner === b.g.winner && a.hs.length === b.hs.length && a.hs.every((h, i) => h === b.hs[i]);
    process.send({ map, f: [f0, f1], seed: +seed, t: a.g.t, winner: a.g.winner, checks: a.hs.length, same, err: a.err || b.err });
    process.exit(0);
  }
  function b6gDrive(S, g) { // v2.97: once a game second (audit only)
    S.b6g.tick(g); const H = S.b6gH;
    if (B6G_P !== undefined && g.t > 1) { // a scripted player: the AI keeps its macro (builds, trains, picks its stance); the units obey direct orders like a person's
      const s = +B6G_P, sd = g.sides[s]; if (!sd.direct) H.directControl(g, s);
      if (Math.round(g.t) % 3 === 0) {
        const mine = g.ents.filter(e => e.kind === 'u' && e.side === s && e.hp > 0);
        if (sd.stance === 'attack') { const ids = mine.filter(e => !e.po || e.po.o !== 'attack').map(e => e.id); if (ids.length) H.command(g, s, ids, 'attack'); }
        else { const ids = mine.filter(e => e.po && e.po.o === 'attack').map(e => e.id); if (ids.length) H.command(g, s, ids, 'retreat'); }
      }
    }
    if (B6G_F === 'lfturret' && Math.round(g.t) % 2 === 0) for (let s = 0; s < 2; s++) { // Last Fist turrets every forward pad of every node it holds, as soon as it can pay
      if (g.sides[s].faction !== 'lastfist' || g.t < 90) continue;
      const Lw = S.cur().L, dr = s === 0 ? 1 : -1; // early (to 5:00): its own half's nodes (income and forward pads) count as taken by the player whenever no enemy unit stands on them
      if (g.t < 300) g.nodes.forEach(n => { if ((n.type && n.type !== 'forwardPad') || dr * (n.u - Lw / 2) >= 0 || n.owner === s) return; if (g.ents.some(e => e.kind === 'u' && e.side === 1 - s && e.hp > 0 && Math.hypot(e.u - n.u, e.v - n.v) < (n.r || 70) + 30)) return; n.owner = s; n.prog = s === 0 ? 100 : -100; });
      H.FWD_PADS().forEach((F, k) => { if (g.nodes[F.node].owner === s && !H.fwdAt(g, H.FWD_SLOT + k)) H.tryBuild(g, s, 'turret', H.FWD_SLOT + k); });
    }
  }
  const { S, g, R, err } = play(true);
  const A = S.a6, sides = [0, 1].map(s => {
    const tot = g.log.tot[s], fac = g.sides[s].faction, trained = tot.trained, spentBy = {};
    for (const [t, n] of Object.entries(trained)) { const c = S.rwD(g, t).cost; spentBy[t] = n * (c.c + c.e); }
    const paths = Object.values(R.paths[s]).map(p => ({ type: p.type, path: p.path, name: p.name, t: Math.round(p.t) }));
    return { fac, trained, lost: tot.lost, spentBy, spentU: tot.spent.u, spentB: tot.spent.b, spentUp: tot.spent.up, earn: tot.earn,
      dmg: A.dmg[s], dmgB: A.dmgB[s], mat: A.mat ? A.mat[s] : null, kills: A.kills[s], kval: A.kval[s], tier2: R.tier[s][2] ?? null, tier3: R.tier[s][3] ?? null,
      t3unit: R.t3u[s], t3air: R.t3air[s], paths, peak: R.peakUnits[s], persona: g.sides[s].persona ? g.sides[s].persona.kind : null, salv: [tot.salv || 0, tot.salvE || 0, tot.od || 0], // v2.94: Salvage credits, energy, Overdrive starts
      hold7s: R.hold7[s], x7: g.sides[s].x7 || null, f7: g.sides[s].f7 || null, ab7: g.log && g.log.tot[s].ab ? g.log.tot[s].ab : null, /* v3.16 (batch 7f2): ability uses [casts, damage, kills] */ /* v3.16 (b7f2): the open-map AI's flanks, raids, pull-backs */ loss7: g.x7b ? { v: Math.round(g.x7b.loss[s]), n: g.x7b.lossN[s], by: g.x7b.lossK[s] } : null, // v3.08 (batch 7b): node-type hold seconds, the AI's event moves, units lost to hazards (value)
      n7s: g.sides[s].n7s || null, sig7: g.sides[s].sig7 || null, hold7: g.n7 ? g.nodes.filter(n => n.t7 && n.owner === s).reduce((o, n) => (o[n.t7] = (o[n.t7] || 0) + 1, o), {}) : null, // v3.07 (batch 7a): node captures, Relay uses, signature pick, typed nodes held at the end
      i6: g.sides[s].i6 || null, r6i: g.sides[s].r6i || null, mites: (g.sides[s].h6 || {}).mites ?? null, // v2.99 (batch 6i): air counters, under-fire charges
      ser: Object.assign(R.ser[s], { strat: (g.stats.sides[s].strat || []), bBuilt: g.stats.sides[s].bBuilt, firstAttack: (g.sides[s].aiLog || {}).firstAttack ?? null, attacks: (g.sides[s].aiLog || {}).attacks || 0, c10: g.stats.sides[s].c, e10: g.stats.sides[s].e, army10: g.stats.sides[s].army }), paths0: g.sides[s].persona ? g.sides[s].persona.paths : null, bLost: tot.bLost };
  });
  (process.send ? process.send.bind(process) : m => console.log(JSON.stringify(m)))({ b6c: S.B6C ? Object.assign({}, S.B6C) : null, map, f: [f0, f1], seed: +seed, t: Math.round(g.t * 10) / 10, over: !!g.over, winner: g.over ? g.winner : null, how: g.result ? g.result.how : null,
    by: g.result ? g.result.by || g.result.reason || null : null, err, stk7: R.stk7 ? Object.values(R.stk7) : undefined, /* v3.16 (batch 7f2) */ st7f2: (S.cur().NAV || {}).st7f2 ? { ...S.cur().NAV.st7f2 } : undefined, st7g: (S.cur().NAV || {}).st7g ? { ...S.cur().NAV.st7g } : undefined, ex7s: g.ex7s || undefined, x7h: g.x7h ? { pk: g.x7h.pk.map(P => ({ site: P.site, node: P.node, clr: P.clr })), lost: g.x7h.lost.map(Math.round), n: g.x7h.n, br: R.br7 || [0, 0], k7s: g.sides.map(sd => sd.k7s || null), f7h: g.sides.map(sd => sd.f7h || null) } : undefined, /* v3.18 (batch 7h): Feral packs (cleared by, when), units lost to Ferals (value, count), back-ramp unit-seconds, the siege and pack-clearing counters */ /* v3.17 (batch 7g): the crowd fix's counters, expansions (first finished, built, lost, rebuilt, safe/contested, sites) */ ver: S.VERSION, rw: g.rw, sides, x7b: g.x7b ? { reach: g.x7b.reach, st: g.x7b.st, lane: g.x7b.lane, met: g.x7b.nmet || 0, dorm: g.nodes.filter(n => n.dm7).length, ...(g.x7b.m === 'rock' ? { x7c: { cx: g.x7b.cx, clr: g.x7b.clr, rbD: g.x7b.rbD.map(Math.round), use: g.x7b.use, pick: g.x7b.pick, fl: g.x7b.fl, flR: g.x7b.flR || null, aiR: g.x7b.aiR || null, rb: g.x7b.rb.map(p => p.k), sl: Object.keys(g.x7b.sl) } } : {}), ...(g.x7b.m === 'sea' ? { x7d: { cc: g.x7b.cc, ccK: g.x7b.ccK, ex: g.x7b.ex, L: g.x7b.L } } : {}) } : null, ...(g.x7e ? { x7e: { ent: g.x7e.ent, vf: g.x7e.vf, gf: g.x7e.gf, vc: g.x7e.vc, gc: g.x7e.gc, br: g.x7e.br, bk: g.x7e.bk, col: g.x7e.col, pick: g.x7e.pick, sg: g.x7e.sg, inG: g.x7e.inG, rush: g.x7e.rush } } : {}), /* v3.13 (batch 7e): the Citadel counters (entries by way in, first Vault and Gun takers, Vault captures, breach, lane picks, sieges, infiltrations, rushes) */ /* v3.11 (batch 7d): flR (flank units that crossed), the rubble decisions, x7d (cliff captures by aircraft, by node type; walk-outs) */ /* v3.10 (batch 7c): x7c, the rockslide counters (crossings, rubble cleared, Rim/Floor use, lane picks, flanks) */ ...(B6G ? { b6g: S.b6g.sum(g), b6gP: B6G_P, b6gF: B6G_F } : {}), ...(B6H ? { b6h: S.b6h.sum(g) } : {}) });
  process.exit(0);
}
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : d; };
const ident = process.argv.includes('--identity') ? '1' : '0';
const sr = arg('seeds', ident === '1' ? '7' : '7-11').split('-').map(Number), seeds = []; for (let s = sr[0]; s <= (sr[1] ?? sr[0]); s++) seeds.push(s);
const maps = arg('maps', ident === '1' ? 'classic' : 'classic,twolane,threelane').split(','), maxT = arg('maxT', '1810'), J = +arg('jobs', '4');
const out = arg('out', path.join(__dirname, '..', 'logs-p1', 'audit6a-v291'));
fs.mkdirSync(out, { recursive: true });
const F = ['lastfist', 'bloomhost', 'axiarchs'], jobs = [];
for (const seed of seeds) for (const map of maps) for (const a of F) for (const b of F) if (a !== b) jobs.push([map, a, b, seed]);
const file = path.join(out, ident === '1' ? 'identity.jsonl' : 'matches.jsonl');
const done = new Set(); if (ident !== '1' && fs.existsSync(file)) for (const l of fs.readFileSync(file, 'utf8').split('\n').filter(Boolean)) { const m = JSON.parse(l); done.add([m.map, m.f[0], m.f[1], m.seed].join()); }
const todo = jobs.filter(j => !done.has(j.join()));
console.log(`${jobs.length} matches, ${jobs.length - todo.length} already in ${file}, ${todo.length} to run, ${J} at a time`);
let next = 0, live = 0, n = 0; const t0 = Date.now();
function go() {
  while (live < J && next < todo.length) {
    const [map, a, b, seed] = todo[next++]; live++;
    const c = fork(__filename, ['--one', map, a, b, String(seed), maxT, ident, arg('rw', '')]);
    c.on('message', m => { fs.appendFileSync(file, JSON.stringify(m) + '\n'); n++;
      console.log(`${n}/${todo.length} ${((Date.now() - t0) / 60000).toFixed(1)} min  ${m.map} ${m.f.join(' vs ')} seed ${m.seed}: ${m.t} s, winner ${m.winner == null || m.winner < 0 ? 'none' : m.f[m.winner]}${m.how ? ' (' + m.how + ')' : ''}${ident === '1' ? (m.same ? ' identical' : ' DIFFERENT') : ''}${m.err ? ' ERROR ' + m.err.slice(0, 200) : ''}`); });
    c.on('exit', () => { live--; go(); });
  }
}
go();
