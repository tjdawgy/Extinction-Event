// Batch 9c, step 5: how the matches of one personality's Normal against its own Easy go, every 2 minutes (Normal / Easy): army value, units bought,
// units lost, credits and energy in the bank, Refineries, tier 2 and 3 buildings, nodes held.   node audit/sim/ladder9c-look.js [faction] [maps] [n]
const { fork } = require('child_process'), W = 4, F = process.argv[2] || 'axiarchs', MAPS = (process.argv[3] || 'classic,riftcanyon,threelane').split(','), N = +(process.argv[4] || 1);
if (process.argv[5] !== undefined) {
  const S = require('./fast').loadFast(1, { exports: ['ROSTER9', 'rwD'] }), p = +process.argv[5]; let i = 0;
  for (const m of MAPS) for (const w of Object.keys(S.ROSTER9[F])) for (let k = 0; k < 2 * N; k++, i++) {
    if (i % W !== p) continue; const s = k % 2; S.reseed(7700 + i); const g = S.newGame(s ? 'normal' : 'easy', { seed: 7700 + i, map: m, autoPlayer: true, autoDiff: s ? 'easy' : 'normal', factions: [F, F], who9: [w, w] }); g.countdown = 0; const rows = []; let nx = 120;
    const val = o => Object.entries(o || {}).reduce((a, [t, n]) => a + (S.UDEF[t] && S.UDEF[t].cost ? n * (S.UDEF[t].cost.c + S.UDEF[t].cost.e) : 0), 0);
    while (!g.over && g.t < 1810) { S.update(g, S.TICK); g.events.length = 0; if (g.t >= nx) { nx += 120; rows.push([s, 1 - s].map(z => { const q = g.ents.filter(e => e.side === z && e.hp > 0), b = q.filter(e => e.kind === 'b'), x = g.stats.sides[z], bt = val(x.built), v = q.reduce((a, u) => a + (u.kind === 'u' && S.UDEF[u.type].cost ? S.UDEF[u.type].cost.c + S.UDEF[u.type].cost.e : 0), 0);
      return { army: v, bought: bt, lost: val(x.lost), bankC: g.sides[z].res.c, bankE: g.sides[z].res.e, ref: b.filter(e => e.type === 'refinery').length, t2: b.filter(e => e.tier >= 2).length, t3: b.filter(e => e.tier >= 3).length, nodes: g.nodes.filter(n => n.owner === z).length }; })); } }
    process.send({ m, w, rows, won: g.winner === s ? 1 : 0, t: g.t });
  }
} else { const out = []; let live = W; for (let i = 0; i < W; i++) { const c = fork(__filename, [F, MAPS.join(','), String(N), String(i)]); c.on('message', x => out.push(x)); c.on('exit', () => { if (--live) return;
  console.log(`${F} Normal v Easy: Normal won ${out.filter(x => x.won).length} of ${out.length}`); for (const won of [1, 0]) { const q = out.filter(x => x.won === won); console.log(won ? 'matches Normal won' : 'matches Normal lost');
    for (let k = 0; k < 12; k++) { const e = q.filter(x => x.rows[k]); if (e.length < 3) break; console.log(`  ${2 * k + 2}:00 (${e.length}) ` + Object.keys(e[0].rows[k][0]).map(n => `${n} ${[0, 1].map(j => { const v = e.reduce((a, x) => a + x.rows[k][j][n], 0) / e.length; return v < 20 ? v.toFixed(1) : Math.round(v); }).join('/')}`).join('  ')); } } }); } }
