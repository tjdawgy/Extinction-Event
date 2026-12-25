// Batch 9c: how the first minutes of a normal Hard match go: army value, credits gathered, units lost, each minute, by faction.
//   node audit/sim/early9c.js [--maps classic,twolane] [--n 12] [--t 480] [--f lastfist] [--set …] [--rw …]
const { fork } = require('child_process');
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : d; };
const F = arg('f', 'lastfist'), FO = ['lastfist', 'bloomhost', 'axiarchs'].filter(f => f !== F), MAPS = arg('maps', 'classic,twolane').split(','), N = +arg('n', 12), T = +arg('t', 480), W = +arg('workers', 4);
if (process.argv.includes('--part')) {
  const S = require('./fast').loadFast(1, { exports: ['B9C', 'ROSTER9'].concat(require('./farm').BOTX) }), p = +arg('part');
  if (arg('rw')) for (const x of arg('rw').split(',')) { const [k, v] = x.split('='); S.REWORK[k] = v !== '0'; }
  if (arg('set')) for (const x of arg('set').split(',')) { const [k, v] = x.split('='), q = k.split('.'); let o = S.B9C; while (q.length > 1) { const z = q.shift(); o = o[z] = o[z] || {}; } o[q[0]] = +v; }
  let i = 0; for (const o of FO) for (const m of MAPS) for (let k = 0; k < N; k++, i++) {
    if (i % W !== p) continue; const s = k % 2, pick = f => { const w = Object.keys(S.ROSTER9[f]).filter(x => x !== 'aggressor'); return w[(k * 3 + (f === F ? 0 : 1)) % w.length]; }, fs = s ? [o, F] : [F, o], who = s ? [pick(o), pick(F)] : [pick(F), pick(o)];
    S.reseed(7100 + i); const g = S.newGame('hard', { seed: 7100 + i, map: m, autoPlayer: true, autoDiff: 'hard', factions: fs, who9: who }); g.countdown = 0; const rows = [];
    let nx = 60; const cum = [{}, {}]; while (!g.over && g.t < T) { S.update(g, S.TICK); g.events.length = 0; if (g.t >= nx) { nx += 60; rows.push([s, 1 - s].map(z => { const q = g.ents.filter(e => e.side === z && e.hp > 0), by = {}; let v = 0; for (const u of q) if (u.kind === 'u') { const c = S.UDEF[u.type].cost; if (!c) continue; by[u.type] = (by[u.type] || 0) + c.c + c.e; v += c.c + c.e; } const x = g.stats.sides[z]; return { v, by, gc: x.gc, bank: g.sides[z].c, ref: q.filter(e => e.type === 'refinery').length, bld: q.filter(e => e.kind === 'b').length, tur: q.filter(e => e.type === 'turret').length, spent: Object.entries(x.built).reduce((a, [t, n]) => a + (S.UDEF[t] && S.UDEF[t].cost ? n * (S.UDEF[t].cost.c + S.UDEF[t].cost.e) : 0), 0), nodes: x.nodes.length }; })); } }
    process.send({ o, m, rows, w: g.over ? +(g.winner === s) : null, t: g.t });
  }
} else { const out = []; let live = W; for (let i = 0; i < W; i++) { const c = fork(__filename, ['--part', String(i), ...process.argv.slice(2)]); c.on('message', m => out.push(m)); c.on('exit', () => { if (--live) return; for (const o of FO) { const q = out.filter(x => x.o === o); console.log(`${F} v ${o}, ${MAPS.join('+')}: ${q.length} matches; ended by ${T} s: won ${q.filter(x => x.w === 1).length}, lost ${q.filter(x => x.w === 0).length}`);
  for (let k = 0; k < T / 60; k++) { const e = q.filter(x => x.rows[k]); if (!e.length) break; const a = (i, f) => Math.round(e.reduce((s, x) => s + f(x.rows[k][i]), 0) / e.length), top = i => { const B = {}; for (const x of e) for (const t in x.rows[k][i].by) B[t] = (B[t] || 0) + x.rows[k][i].by[t] / e.length; return Object.entries(B).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([t, v]) => t + ' ' + Math.round(v)).join(' '); };
    console.log(`  ${k + 1}:00 (${e.length})`, ['v', 'spent', 'gc', 'bank', 'ref', 'tur', 'bld', 'nodes'].map(n => `${n} ${a(0, x => x[n])}/${a(1, x => x[n])}`).join('  ')); console.log(`      ${top(0)}  |  ${top(1)}`); } } }); } }
