// Batch 9b: the owner's approved roster as search spaces (docs/AI_SEARCH.md "9b"). Each faction's personality: base (today's personality whose
// habits fill the gaps), fix (dials that make it what it is: never searched), lim (narrower limits for some dials), seeds (where the search
// starts). A dial not named may take anything dial-space.js allows. maybe: ships only if strong and different.
const D = require('./dial-space'), N = 99999, r = (lo, hi, step = 0.1) => ({ lo, hi, step }), c = (...a) => ({ c: a });
const UNITS = {
  lastfist: ['rifle', 'heavy', 'sniper', 'tank', 'artillery', 'titan', 'flame', 'hydra', 'aircraft', 'interceptor', 'leviathan', 'medic'],
  bloomhost: ['skitterling', 'leaper', 'ravager', 'spitter', 'queen', 'bilecaster', 'bulwark', 'gorebore', 'ruinmaw', 'broodback', 'dreadthorn', 'razor6', 'gnatcloud', 'blightwing', 'talonmaw', 'skywyrm'],
  axiarchs: ['shardling', 'riftstalker', 'parallax', 'lancer', 'marksman', 'bastion', 'severance', 'worldbreaker', 'gravemantle', 'eventide', 'wraithwing', 'prismwing', 'shardstorm', 'voidcarrier', 'sovereign'],
};
const SPACE = fac => { const S = { ...D.SPACE, closeAt: c(N, 840, 960, 1080, 1200) }; for (const t of UNITS[fac]) S['units.' + t] = r(0.4, 3, 0.2); return S; };
// What every faction's version of a personality shares
const K = {
  aggressor: { base: 'aggressor', fix: { attackAt: 0, openAt: 0 }, lim: { opening: c('rush', 'pressure'), upgrades: c('army', 'infantry', 'greedy'), earlyArmy: r(0.8, 1, 0.05), leadAt: c(240, 300), leadArmy: r(500, 1200, 100), deadline: c(420, 540), contestAt: r(90, 180, 30), exMax: c(0, 1, 2, 3), exFrom: c(180, 240, 360), turrets: c(0), minArmy: r(200, 500, 100), sgFrom: r(240, 420, 60) } },
  turtle: { base: 'turtle', fix: { hold: 'ramp', exOrder: 'safe', raid: 0, flank: 0 }, lim: { opening: c('fort'), upgrades: c('fort', 'economy', 'greedy', 'armor'), turrets: c(1, 2, 3), exPads: c('fort', 'mixed'), openAt: c(420, 540), exFrom: c(180, 240, 360, 540), waveSize: r(1, 1.5, 0.05), fieldEdge: r(1.1, 1.6, 0.05), contestAt: r(300, 600, 30), sgFrom: r(480, 840, 60), 'nodes.gun': r(1, 2) } },
  economist: { base: 'economist', fix: {}, lim: { opening: c('greedy'), upgrades: c('economy', 'greedy'), refineries: c(1, 2), earlyArmy: r(0.3, 0.45, 0.05), exFrom: c(90, 120, 180), exMax: c(3, 4, 6), exPads: c('eco', 'mixed'), 'nodes.ref': r(1.3, 2), leadAt: c(300, 420, N), leadArmy: r(1200, 2500, 100), sgMin: r(1600, 4000, 200) } },
  trickster: { base: 'trickster', fix: { opportunist: true, exStrike: true }, lim: { opening: c('greedy', 'standard', 'pressure'), raid: c(0.5, 1), flank: c(0.4, 0.6), feint: c(0, 0.15, 0.3), hold: c('gate', 'south') } },
  armor: { base: 'boomer', fix: { pathKeep: 1 }, lim: { opening: c('armor', 'greedy'), upgrades: c('armor', 'greedy'), 'mix.heavy': r(1.6, 2.5), 'mix.cheap': r(0.4, 0.9), 'mix.siege': r(0.3, 1), 'mix.air': r(0.2, 0.6), turrets: c(0) } },
  siege: { base: 'boomer', fix: {}, lim: { 'mix.siege': r(1.8, 2.5), 'mix.air': r(0.2, 0.9), sgClear: r(0.9, 1.3), sgMin: r(1200, 3000, 200), sgTurn: r(1.6, 2.6) } },
  air: { base: 'boomer', fix: { pathAir: 'A', pathKeep: 1 }, lim: { opening: c('tech', 'greedy'), upgrades: c('air'), 'mix.air': r(1.8, 2.5), 'mix.siege': r(0.3, 0.9), 'mix.heavy': r(0.4, 1.1) } },
  combined: { base: 'boomer', fix: {}, lim: { counter: r(1, 1.8), 'mix.cheap': r(0.8, 1.4), 'mix.heavy': r(0.8, 1.5), 'mix.siege': r(0.8, 1.6), 'mix.air': r(0.8, 1.6), 'mix.antiair': r(0.8, 1.6), 'mix.support': r(0.8, 1.6), scout: r(30, 70, 10), opening: c('greedy', 'standard') } },
  swarm: { base: 'boomer', fix: {}, lim: { opening: c('greedy', 'rush', 'pressure'), 'mix.cheap': r(1.7, 2.5), 'mix.heavy': r(0.4, 1), 'mix.siege': r(0.3, 0.9), 'mix.air': r(0.2, 0.8), upgrades: c('greedy', 'infantry', 'economy') } },
};
// One faction's own: more limits, and seeds (each { base?, set }); every personality also starts from its bare style
const P57 = { earlyArmy: 0.35, pathBarracks: 'A', pathAir: 'A', turrets: 0, 'mix.heavy': 2, 'mix.siege': 2.4, 'mix.antiair': 0.5, fieldEdge: 1.15, minArmy: 1400, leadAt: N, leadArmy: 1100, massEdge: 1.3, massByEdge: 0.8, opportunist: false, armyFirst: true, 'nodes.tower': 1.6, 'nodes.gun': 1.1, 'nodes.cache': 1, exFrom: 180, exMax: 3, ferNeed: 1.2, ferJoin: true, raid: 0.5, sgMin: 1600, sgAhead: 1.7, sgTurn: 1.8 };
const P139 = { ...P57, 'mix.siege': 0.4, 'nodes.tower': 0.8, retreat: 0.9, ferFrom: 720, exOrder: 'near', engage: 1.35, exStrike: true };
const GREEDY = { opening: 'greedy', upgrades: 'greedy', refineries: 1, earlyArmy: 0.35, upgradeAt: -75 }; // the economy every strong setting of the pilot had
const own = {
  lastfist: {
    aggressor: { lim: { 'mix.cheap': r(1.3, 2.5), 'units.rifle': r(1, 3, 0.2) }, seeds: [{ set: { 'mix.cheap': 1.8, 'units.rifle': 1.6, pathBarracks: 'B' } }] },
    turtle: { lim: { 'mix.siege': r(1, 2.5) }, seeds: [{ set: { 'mix.siege': 1.6, turrets: 2, lastCall: 1020 } }] },
    economist: { seeds: [{ set: { massArmy: 3500, exMax: 4, exFrom: 120, exGap: 75 } }] },
    armor: { lim: { 'units.tank': r(1.2, 3, 0.2), pathFactory: c('A', 'B') }, seeds: [{ set: { ...GREEDY, 'units.tank': 1.8, pathFactory: 'A', waveSize: 1.2 } }, { set: { ...GREEDY, 'units.tank': 1.6, 'units.flame': 1.6, pathFactory: 'B' } }] },
    siege: { fix: { pathFactory: 'A', pathKeep: 1 }, lim: { 'units.artillery': r(1.2, 3, 0.2) }, seeds: [{ set: { ...GREEDY, 'mix.siege': 2.3, sgNeed: 400, sgClear: 1, sgMin: 2000, sgTurn: 2, exFrom: 180, exMax: 3, 'nodes.gun': 1.5, 'nodes.tower': 1.4 } }] },
    air: { lim: { 'units.aircraft': r(1, 3, 0.2), 'units.leviathan': r(1.4, 3, 0.2), 'mix.antiair': r(1, 2) }, seeds: [{ set: { 'units.leviathan': 2.2, 'mix.air': 2.3, 'mix.antiair': 1.4 } }, { set: { ...GREEDY, upgrades: 'air', 'units.leviathan': 2, 'mix.air': 2, 'mix.antiair': 1.2 } }] },
    combined: {},
    trickster: { maybe: true, fix: { pathAir: 'A' }, lim: { 'mix.air': r(1.3, 2.3), 'units.aircraft': r(1.2, 3, 0.2) }, seeds: [{ set: { ...GREEDY, 'mix.air': 1.7 } }] },
  },
  bloomhost: {
    economist: { seeds: [{ set: { massArmy: 3500, exMax: 4, exFrom: 120, exGap: 75, turrets: 0, 'mix.air': 0.4 } }] },
    trickster: { fix: { pathFactory: 'A', pathKeep: 1 }, lim: { 'units.gorebore': r(1.4, 3, 0.2), 'units.ruinmaw': r(1, 3, 0.2), pathBarracks: c('A', 'B') }, seeds: [{ base: 'boomer', set: { ...GREEDY, 'units.gorebore': 2, 'units.ruinmaw': 1.6, 'units.leaper': 1.6, pathBarracks: 'B', 'mix.air': 0.4 } }] },
    armor: { fix: { pathFactory: 'B' }, lim: { 'mix.siege': r(0.3, 0.9), 'mix.cheap': r(0.4, 1.1) }, seeds: [{ set: { ...P139, pathFactory: 'B' } }] },
    swarm: { seeds: [{ set: { ...P139, 'mix.heavy': 0.7, 'mix.cheap': 2, 'units.skitterling': 1.4 } }, { set: { ...GREEDY, 'mix.cheap': 2.2, 'mix.heavy': 0.8 } }] },
    siege: { lim: { 'units.bilecaster': r(1, 3, 0.2), pathBarracks: c('A') }, seeds: [{ set: P57 }, { set: { ...P57, closeAt: 1080 } }] },
    combined: { seeds: [{ set: { ...P139, 'mix.heavy': 1.3, 'mix.siege': 1.2, 'mix.antiair': 1, 'mix.air': 0.8, counter: 1.3, scout: 60 } }] },
    aggressor: { maybe: true, lim: { 'mix.cheap': r(1.2, 2.5) }, seeds: [{ set: { 'mix.cheap': 1.6, 'mix.air': 0.4 } }] },
  },
  axiarchs: {
    turtle: { lim: { 'units.bastion': r(1.2, 3, 0.2) }, seeds: [{ set: { 'units.bastion': 1.6, turrets: 1, exFrom: 240 } }] },
    economist: { seeds: [{ set: { massArmy: 3500, exMax: 3, exFrom: 120, exOrder: 'safe' } }] },
    trickster: { fix: { pathBarracks: 'B', pathKeep: 1 }, lim: { 'units.wraithwing': r(1.2, 3, 0.2), 'units.riftstalker': r(1.2, 3, 0.2) }, seeds: [{ base: 'boomer', set: { ...GREEDY, 'units.wraithwing': 1.8, 'units.riftstalker': 1.8, counterAttack: true, engage: 1.15 } }] },
    air: { fix: { pathAir: undefined }, lim: { pathAir: c('A', 'B') }, seeds: [{ set: { pathAir: 'B', 'mix.air': 2.2 } }, { set: { ...GREEDY, upgrades: 'air', pathAir: 'A', 'mix.air': 2 } }] },
    combined: {},
    aggressor: { maybe: true, lim: { 'units.riftstalker': r(1, 3, 0.2) }, seeds: [{ set: { 'units.riftstalker': 1.8, pathBarracks: 'B', pathKeep: 1 } }] },
    armor: { maybe: true, lim: { 'units.bastion': r(1, 3, 0.2), 'units.gravemantle': r(1, 3, 0.2) }, seeds: [{ set: { ...GREEDY, 'units.bastion': 1.5, 'units.gravemantle': 1.6, pathFactory: 'B' } }] },
  },
};
const STYLE = {};
for (const fac in own) { STYLE[fac] = {}; for (const who in own[fac]) { const k = K[who], o = own[fac][who], fix = { ...k.fix, ...(o.fix || {}) }; for (const q in fix) if (fix[q] === undefined) delete fix[q]; const lim = { ...k.lim, ...(o.lim || {}) }; STYLE[fac][who] = { base: k.base, fix, lim, seeds: o.seeds || [], maybe: !!o.maybe }; } }
const hand = { aggressor: 'Aggressor', turtle: 'Turtle', economist: 'Economist', trickster: 'Trickster', armor: 'Armored Fist', swarm: 'Swarm', siege: 'Siege Master', air: 'Air Superiority', combined: 'Combined Arms' }; // 9a's hand-made starts
const spaceOf = (fac, who) => { const S = SPACE(fac), X = STYLE[fac][who]; for (const k in X.lim) S[k] = X.lim[k]; for (const k in X.fix) delete S[k]; return S; };
const val = (R, d) => { if (d.c) return d.c[Math.floor(R() * d.c.length)]; const n = Math.round((d.hi - d.lo) / d.step); return +(d.lo + Math.floor(R() * (n + 1)) * d.step).toFixed(4); };
function near(R, d, v) { if (d.c || typeof v !== 'number' || R() < 0.2) return val(R, d); const s = (R() < 0.5 ? -1 : 1) * d.step * (1 + Math.floor(R() * 3)); return +Math.min(d.hi, Math.max(d.lo, v + s)).toFixed(4); }
// A setting made to fit its style: the fixed dials set, every limited dial present and inside its limits (R: how a missing one is chosen)
function fit(R, fac, who, set) {
  const X = STYLE[fac][who], S = spaceOf(fac, who), o = {};
  for (const [k, v] of Object.entries(set)) { const d = S[k]; if (!d) continue; o[k] = d.c ? d.c.includes(v) ? v : val(R, d) : typeof v === 'number' ? +Math.min(d.hi, Math.max(d.lo, v)).toFixed(4) : val(R, d); }
  for (const k in X.lim) if (o[k] === undefined) { const d = X.lim[k]; o[k] = d.c ? d.c[0] : /^(mix|units)\./.test(k) && d.lo <= 1 && d.hi >= 1 ? 1 : +(d.lo + Math.round((d.hi - d.lo) / 2 / d.step) * d.step).toFixed(4); }
  return { ...o, ...X.fix };
}
const seeds = (R, fac, who) => { const X = STYLE[fac][who], H = D.ROSTER[hand[who]], L = X.seeds.map(s => ({ base: s.base || X.base, set: fit(R, fac, who, s.set) })); if (H) L.push({ base: H.base, set: fit(R, fac, who, H.set) }); if (who === 'combined') L.unshift({ base: 'boomer', set: {} }); else if (X.base !== 'boomer' && who !== 'turtle' && who !== 'aggressor') L.push({ base: 'boomer', set: fit(R, fac, who, GREEDY) }); return L; };
function mutate(R, fac, who, a, mate) {
  const S = spaceOf(fac, who), keys = Object.keys(S), lim = Object.keys(STYLE[fac][who].lim), set = { ...a.set }, n = 3 + Math.floor(R() * 5);
  if (mate) for (const k of keys) if (mate.set[k] !== undefined && R() < 0.4) set[k] = mate.set[k];
  for (let i = 0; i < n; i++) { const k = R() < 0.35 && lim.length ? lim[Math.floor(R() * lim.length)] : keys[Math.floor(R() * keys.length)]; if (set[k] !== undefined && !lim.includes(k) && R() < 0.15) delete set[k]; else set[k] = near(R, S[k], set[k]); }
  return { base: a.base, set: fit(R, fac, who, set) };
}
const expand = (x, fac) => D.expand(x, fac);
module.exports = { STYLE, UNITS, seeds, mutate, fit, expand, spaceOf, N };
if (require.main === module) { let n = 0; const R = Math.random; for (const f in STYLE) for (const w in STYLE[f]) { const s = seeds(R, f, w); n += s.length; console.log(f, w, s.length, JSON.stringify(expand(mutate(R, f, w, s[0], s[1]), f)).slice(0, 200)); } console.log(n, 'seeds'); }
