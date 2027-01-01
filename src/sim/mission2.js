/* ---------- Campaign mission 2, "Keeping Order" (v3.36): the Red Oath against the Mars rebels ----------
   An ordinary Classic game (m2Game, built like a Test Range field) with one state object, g.m2: plain data, so it saves with the game.
   Side 0 is the player (the Red Oath), side 1 the rebels: no base, no economy, no AI; m2Step is their script. Every hook in the shared
   files (canMake, tryBuild, tryUpgrade, abilityCheck, updateNodes, updateBaseHeal, damage1, rbRiders, update, serialize, deserialize) acts only when
   g.m2 exists: a normal match never has one and plays exactly as before.
   People: a Farmhand, Rifleman or Bottle Thrower is 1, a Gun Truck 2, a Tractor 3, a watch post the 2 on it. g.m2.pool holds those still
   waiting in the farm by type; m2Count = the pool + everyone on the field, never a running counter.
   The course: garrisons dug in on the fields (F), raids (R) from M2.raid.first on, then the push (push = its time) at M2.push.left people or
   M2.push.at: everyone who is left comes, nobody stays behind. won = the time the last one died; cap = the time the well was capped. */
const M2 = {
  res: { c: 300 }, marines: 8, build: ['refinery', 'reactor', 'habitat', 'barracks', 'turret', 'factory'], train: ['rifle', 'heavy', 'tank'],
  people: { rbhand: 1, rbrifle: 1, rbflame: 1, rbtruck: 2, rbtractor: 3, rbpost: 2 },
  pool: { rbhand: 80, rbrifle: 46, rbflame: 18, rbtruck: 13, rbtractor: 10 }, // 200 people
  max: 48, // at most about this many on the field before the push
  // a garrison by node: [Farmhands, Riflemen, Bottle Throwers]: 10 on the nearest field, 14 on the three in the middle, 18 on the three far ones
  gar: { west: [5, 4, 1], nw: [2, 2, 0], sw: [2, 2, 0], centre: [3, 2, 1], ne: [2, 2, 1], se: [2, 2, 1], east: [4, 3, 1] },
  far: ['ne', 'se', 'east'], farN: 2, // the far fields have this many each until the first field falls; then the rest come out
  flee: 0.3, // a field falls when this share of its garrison is left (at least 2): they run for the farm
  bag: { cut: 0.3, deep: 46 }, // behind the sandbags: this much less from guns
  post: [[1196, -98], [1196, 98]], postR: 40,
  raid: { first: 90, gap: 70, home: 430, pack: 120, loose: 230,
    list: [[5, 2, 0, 0, 0], [5, 2, 1, 0, 0], [5, 3, 1, 0, 0], [5, 3, 1, 1, 0], [5, 3, 1, 1, 0], [5, 3, 1, 1, 1], [6, 3, 2, 1, 1]] }, // the last one repeats
  push: { left: 70, at: 600, out: 5, pack: 190, loose: 330 },
  farm: 1560, // where they come out (to the map's edge)
};
const M2T = ['rbhand', 'rbrifle', 'rbflame', 'rbtruck', 'rbtractor'];
// A watch post: an old scaffold with two rifles on top. A unit that never moves, so it is aimed at, hit and saved like any other
UDEF.rbpost = { name: 'Watch post', desc: 'A tower of scrap with two Riflemen on top. They see and shoot further from up there.', fac: 'mission2', tier: 1, cost: { c: 60, e: 0 }, pop: 0, hp: 300, dmg: 0, cd: 1, range: 0, speed: 0, hitsAir: false, armor: 'building', time: 0, h: 52, noTrain: true, noCap: true, rb: 'post' };
Object.assign(PLURAL, { rbpost: 'Watch posts' }); SIGHT.rbpost = 240; GROUP_OF.rbpost = 'inf'; BODY6H.rbpost = 'large'; MUZ.rbpost = [0, 40];

function m2Game(seed) {
  const g = newGame('normal', { map: 'classic', seed, factions: ['lastfist', 'lastfist'], countdown: 0 });
  g.noStorm = true; delete g.x7b;
  const A = g.sides[0], B = g.sides[1];
  m2NoBase(g); g.ents = g.ents.filter(e => e !== B.hq);
  directControl(g, 0); directControl(g, 1);
  A.res.c = M2.res.c;
  const b = mkBuilding(g, 0, 'barracks', 4); b.built = true; b.progress = 1; b.hp = b.maxHp;
  for (let i = 0; i < M2.marines; i++) { const at = [400 + (i % 4) * 26, i < 4 ? -14 : 14], e = spawnUnit(g, 0, 'rifle', at[0], at[1]); ctlStay(g, e, at[0], at[1]); }
  const m = g.m2 = { v: 1, pool: { ...M2.pool }, F: [], R: [], posts: [], next: M2.raid.first, raids: 0, push: 0, out: null, won: 0, cap: 0, said: {} };
  for (const n of g.nodes) {
    const k = id7(n), G = M2.gar[k]; if (!G) continue;
    const big = (n.r || NODE_R) >= 60, F = { n: n.id, k, u: n.u, v: n.v, bu: n.u - (k === 'west' ? 8 : big ? 54 : 32), bh: big ? 50 : 30, n0: G[0] + G[1] + G[2], fell: 0, full: 0 };
    m.F.push(F);
    let list = [...Array(G[1]).fill('rbrifle'), ...Array(G[2]).fill('rbflame'), ...Array(G[0]).fill('rbhand')];
    if (M2.far.includes(k)) list = list.slice(0, M2.farN); else F.full = 1;
    list.forEach((t, i) => m2Post(g, F, t, i, 1));
  }
  M2.post.forEach(([u, v], i) => { m.pool.rbrifle -= 2; const e = spawnUnit(g, 1, 'rbpost', u, v); e.u = u; e.v = v; e.face = -1; e.m2p = i; ctlHold(e, u, v); m.posts.push({ id: e.id, u, v, st: 0 }); });
  for (const f of g.fog) f.ghosts = {};
  updateVision(g);
  return g;
}
function m2NoBase(g) { const B = g.sides[1]; B.hq.u = RANGE.away; B.hq.v = 0; B.hq.shielded = false; B.aiT = 1e9; B.slots.fill(null); }
// After a load: the rebels' side has no HQ in the save (hq: the fresh game's)
function m2Load(g, o, hq) { g.m2 = o.m2; g.noStorm = true; delete g.x7b; g.sides[1].hq = hq; m2NoBase(g); }

const m2People = t => M2.people[t] || 0;
function m2Count(g) {
  let n = 0; const P0 = g.m2.pool;
  for (const t of M2T) n += P0[t] * m2People(t);
  for (const e of g.ents) if (e.side === 1 && e.kind === 'u' && e.hp > 0) n += m2People(e.type);
  for (const q of g.rbq || []) if (q.s === 1) n += RBR.n;
  return n;
}
const m2Field = g => { let n = 0; for (const e of g.ents) if (e.side === 1 && e.kind === 'u' && e.hp > 0) n += m2People(e.type); return n; };
// One person (or machine) out of the farm: of type t, or whoever is left on foot. null: nobody is left
function m2Take(m, t) {
  if (m.pool[t] > 0) { m.pool[t]--; return t; }
  if (t === 'rbtruck' || t === 'rbtractor') return null;
  for (const k of ['rbhand', 'rbrifle', 'rbflame']) if (m.pool[k] > 0) { m.pool[k]--; return k; }
  return null;
}
const m2Go = (e, u, v) => { if (e.po && e.po.o === 'attack' && Math.abs(e.po.au - u) < 14 && Math.abs(e.po.av - v) < 14) return; e.po = { o: 'attack', au: u, av: v, b8: 1 }; e.holdU = undefined; e.holdV = undefined; };
function m2Out(g, i) { return [clamp(M2.farm + (i * 37 % 130), 0, L - 6), ((i * 61) % 200) - 100]; } // the farm's doors
// A place in field F's garrison: the rifles and bottles right behind the sandbags, the rest among the plants. now: already there
function m2Spot(F, t, i) {
  const big = F.bh > 40;
  if (t !== 'rbhand') { const n = big ? 5 : 3, k = i % n; return [F.bu + 15 + 17 * Math.floor(i / n), F.v + (k - (n - 1) / 2) * (big ? 20 : 20)]; }
  return [F.bu + (big ? 52 : 36) + (i % 3) * (big ? 18 : 14), F.v + ((i * 29) % (big ? 90 : 46)) - (big ? 45 : 23)];
}
function m2Post(g, F, t, i, now) {
  const k = m2Take(g.m2, t); if (!k) return;
  const [u, v] = m2Spot(F, k, i), at = now ? [u, v] : m2Out(g, i), e = spawnUnit(g, 1, k, at[0], at[1]);
  e.m2f = F.n; e.m2s = [u, v]; e.face = -1;
  if (now) ctlStay(g, e, u, v); else m2Go(e, u, v);
}
function m2Spawn(g, t, i) { const at = m2Out(g, i), e = spawnUnit(g, 1, t, at[0], at[1]); e.face = -1; return e; }

// The mission's rules for the player's side
const m2Make = (b, type) => M2.train.includes(type) && b.kind === 'b' && b.type === UDEF[type].from && b.built && b.hp > 0; // Heavies from any Barracks: there are no upgrades here
const M2NO = { ok: false, msg: 'Not in this battle' };
// Behind the sandbags of any field, hit by a gun
function m2Cover(g, e, weapon) {
  if (e.side !== 1 || e.kind !== 'u' || e.type === 'rbpost' || noCover(weapon)) return false;
  for (const F of g.m2.F) { const a = e.u - F.bu; if (a > -6 && a <= M2.bag.deep && Math.abs(e.v - F.v) <= F.bh + 8) return true; }
  return false;
}
// The player's nearest thing this unit can hurt, or null
function m2Prey(g, e) {
  const d = UDEF[e.type]; let T = null, bd = 1e9;
  for (const f of g.ents) { if (f.side !== 0 || f.hp <= 0 || f.shielded || f.gone || !rangeHurts(d, f)) continue; const k = Math.hypot(f.u - e.u, (f.v - e.v) * 0.6); if (k < bd) { bd = k; T = f; } }
  return T;
}
// A pack on its way: nobody gets more than `pack` ahead of the last one, so they arrive together and mixed. Within `loose` of its target, or of
// anything of the player's, everyone goes for the nearest thing there is
function m2March(g, us, R, pack, loose) {
  if (!us.length) return;
  if (!R.free) {
    let rear = -1e9, lead = 1e9; for (const e of us) { rear = Math.max(rear, e.u); lead = Math.min(lead, e.u); }
    const mid = us.map(e => e.u).sort((a, b) => a - b)[us.length >> 1];
    let near = lead - R.u <= loose * 0.5 && mid - R.u <= loose;
    if (!near) for (const f of g.ents) if (f.side === 0 && f.hp > 0 && f.type !== 'drone' && mid - f.u < loose * 0.8 && f.u - mid < 120) { near = true; break; }
    if (near) R.free = 1;
    else { const goal = Math.max(R.u, rear - pack); for (const e of us) { const [o, q] = e.m2o || (e.m2o = [(simRnd() - 0.5) * 50, (simRnd() - 0.5) * 190]); const u = goal + o; if (u < e.u) m2Go(e, u, clamp(R.v + q, -LANE_V, LANE_V)); } return; }
  }
  for (const e of us) { const T = m2Prey(g, e); if (T) m2Go(e, T.u, T.v); }
}
function m2Step(g) {
  const m = g.m2; if (m.won) return;
  for (const p of m.posts) { if (p.st) continue; const e = ctlEnt(g, p.id); if (!e || e.hp <= 0) { p.st = 1; continue; } e.u = p.u; e.v = p.v; e.moving = false; }
  m.k = (m.k | 0) + 1; if (m.k % 20 !== 1) return; // three times a second
  const us = g.ents.filter(e => e.side === 1 && e.kind === 'u' && e.hp > 0 && e.type !== 'rbpost'), left = m2Count(g);
  m.left = left;
  if (!left) { m.won = g.t; return; }
  if (!m.push && (left <= M2.push.left || g.t >= M2.push.at)) { // the pipe rings: everyone
    m.push = g.t; ev(g, { type: 'm2push' });
    m.out = []; for (const t of M2T) for (let i = 0; i < m.pool[t]; i++) m.out.push(t);
    for (let i = m.out.length - 1; i > 0; i--) { const j = Math.floor(simRnd() * (i + 1)); [m.out[i], m.out[j]] = [m.out[j], m.out[i]]; }
    m.outN = m.out.length; m.P = { u: M2.raid.home, v: 0, free: 0 }; m.R = [];
    for (const p of m.posts) if (!p.st) { const e = ctlEnt(g, p.id); p.st = 2; if (!e) continue; e.hp = 0; e.dead = true; for (let i = 0; i < 2; i++) us.push(spawnUnit(g, 1, 'rbrifle', p.u + 10, p.v + (i ? 10 : -10))); } // they climb down; the post stands empty
    for (const e of us) { e.m2f = undefined; e.m2r = 1; e.m2x = undefined; e.po = null; ctlHere(g, e); }
  }
  if (m.push) {
    const due = Math.ceil(m.outN * clamp((g.t - m.push) / M2.push.out, 0, 1));
    while (m.out.length && m.outN - m.out.length < due) { const t = m.out.pop(); m.pool[t]--; const e = m2Spawn(g, t, m.out.length); e.m2r = 1; us.push(e); }
    if (!m.out.length && g.t >= m.push + M2.push.out + 1) m2March(g, us, m.P, M2.push.pack, M2.push.loose);
    return;
  }
  // the fields
  for (const F of m.F) {
    if (F.fell) continue;
    const G = us.filter(e => e.m2f === F.n), full = F.full ? F.n0 : M2.farN;
    if (G.length <= Math.max(full > 3 ? 2 : 1, Math.round(full * M2.flee)) && G.length < full) { F.fell = g.t; for (const e of G) { e.m2f = undefined; e.m2x = 1; } continue; }
    for (const e of G) if (e.po && e.po.o === 'hold' && Math.hypot(e.u - e.m2s[0], e.v - e.m2s[1]) > 30 && g.t - e.lastHurt > 4 && !e.tgt) m2Go(e, e.m2s[0], e.m2s[1]); // back to its place
  }
  if (m.F.some(F => F.fell)) for (const F of m.F) if (!F.full && !F.fell) { F.full = 1; const [h, r, f] = M2.gar[F.k], all = [...Array(r).fill('rbrifle'), ...Array(f).fill('rbflame'), ...Array(h).fill('rbhand')]; all.slice(M2.farN).forEach((t, i) => m2Post(g, F, t, i + M2.farN, 0)); }
  for (const e of us) if (e.m2x) { // running home
    if (e.u >= M2.farm) { e.hp = 0; e.dead = true; m.pool[e.type]++; continue; }
    if (!e.po || e.po.o !== 'go') { e.po = { o: 'go', u: M2.farm + 20, v: clamp(e.v, -90, 90) }; e.holdU = undefined; e.holdV = undefined; }
  } else if (e.m2f === undefined && !e.m2r) { let best = null, bd = 260; for (const r of m.R) for (const x of us) if (x.m2r === r.id) { const k = Math.abs(x.u - e.u); if (k < bd) { bd = k; best = r; } } if (best) e.m2r = best.id; else e.m2x = 1; } // jumped off a Tractor: with the raid, else home
  // the raids
  if (g.t >= m.next) {
    const S = M2.raid.list[Math.min(m.raids, M2.raid.list.length - 1)], room = M2.max - m2Field(g);
    let list = []; M2T.forEach((t, i) => { for (let j = 0; j < S[i]; j++) list.push(t); });
    while (list.reduce((a, t) => a + m2People(t), 0) > room && list.length) list.shift();
    if (list.length < 5) m.next = g.t + 5;
    else {
      m.raids++; m.next += M2.raid.gap; if (m.next < g.t + 20) m.next = g.t + 20;
      const mine = m.F.filter(F => g.nodes[F.n].owner === 0), F = mine.length && simRnd() < 0.5 ? mine[Math.floor(simRnd() * mine.length)] : null;
      const R = { id: m.raids + 1, u: F ? F.u : M2.raid.home, v: F ? F.v : 0, free: 0, t: g.t, n: 0 }; m.R.push(R);
      list.forEach((t, i) => { const k = m2Take(m, t); if (!k) return; const e = m2Spawn(g, k, i * 3 + m.raids); e.m2r = R.id; R.n++; });
    }
  }
  for (const R of m.R) if (R.t < g.t) m2March(g, us.filter(e => e.m2r === R.id), R, M2.raid.pack, M2.raid.loose);
  m.R = m.R.filter(R => g.ents.some(e => e.m2r === R.id));
}
// What the player's capture of a field meets: a rebel there contests it; only a raid takes one back (never a Supply Cache)
const m2Weight = (n, e) => e.m2r && n.t7 !== 'cache' ? 1 : 0;
function m2Cap(g) { if (g.m2 && g.m2.won && !g.m2.cap) { g.m2.cap = g.t; return true; } return false; }
