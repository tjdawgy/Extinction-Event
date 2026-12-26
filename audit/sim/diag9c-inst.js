// Batch 9c, step 2: counting inside a match (audit6a-instrument.js's way, for the fast loader): per side and unit type the damage dealt
// (health and shields really removed), the damage taken, the value killed and lost, deaths and seconds lived. Counting only: no dice, no
// field on the state, so a match plays the same with or without it (farm.js, EE_DIAG; `node audit/sim/diag9c.js same` checks).
module.exports = `;(function () {
  const Z = () => ({ dmg: {}, dmgB: {}, tak: {}, kval: {}, dead: {}, life: {}, loc: {} }); let A = [Z(), Z()], TAG = new WeakMap(), BORN = new WeakMap(), CUR = null;
  globalThis.A9 = { reset() { A = [Z(), Z()]; CUR = null; }, take(g) {
    for (const e of g.ents) if (e.kind === 'u' && e.hp > 0 && !e.temp && BORN.has(e)) add(A[e.side].life, e.type, g.t - BORN.get(e));
    const r = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, Math.round(v)])); return A.map((x, i) => { const T = g.stats.sides[i]; return Object.assign(Object.fromEntries(Object.entries(x).map(([k, o]) => [k, r(o)])), { sig: T.sig, tech: T.tech.filter(q => q[3] === 'done').map(q => [Math.round(q[0]), q[1], q[2]]), nodes: T.nodes.filter(q => q[2]).map(q => [Math.round(q[0]), q[1]]) }); }); } };
  const s7 = sig7a; sig7a = function (g, s) { return g.sides[s].sig7 === 'none' ? null : s7.apply(this, arguments); };
  const WEAP = { thorns: 'thornback', parry: 'shardling', blade: 'shardling', pustule: 'broodtyrant', bile: 'bilecaster', bileglob: 'bilecaster', acidpool: 'ruinmaw', miteacid: 'mite', exile: 'severance', sever: 'severance', erupt: 'gorebore',
    ruinbite: 'ruinmaw', ruinchew: 'ruinmaw', erupt6: 'ruinmaw', swallow6: 'ruinmaw', latch: 'leaper', trample: 'dreadthorn', rupture: 'worldbreaker', hqgun: 'B:hq', hqbeam: 'B:hq', gnat6: 'gnatcloud', bloom6: 'broodback', jaws6: 'skywyrm', tendril6: 'skywyrm', snatch6: 'talonmaw', rend6: 'talonmaw' };
  const add = (o, k, v) => { o[k] = (o[k] || 0) + v; }, tagOf = e => e.kind === 'b' ? 'B:' + e.type : e.type, who = (w, s) => CUR && CUR.s === s ? CUR.t : WEAP[w] || '?' + w;
  const uu = updateUnit, ub = updateBuilding, im = impact, dm = damage, kl = kill, su = spawnUnit;
  const step = f => function (g, u) { const prev = CUR, n0 = g.projs.length; CUR = { t: tagOf(u), s: u.side }; try { return f.apply(this, arguments); } finally { for (let i = n0; i < g.projs.length; i++) if (!TAG.has(g.projs[i])) TAG.set(g.projs[i], CUR.t); CUR = prev; } };
  updateUnit = step(uu); updateBuilding = step(ub);
  impact = function (g, p) { const prev = CUR, t = TAG.get(p); CUR = t ? { t, s: p.side } : null; try { return im.apply(this, arguments); } finally { CUR = prev; } };
  spawnUnit = function (g) { const e = su.apply(this, arguments); if (e) BORN.set(e, g.t); return e; };
  damage = function (g, e, amt, weapon, from) {
    const h0 = Math.max(0, e.hp) + (e.shp || 0) + (e.osh || 0), r = dm.apply(this, arguments), d = h0 - Math.max(0, e.hp) - (e.shp || 0) - (e.osh || 0);
    if (d > 0) { if (e.side < 2) add(A[e.side].tak, tagOf(e), d); if (from === 0 || from === 1) { const k = who(weapon, from); add(A[from].dmg, k, d); if (e.kind === 'b') add(A[from].dmgB, k, d); } }
    return r;
  };
  kill = function (g, e, by, weapon) {
    if (!e.dead && e.kind === 'u' && e.side < 2 && !e.temp) { const c = rwD(g, e.type).cost, v = c.c + c.e; add(A[e.side].dead, e.type, 1); if (!UDEF[e.type].support) { // v3.27 (batch 9d): where value dies: h / m / f = own third, middle, the enemy's third of the way between the bases; 'alone' = under 300 of friends' value within 250; 'out' = seen enemies near are worth over 1.5 times them
      const p = MAP.bases[e.side].rally, q = MAP.bases[1 - e.side].rally, X = q[0] - p[0], Y = (q[1] || 0) - (p[1] || 0), k = ((e.u - p[0]) * X + (e.v - (p[1] || 0)) * Y) / (X * X + Y * Y); let me = 0, op = 0;
      for (const o of g.ents) if (o.kind === 'u' && o.hp > 0 && o !== e && Math.abs(o.u - e.u) < 250 && Math.abs(o.v - e.v) < 250) { const z = rwD(g, o.type).cost, y = z.c + z.e; if (o.side === e.side) me += y; else if (o.side < 2) op += y; }
      const L = A[e.side].loc; add(L, k < 0.33 ? 'h' : k < 0.67 ? 'm' : 'f', v); if (me < 300) add(L, 'alone', v); if (op > 1.5 * (me + v)) add(L, 'out', v); add(L, 'all', v); } if (BORN.has(e)) add(A[e.side].life, e.type, g.t - BORN.get(e)); if (by === 0 || by === 1) add(A[by].kval, who(weapon, by), v); }
    return kl.apply(this, arguments);
  };
})();`;
