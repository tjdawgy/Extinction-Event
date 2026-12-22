// Batch 9a, step 4: what the strategy search may set each dial to (docs/AI_SEARCH.md), and the owner's twelve personalities written as dial
// settings: hand-made starting points for the search. Everything here is a decision; nothing in the skill group (the difficulty) is searched.
const N = 99999, num = (lo, hi, step) => ({ lo, hi, step }), one = (...c) => ({ c });
const SPACE = {
  taste: one('boomer', 'economist', 'turtle', 'aggressor', 'trickster'), abilities: one('boomer', 'economist', 'turtle', 'aggressor', 'trickster'),
  opening: one('standard', 'greedy', 'fort', 'rush', 'pressure', 'tech', 'armor'), upgrades: one('greedy', 'economy', 'fort', 'army', 'none', 'air', 'armor', 'infantry'),
  refineries: one(-1, 0, 1, 2), earlyArmy: num(0.3, 1, 0.05), upgradeAt: num(-90, 60, 15), pathBarracks: one('A', 'B'), pathFactory: one('A', 'B'), pathAir: one('A', 'B'), pathKeep: num(0.6, 1, 0.1),
  flush: num(400, 1500, 100), bank: num(1000, 3500, 250), turrets: one(0, 0, 1, 2, 3), sig: one(0, 1),
  'mix.cheap': num(0.4, 2.5, 0.1), 'mix.heavy': num(0.4, 2.5, 0.1), 'mix.siege': num(0.3, 2.5, 0.1), 'mix.air': num(0.2, 2.5, 0.1), 'mix.antiair': num(0.5, 2, 0.1), 'mix.support': num(0.5, 2, 0.1), counter: num(0.4, 1.8, 0.1),
  waveSize: num(0.6, 1.5, 0.05), fieldEdge: num(0.6, 1.6, 0.05), attackEdge: num(0.7, 1.5, 0.05), minArmy: num(200, 1500, 100), attackAt: one(0, 0, 0, 240, 360, 480), deadline: one(420, 540, 720, 900, N),
  leadAt: one(240, 300, 420, N), leadArmy: num(500, 2500, 100), leadEdge: num(1, 1.8, 0.1), massArmy: one(1200, 1800, 2500, 3500, 4500, N), massEdge: num(0.8, 1.5, 0.1), massBy: one(420, 540, 720, 900, N), massByEdge: num(0.7, 1.3, 0.1), counterAttack: one(true, false),
  retreat: num(0.4, 0.9, 0.05), feint: one(0, 0, 0.15, 0.3), opportunist: one(true, false), armyFirst: one(true, false), scout: num(30, 120, 10),
  'nodes.ref': num(0.5, 2, 0.1), 'nodes.tower': num(0.4, 2, 0.1), 'nodes.forge': num(0.5, 2, 0.1), 'nodes.relay': num(0.4, 2, 0.1), 'nodes.spring': num(0.4, 2, 0.1), 'nodes.gun': num(0.4, 2, 0.1), 'nodes.cache': num(0.5, 2, 0.1),
  exFrom: one(90, 120, 180, 240, 360, 540), exMax: one(0, 1, 2, 3, 4, 6), exGap: num(45, 200, 15), exContested: one(0, 0, 420, 720, N), exOrder: one('near', 'safe'), exPads: one('eco', 'fort', 'army', 'mixed'), exStrike: one(true, false),
  ferFrom: one(150, 180, 240, 300, 480, 720), ferNeed: num(1.2, 3, 0.1), ferJoin: one(true, false),
  contest: num(0.8, 2.2, 0.1), contestAt: num(90, 600, 30), hold: one('gate', 'ramp', 'south'), engage: num(1, 1.8, 0.05), pullBack: num(1.1, 2.4, 0.05), flank: one(0, 0.2, 0.4, 0.6), raid: one(0, 0.5, 1, 1.5, 2), openAt: one(0, 0, 420, 540),
  sgFrom: num(240, 840, 60), sgMin: num(800, 4000, 200), sgAhead: num(1, 2.4, 0.1), sgNeed: one(0, 0, 200, 400, 800, 1200), sgTurn: num(1.2, 2.6, 0.1), sgKeep: num(0.15, 0.5, 0.05), sgAgain: num(30, 150, 15), sgClear: num(0.9, 1.8, 0.1), lastCall: one(780, 900, 1020, 1170, N),
};
const PADS = { eco: ['refinery', 'refinery', 'reactor', 'refinery'], fort: ['turret', 'refinery', 'turret', 'reactor'], army: ['barracks', 'refinery', 'turret', 'factory'], mixed: ['refinery', 'reactor', 'refinery', 'turret'] };
// A flat candidate { base: today's personality it fills gaps from, set: { dial: value } } as newGame's opts.dials entry
function expand(c, fac) {
  const o = { style: c.base };
  for (const [k, v] of Object.entries(c.set)) { if (k === 'exPads') o.exPads = PADS[v]; else if (k === 'sig') o.sig = { [fac]: v }; else if (k.includes('.')) { const [a, b] = k.split('.'); (o[a] || (o[a] = {}))[b] = v; } else o[k] = v; }
  if (c.set.ferFrom !== undefined) o.ferHome = Math.min(c.set.ferFrom, c.set.ferHome ?? c.set.ferFrom);
  return o;
}
const val = (R, k) => { const d = SPACE[k]; if (d.c) return d.c[Math.floor(R() * d.c.length)]; const n = Math.round((d.hi - d.lo) / d.step); return +(d.lo + Math.floor(R() * (n + 1)) * d.step).toFixed(4); };
function near(R, k, v) { const d = SPACE[k]; if (d.c || typeof v !== 'number' || R() < 0.25) return val(R, k); const s = (R() < 0.5 ? -1 : 1) * d.step * (1 + Math.floor(R() * 3)); return +Math.min(d.hi, Math.max(d.lo, v + s)).toFixed(4); }
const KINDS = ['boomer', 'economist', 'turtle', 'aggressor', 'trickster'], KEYS = Object.keys(SPACE);
const sample = R => { const set = {}; for (const k of KEYS) if (R() < 0.35) set[k] = val(R, k); return { base: KINDS[Math.floor(R() * KINDS.length)], set }; };
const mutate = (R, c, mate) => { const set = { ...c.set }; if (mate && R() < 0.4) for (const k of KEYS) if (mate.set[k] !== undefined && R() < 0.5) set[k] = mate.set[k]; const n = 3 + Math.floor(R() * 6); for (let i = 0; i < n; i++) { const k = KEYS[Math.floor(R() * KEYS.length)]; if (set[k] !== undefined && R() < 0.15) delete set[k]; else set[k] = near(R, k, set[k]); } return { base: c.base, set }; };
// The owner's twelve, as starting points
const ROSTER = {
  Aggressor: { base: 'aggressor', set: { opening: 'pressure', upgrades: 'army', earlyArmy: 1, waveSize: 0.7, attackEdge: 0.8, leadAt: 240, leadArmy: 600, leadEdge: 1.1, minArmy: 300, sgFrom: 240, sgMin: 1000, sgAhead: 1.3, contestAt: 90, contest: 0.9, exFrom: 240, exMax: 2, raid: 1 } },
  Turtle: { base: 'turtle', set: { turrets: 2, exFrom: 360, exMax: 2, sgAhead: 1.8, lastCall: 1020, 'nodes.gun': 1.7, 'nodes.spring': 1.6 } },
  Economist: { base: 'economist', set: { exFrom: 120, exMax: 4, exGap: 75, exPads: 'eco', refineries: 2, massArmy: 3500, sgMin: 2400, 'nodes.ref': 1.8 } },
  Trickster: { base: 'trickster', set: { opening: 'greedy', upgrades: 'greedy', raid: 0.5, flank: 0.6, feint: 0.3, exStrike: true, exFrom: 120, exMax: 3, 'nodes.tower': 1.5, opportunist: true } },
  'Armored Fist': { base: 'boomer', set: { opening: 'armor', upgrades: 'armor', 'mix.heavy': 1.8, 'mix.cheap': 0.5, 'mix.siege': 1.3, massArmy: 3500, sgMin: 2600, waveSize: 1.3, exFrom: 180, exMax: 3 } },
  Swarm: { base: 'boomer', set: { opening: 'rush', upgrades: 'infantry', 'mix.cheap': 2.3, 'mix.heavy': 0.7, 'mix.siege': 0.5, 'mix.air': 0.4, earlyArmy: 1, flush: 400, leadAt: 240, leadArmy: 800, sgFrom: 300, sgMin: 1200, exMax: 3, exFrom: 180 } },
  'Siege Master': { base: 'boomer', set: { 'mix.siege': 2.3, 'mix.cheap': 1, upgrades: 'armor', sgNeed: 800, sgClear: 1, sgMin: 2000, sgTurn: 2, exFrom: 180, exMax: 3, 'nodes.gun': 1.5, 'nodes.tower': 1.4 } },
  Scoutmaster: { base: 'boomer', set: { scout: 30, counter: 1.7, 'nodes.tower': 2, raid: 1, exFrom: 180, exMax: 3 } },
  Opportunist: { base: 'boomer', set: { opportunist: true, raid: 0.5, counterAttack: true, leadAt: 240, leadArmy: 700, leadEdge: 1.3, engage: 1.15, pullBack: 1.2, sgAhead: 1.8, sgFrom: 300, sgMin: 1200, ferJoin: true } },
  'Air Superiority': { base: 'economist', set: { opening: 'tech', upgrades: 'air', 'mix.air': 2.3, 'mix.antiair': 1.5, 'mix.heavy': 0.7, massArmy: 2500, exFrom: 180, exMax: 3 } },
  'Fortress Engineer': { base: 'turtle', set: { turrets: 3, exPads: 'fort', exFrom: 240, exMax: 3, hold: 'ramp', 'mix.siege': 1.6, sgAhead: 2, 'nodes.gun': 2, lastCall: 1020, massArmy: 3500, massBy: 900 } },
  'Combined Arms': { base: 'boomer', set: { counter: 1.3, 'mix.siege': 1.3, 'mix.support': 1.4, 'mix.air': 1.2, sgNeed: 400, massArmy: 3500, exFrom: 180, exMax: 3 } },
};
module.exports = { SPACE, PADS, ROSTER, KINDS, KEYS, expand, sample, mutate, val };
