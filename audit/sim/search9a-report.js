// Batch 9a, step 4: the search's tables (node audit/sim/search9a.js --out DIR --report): the best settings per faction and how they play,
// validation with 95% intervals, draws, sieges, the Ruinmaw, the owner's twelve, and which dials went with winning.
const path = require('path'), fs = require('fs');
module.exports = OUT => {
  const S = require('./search9a'), D = require('./dial-space'), { FA, wilson } = S, rd = n => { const f = path.join(OUT, n); return fs.existsSync(f) ? fs.readFileSync(f, 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l)) : []; };
  const cands = rd('cands.jsonl'), ms = rd('matches.jsonl'), B = S.book(cands, ms), V = ms.filter(m => m.why === 'validate' || m.why === 'today'), L = []; const say = s => L.push(s), pc = x => Math.round(x * 100) + '%';
  const byId = new Map(cands.map(c => [c.id, c])), hours = rd('time.jsonl').reduce((a, x) => a + x.h, 0);
  say(`# The pilot search\n\n${ms.length} matches (${ms.length - V.length} searching, ${V.length} validating), ${cands.length} settings, ${hours.toFixed(1)} hours searching.\n`);
  const rec = a => { const w = a.filter(r => r.w === r.me).length, d = a.filter(r => r.w === -1).length; return `${w}-${a.length - w - d}-${d}`; }, wl = a => { const w = a.filter(r => r.w === r.me).length, n = a.filter(r => r.w !== -1).length; return wilson(w, a.length) + (n ? `; of decided ${pc(w / n)}` : ''); };
  const mean = (a, f) => { const x = a.map(f).filter(v => v !== null && v !== undefined); return x.length ? x.reduce((p, q) => p + q, 0) / x.length : null; }, my = r => r.sides[r.me];
  const line = (name, a) => { const fr = a.filter(r => r.map === 'frontier'), cl = a.filter(r => r.map === 'classic'); say(`| ${name} | ${rec(a)} | ${wl(a)} | ${rec(fr)} | ${rec(cl)} | ${a.length ? (mean(a, r => r.t) / 60).toFixed(1) : ''} |`); };
  const head = () => say('| setting | W-L-D | won, all matches (95%) | Frontier | Classic | mean min |\n|---|---|---|---|---|---|');
  if (V.length) {
    say('\n## Validation against today\'s Hard (fresh seeds)\n'); head();
    for (const fc of FA) {
      line(`**${fc}: today's Hard**`, V.filter(r => r.why === 'today' && r.fac === fc));
      for (const id of [...new Set(V.filter(r => r.why === 'validate' && r.fac === fc).map(r => r.cand))]) line(`${fc} #${id} (${byId.get(id).root}) ${cell2(B.get(id))}`, V.filter(r => r.why === 'validate' && r.cand === id));
    }
    say('\nHow they play (validation): first attack, expansions on Frontier, sieges begun and given up a match (Frontier), army money by kind, Ruinmaws a match\n\n| setting | first attack s | expansions | sieges / given up | cheap | siege | air | Ruinmaws |\n|---|---|---|---|---|---|---|---|');
    const how = (name, a) => { const fr = a.filter(r => r.map === 'frontier'); say(`| ${name} | ${Math.round(mean(a, r => my(r).first) || 0)} | ${(mean(fr, r => my(r).ex && my(r).ex[0]) || 0).toFixed(1)} | ${(mean(fr, r => my(r).k7 ? my(r).k7[0] : 0) || 0).toFixed(1)} / ${(mean(fr, r => my(r).k7 ? my(r).k7[1] : 0) || 0).toFixed(1)} | ${pc(mean(a, r => my(r).cheap))} | ${pc(mean(a, r => my(r).siege))} | ${pc(mean(a, r => my(r).air))} | ${(mean(a, r => my(r).built.ruinmaw || 0)).toFixed(1)} |`); };
    for (const fc of FA) { how(`**${fc}: today's Hard**`, V.filter(r => r.why === 'today' && r.fac === fc)); for (const id of [...new Set(V.filter(r => r.why === 'validate' && r.fac === fc).map(r => r.cand))]) how(`${fc} #${id}`, V.filter(r => r.why === 'validate' && r.cand === id)); }
  }
  say('\n## The best of each style (search matches; score = win 1, draw 0.3, pulled toward 0.4)\n');
  for (const fc of FA) { say(`\n**${fc}**\n\n| style (first attack / expansions / army) | setting | from | matches | score | first attack s | expansions | cheap / siege / air |\n|---|---|---|---|---|---|---|---|`); for (const b of S.elites(B, fc)) say(`| ${S.cell(b)} | #${b.c.id} | ${b.c.root} | ${b.n} | ${b.score.toFixed(2)} | ${b.style.fa} | ${b.style.exN} | ${b.style.cheap} / ${b.style.siege} / ${b.style.air} |`); const T = [...B.values()].filter(b => b.c.fac === fc && b.c.today); say(`\ntoday: ${T.map(b => `${b.c.today} ${b.score.toFixed(2)} (${b.n})`).join(', ')}`); }
  say('\n## The owner\'s twelve: each hand-made start, and the best setting grown from it\n\n| start | ' + FA.join(' | ') + ' |\n|---|---|---|---|');
  for (const r of Object.keys(D.ROSTER)) say(`| ${r} | ` + FA.map(fc => { const a = [...B.values()].filter(b => b.c.fac === fc && b.c.root === r && b.n), s = a.find(b => b.c.round === 0), g = a.slice().sort((x, y) => y.score - x.score)[0]; return s ? `${s.score.toFixed(2)} (${s.n}) → ${g.score.toFixed(2)} (${g.n}), ${a.length} tried` : ''; }).join(' | ') + ' |');
  // which dials went with winning: over the settings tried, the score's correlation with a number dial, or the spread of a choice's means
  say('\n## The dials that went with winning (every setting tried, search matches)\n\nSettings grown from one parent share its dials, so in these lists a good family can make a harmless dial look strong. "Only random" uses just the settings drawn at random (none grown from another): fewer, but independent.\n');
  const F = require('./fast').loadFast(1, {}), val = (b, k) => { const c = b.c; if (c.set[k] !== undefined) return c.set[k]; const t = F.dialsOf(c.base), [a, x] = k.split('.'); let v = x ? t[a][x] : t[a]; if (k === 'sig') v = t.sig[c.fac]; if (Array.isArray(v)) v = typeof v[0] === 'number' ? (v[0] + v[1]) / 2 : 'own'; return v; };
  for (const fc of ['only random', 'all', ...FA]) {
    const A = [...B.values()].filter(b => b.n >= 4 && !b.c.today && (fc === 'all' || (fc === 'only random' ? b.c.root === 'random' && !b.c.from : b.c.fac === fc))); if (A.length < 12) continue; const facMean = Object.fromEntries(FA.map(x => [x, mean(A.filter(b => b.c.fac === x), b => b.score) || 0])), y = b => b.score - facMean[b.c.fac], rows = [];
    for (const k of D.KEYS) {
      const pts = A.map(b => [val(b, k), y(b), b.n]).filter(p => p[0] !== undefined && p[0] !== null), n = pts.length;
      if (D.SPACE[k].c) { const G = {}; for (const [v, s] of pts) (G[v] || (G[v] = [])).push(s); const g = Object.entries(G).filter(([, a]) => a.length >= 5).map(([v, a]) => [v, a.reduce((p, q) => p + q, 0) / a.length, a.length]).sort((a, b) => b[1] - a[1]); if (g.length < 2) continue; const sst = pts.reduce((a, p) => a + p[1] ** 2, 0), ssb = g.reduce((a, x) => a + x[2] * x[1] ** 2, 0), df = g.length - 1, Fv = ssb / df / Math.max(1e-9, (sst - ssb) / Math.max(1, n - g.length)); rows.push([k, Math.sqrt(Math.max(0, Fv)) , `best ${g[0][0]} (${g[0][1] >= 0 ? '+' : ''}${g[0][1].toFixed(2)}), worst ${g[g.length - 1][0]} (${g[g.length - 1][1].toFixed(2)})`]); }
      else { const mx = mean(pts, p => p[0]), sx = Math.sqrt(mean(pts, p => (p[0] - mx) ** 2)), my2 = mean(pts, p => p[1]), sy = Math.sqrt(mean(pts, p => (p[1] - my2) ** 2)); if (!sx || !sy) continue; const r = mean(pts, p => (p[0] - mx) * (p[1] - my2)) / sx / sy, t = r * Math.sqrt((n - 2) / Math.max(1e-6, 1 - r * r)); rows.push([k, Math.abs(t), `${r > 0 ? 'higher' : 'lower'} is better (r ${r.toFixed(2)})`]); }
    }
    say(`\n**${fc}** (${A.length} settings; strength about 2 = could be luck, 3+ = likely real)\n`); for (const r of rows.sort((a, b) => b[1] - a[1]).slice(0, fc === 'all' || fc === 'only random' ? 15 : 8)) say(`- ${r[0]}: ${r[2]}, strength ${r[1].toFixed(1)}`);
  }
  say('\n## The finalists\' dials\n'); const fin = rd('finalists.json')[0] || {}; for (const fc of FA) for (const id of fin[fc] || []) say(`- ${fc} #${id} (${byId.get(id).root}, base ${byId.get(id).base}): \`${JSON.stringify(byId.get(id).set)}\``);
  fs.writeFileSync(path.join(OUT, 'report.md'), L.join('\n') + '\n'); console.log(L.join('\n'));
  function cell2(b) { return b && b.style ? S.cell(b) : ''; }
};
