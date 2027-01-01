/* ---------- Campaign mission 2, "Keeping Order" (v3.36): the Red Oath against the Mars rebels ----------
   An ordinary Classic game (m2Game, built like a Test Range field) with one state object, g.m2: plain data, so it saves with the game.
   Side 0 is the player (the Red Oath), side 1 the rebels: no base, no economy, no AI; m2Step is their script. Every hook in the shared
   files (canMake, tryBuild, tryUpgrade, abilityCheck, updateNodes, updateBaseHeal, damage1, rbRiders, update, serialize, deserialize) acts only when
   g.m2 exists: a normal match never has one and plays exactly as before.
   People: a Farmhand, Rifleman or Bottle Thrower is 1, a Gun Truck 2, a Tractor 3, a watch post the 2 on it. g.m2.pool holds those still
   waiting in the farm by type; m2Count = the pool + everyone on the field, never a running counter.
   The course: three fields (F), all garrisons in place from the start behind their sandbags; raids (R) from M2.raid.first on, each bigger, going for
   the base and for a field of his in turn; a fallen field brings the next one sooner and bigger. Then the push (push = its time): at M2.push.left
   people who can join it (m2Join), once he has held all three fields for M2.push.hold s, at M2.push.at, or when the barn is hit: everyone in the
   fields and the farm comes. v3.39: the home guard (m2h: its place m2s, M2.home) and the crews of the watch posts never do: they stay with the
   farm, the drill and the barn (rbbarn, m.barn), fight whoever comes near or shoots at them and walk back (m2Home).
   A raid and the push walk as a formation (m2Form): Tractors in front, trucks on the sides, people behind. They come out at the farm's edge row by
   row (q: who, when, where) and go at one pace, the slowest one's (u.m2v), with one far order each, until the fight starts (m2March, free).
   won = the time the last one had died and the barn was down; cap = the time the drill was capped. */
const M2 = {
  res: { c: 500 }, marines: 8, build: ['refinery', 'reactor', 'habitat', 'barracks', 'turret', 'factory'], train: ['rifle', 'heavy', 'tank'],
  v: 4, // the saved battle's version: an older one is not continued (m2Start)
  people: { rbhand: 1, rbrifle: 1, rbflame: 1, rbtruck: 2, rbtractor: 3, rbpost: 2, rbbarn: 2 },
  pool: { rbhand: 70, rbrifle: 60, rbflame: 18, rbtruck: 13, rbtractor: 10 }, spare: 4, // 204 people: spare, the Riflemen who walk in the push since the crews of the posts stay up (v3.39); no raid takes them
  // the home guard, not from the pool: 14 Riflemen, 12 Farmhands, 4 Bottle Throwers; half at the drill's foot, half before the barn's doors (at: [u, v] the first one's place, how many side by side); r: how far from their place they fight
  home: { n: { rbrifle: 14, rbflame: 4, rbhand: 12 }, at: [[1486, 0, 4], [1352, -94, 5]], du: 33, dv: 31, r: 260 },
  // v3.41: across the end of the road, its doors to the player. roof: the rifles of the two up there, from its middle [u, up]. body: what the player's
  // units walk round [middle u, middle v, half its length, half its depth]
  barn: [1630, 0], roof: [[-38, 88], [-18, 71]], body: [0, -14, 62, 50],
  max: 110, // at most about this many on the field before the push
  // a field: its garrison [Farmhands, Riflemen, Bottle Throwers], how many stand side by side, half the wall's length: 14, 20 and 25 people
  gar: { west: [6, 6, 2], centre: [8, 9, 3], east: [10, 11, 4] }, row: { west: 4, centre: 5, east: 5 }, wall: { west: 84, centre: 98, east: 104 },
  calm: 520, wake: 5, // v3.40: a garrison leaves whoever stands at u 520 or less alone (the base's pads and its rally point, with about 20 Marines gathered there), unless one of it was hurt in the last 5 s
  flee: 0.3, // a field falls when this share of its garrison is left (at least 2): they run for the farm
  bag: { at: 56, cut: 0.3, deep: 60 }, // the wall stands this far on the player's side of the field's middle; behind it: this much less from guns
  post: [[1196, -98], [1196, 98]], postR: 40,
  raid: { first: 90, gap: 80, soon: 45, home: 430, near: 230, // soon: a field fell: the next raid at most this much later, and one step bigger
    list: [[4, 2, 1, 0, 0], [5, 2, 0, 1, 0], [5, 3, 1, 1, 0], [5, 3, 1, 1, 1], [6, 3, 2, 1, 1], [7, 4, 1, 2, 1], [7, 4, 1, 2, 2], [8, 4, 2, 2, 2]] }, // 7 to 24 people; the last one repeats
  push: { left: 70, hold: 20, at: 600, deep: 320, join: 45 }, // deep: from the front to the last row at least
  farm: 1560, // where they run to, and the far end of it, where they come out
};
const M2T = ['rbhand', 'rbrifle', 'rbflame', 'rbtruck', 'rbtractor'];
// A watch post: an old scaffold with two rifles on top. A unit that never moves, so it is aimed at, hit and saved like any other
UDEF.rbpost = { name: 'Watch post', desc: 'A tower of scrap with two Riflemen on top. They see and shoot further from up there.', fac: 'mission2', tier: 1, cost: { c: 60, e: 0 }, pop: 0, hp: 300, dmg: 0, cd: 1, range: 0, speed: 0, hitsAir: false, armor: 'building', time: 0, h: 52, noTrain: true, noCap: true, rb: 'post' };
Object.assign(PLURAL, { rbpost: 'Watch posts' }); SIGHT.rbpost = 240; GROUP_OF.rbpost = 'inf'; BODY6H.rbpost = 'large'; MUZ.rbpost = [0, 40];

// The barn (v3.39): the one building he must destroy; built like a watch post, unarmed, two Riflemen on its roof (v3.41: a watch post's crew in all they do, rbRiders), who die with it. Ten mixed units need about 20 s
UDEF.rbbarn = { name: 'The barn', desc: 'The rebels\' command post. Two Riflemen on the roof. Destroy it, and every rebel, to win.', fac: 'mission2', tier: 1, cost: { c: 300, e: 0 }, pop: 0, hp: 2000, dmg: 0, cd: 1, range: 0, speed: 0, hitsAir: false, armor: 'building', time: 0, h: 50, noTrain: true, noCap: true, rb: 'barn' };
PLURAL.rbbarn = 'Barns'; SIGHT.rbbarn = SIGHT.rbpost; GROUP_OF.rbbarn = 'arm'; BODY6H.rbbarn = 'huge'; MUZ.rbbarn = [0, 30];

function m2Game(seed) {
  const g = newGame('normal', { map: 'classic', seed, factions: ['lastfist', 'lastfist'], countdown: 0 });
  g.noStorm = true; delete g.x7b;
  const A = g.sides[0], B = g.sides[1];
  m2NoBase(g); g.ents = g.ents.filter(e => e !== B.hq);
  directControl(g, 0); directControl(g, 1);
  A.res.c = M2.res.c;
  const b = mkBuilding(g, 0, 'barracks', 4); b.built = true; b.progress = 1; b.hp = b.maxHp;
  for (let i = 0; i < M2.marines; i++) { const at = [400 + (i % 4) * 26, i < 4 ? -14 : 14], e = spawnUnit(g, 0, 'rifle', at[0], at[1]); ctlStay(g, e, at[0], at[1]); }
  const m = g.m2 = { v: M2.v, pool: { ...M2.pool }, F: [], R: [], q: [], posts: [], next: M2.raid.first, raids: 0, up: 0, tf: 0, h3: 0, push: 0, won: 0, cap: 0, said: {}, tip: { n: 0, t: 0, b: 0 } };
  for (const n of g.nodes) {
    const k = id7(n), G = M2.gar[k]; if (!G) continue;
    const F = { n: n.id, k, u: n.u, v: n.v, bu: n.u - M2.bag.at, bh: M2.wall[k], n0: G[0] + G[1] + G[2], fell: 0 };
    m.F.push(F);
    [...Array(G[1]).fill('rbrifle'), ...Array(G[2]).fill('rbflame'), ...Array(G[0]).fill('rbhand')].forEach((t, i) => m2Post(g, F, t, i));
  }
  M2.post.forEach(([u, v], i) => { m.pool.rbrifle -= 2; const e = spawnUnit(g, 1, 'rbpost', u, v); e.u = u; e.v = v; e.face = -1; e.m2p = i; ctlHold(e, u, v); m.posts.push({ id: e.id, u, v, st: 0 }); });
  { const e = spawnUnit(g, 1, 'rbbarn', ...M2.barn); [e.u, e.v] = M2.barn; e.face = -1; ctlHold(e, e.u, e.v); m.barn = { id: e.id, u: e.u, v: e.v, st: 0 }; }
  { const H = M2.home, list = []; for (const t in H.n) for (let i = 0; i < H.n[t]; i++) list.push(t);
    list.forEach((t, i) => { const [u, v, n] = H.at[i % 2], j = i >> 1, R = Math.floor(j / n); m2Stay(g, spawnUnit(g, 1, t, u + (j % n) * H.du + (R % 2) * H.du / 2, v + R * H.dv)); }); }
  for (const f of g.fog) f.ghosts = {};
  updateVision(g);
  return g;
}
function m2NoBase(g) { const B = g.sides[1]; B.hq.u = RANGE.away; B.hq.v = 0; B.hq.shielded = false; B.aiT = 1e9; B.slots.fill(null); }
// After a load: the rebels' side has no HQ in the save (hq: the fresh game's)
function m2Load(g, o, hq) {
  g.m2 = o.m2;
  g.noStorm = true; delete g.x7b; g.sides[1].hq = hq; m2NoBase(g); }

const m2People = t => M2.people[t] || 0;
function m2Count(g) {
  let n = 0; const P0 = g.m2.pool;
  for (const t of M2T) n += P0[t] * m2People(t);
  for (const e of g.ents) if (e.side === 1 && e.kind === 'u' && e.hp > 0) n += m2People(e.type);
  for (const q of g.rbq || []) if (q.s === 1) n += RBR.n;
  return n;
}
const m2Field = g => { let n = 0; for (const e of g.ents) if (e.side === 1 && e.kind === 'u' && e.hp > 0 && e.type !== 'rbbarn') n += m2People(e.type); return n; };
// Those who can join the push: everyone but the home guard, the crews of the watch posts and the two on the barn
function m2Join(g) {
  let n = m2Count(g);
  for (const e of g.ents) if (e.side === 1 && e.kind === 'u' && e.hp > 0 && (e.m2h || e.type === 'rbpost' || e.type === 'rbbarn')) n -= m2People(e.type);
  for (const q of g.rbq || []) if (q.h) n -= RBR.n;
  return n;
}
// One person (or machine) out of the farm: of type t, or whoever is left on foot. null: nobody is left
function m2Take(m, t) {
  if (m.pool[t] > 0) { m.pool[t]--; return t; }
  if (t === 'rbtruck' || t === 'rbtractor') return null;
  for (const k of ['rbhand', 'rbrifle', 'rbflame']) if (m.pool[k] > 0) { m.pool[k]--; return k; }
  return null;
}
const m2Go = (e, u, v) => { if (e.po && e.po.o === 'attack' && Math.abs(e.po.au - u) < 14 && Math.abs(e.po.av - v) < 14) return; e.po = { o: 'attack', au: u, av: v, b8: 1 }; e.holdU = undefined; e.holdV = undefined; };
// A place in field F's garrison: ranks side by side behind the sandbags, each rank half a place over from the one before, so that each one can be
// seen: the rifles and bottles right behind the bags, the rest among the plants
function m2Spot(F, i) {
  const n = M2.row[F.k], r = Math.floor(i / n), k = i % n, last = Math.min(n, F.n0 - r * n), w = (F.bh * 2 - 12) / (n - 0.5);
  return [F.bu + 18 + r * 27 + (k % 2) * 12, F.v + (k - (last - 1) / 2) * w + (r % 2 ? 0.25 : -0.25) * w * (last === n || (n - last) % 2 === 0 ? 1 : -1)];
}
function m2Post(g, F, t, i) {
  const k = m2Take(g.m2, t); if (!k) return;
  const [u, v] = m2Spot(F, i), e = spawnUnit(g, 1, k, u, v);
  e.m2f = F.n; e.m2s = [u, v]; e.face = -1; ctlStay(g, e, u, v);
}
// The home guard: e's place is where it stands now (rbLand too: the two off a fallen watch post)
function m2Stay(g, e) { e.m2h = 1; e.m2s = [e.u, e.v]; e.face = -1; ctlStay(g, e, e.u, e.v); }
function m2Home(g, e) {
  const [hu, hv] = e.m2s, R = M2.home.r, far = Math.hypot(e.u - hu, e.v - hv), d = UDEF[e.type]; let T = null, bd = 1e9;
  for (const f of g.ents) { if (f.side !== 0 || f.hp <= 0 || f.shielded || f.gone || !rangeHurts(d, f) || Math.hypot(f.u - hu, f.v - hv) > R) continue; const k = Math.hypot(f.u - e.u, f.v - e.v); if (k < bd) { bd = k; T = f; } }
  if (!T && g.t - e.lastHurt < 1.5 && !(e.m2o > g.t)) { // shot from further off: at the shooter, as far as it may go; no one in reach there: back home, out of the fire
    if (far > R - 24) { if (!e.tgt) e.m2o = g.t + 6; } else T = m2Prey(g, e);
  }
  if (T) { const k = Math.min(1, R / (Math.hypot(T.u - hu, T.v - hv) || 1)); m2Go(e, hu + (T.u - hu) * k, clamp(hv + (T.v - hv) * k, -LANE_V, LANE_V)); }
  else if (far > 16 && (!e.tgt || e.m2o > g.t)) m2Go(e, hu, hv);
}
// A formation: [type, how far behind the front, its depth across the lane]. deep: at least this far from the front to the last row
function m2Form(list, deep = 0) {
  const T = list.filter(t => t === 'rbtractor'), K = list.filter(t => t === 'rbtruck'), H = list.filter(t => t !== 'rbtractor' && t !== 'rbtruck'), out = [], W = LANE_V - 17;
  T.forEach((t, i) => { const l = i >> 2, n = Math.min(4, T.length - l * 4); out.push([t, l * 66, n > 1 ? ((i % 4) / (n - 1) * 2 - 1) * Math.min(W - 10, (n - 1) * 46) + (l % 2 ? 14 : -7) : 0]); });
  const fr = Math.ceil(T.length / 4) * 66, ts = Math.max(66, K.length ? (deep - fr) / Math.ceil(K.length / 2) * 0.9 : 0), side = Math.ceil(K.length / 2) * ts; K.forEach((t, i) => out.push([t, fr + (i >> 1) * ts + (i % 2) * 20, i % 2 ? W : -W])); // both sides of the people
  const rows = []; for (let i = 0, b = fr; i < H.length; b += 30) { const n = b < fr + side ? 5 : 7; rows.push(H.slice(i, i + n)); i += n; }
  const pitch = Math.max(30, rows.length > 1 ? (deep - fr) / (rows.length - 1) : 30);
  rows.forEach((R, r) => { const w = fr + r * pitch < fr + side ? W - 34 : W, st = R.length > 1 ? Math.min(2 * w / (R.length - 1), 34) : 0; R.forEach((t, k) => out.push([t, fr + r * pitch + (k % 2) * 14, (k - (R.length - 1) / 2) * st + (r % 2 ? 5 : -5)])); });
  return out;
}
// A raid or the push (id) sets off: who comes out when and where; they stay in the pool, and in the count, until they do
function m2Wave(g, id, list, deep) {
  const m = g.m2, R = m.R.find(r => r.id === id); if (!list.length) return;
  R.sp = Math.min(...list.map(t => UDEF[t].speed));
  for (const [t, b, v] of m2Form(list, deep)) m.q.push([g.t + b / R.sp, t, clamp(v, -LANE_V, LANE_V), id, b]);
  m.q.sort((a, b) => a[0] - b[0]);
}

// The mission's rules for the player's side
// v3.41: one upgrade, a normal match's: a Barracks to T2 by the Specialists path, which unlocks its Heavies. Every other one is shown, and refused (tryUpgrade)
const M2LOCK = { ok: false, msg: 'Locked in this mission' }, m2Up = (b, path) => b.type === 'barracks' && b.tier === 1 && path === 'A';
const m2Make = (b, type) => M2.train.includes(type) && b.kind === 'b' && b.type === UDEF[type].from && b.built && b.hp > 0 && (type !== 'heavy' || (b.tier >= 2 && b.path === 'A'));
const M2NO = { ok: false, msg: 'Not in this battle' };
// Behind the sandbags of any field, hit by a gun
function m2Cover(g, e, weapon) {
  if (e.side !== 1 || e.kind !== 'u' || e.type === 'rbpost' || e.type === 'rbbarn' || noCover(weapon)) return false;
  for (const F of g.m2.F) { const a = e.u - F.bu; if (a > -6 && a <= M2.bag.deep && Math.abs(e.v - F.v) <= F.bh + 8) return true; }
  return false;
}
// v3.40: a garrison's fight. m2Hurt: one of it is hit (damage1). m2Spare: nobody of it was for M2.wake s: it has no eyes for what stands on the
// base's ground (acquire), and forgets whom it was after there (m2Calmed)
const m2Of = (g, e) => e.m2f === undefined ? null : g.m2.F.find(F => F.n === e.m2f);
function m2Hurt(g, e) { const F = m2Of(g, e); if (F) F.hurt = g.t; }
const m2Spare = (g, e) => { const F = m2Of(g, e); return !!F && !(g.t - F.hurt < M2.wake); };
function m2Calmed(g, e) { const off = id => { const T = ctlEnt(g, id); return !T || T.u <= M2.calm; }; if (e.g8 && off(e.g8)) e.g8 = 0; if (e.r6 && off(e.r6.id)) e.r6 = undefined; }
// The player's nearest thing this unit can hurt, or null
function m2Prey(g, e) {
  const d = UDEF[e.type]; let T = null, bd = 1e9;
  for (const f of g.ents) { if (f.side !== 0 || f.hp <= 0 || f.shielded || f.gone || !rangeHurts(d, f)) continue; const k = Math.hypot(f.u - e.u, (f.v - e.v) * 0.6); if (k < bd) { bd = k; T = f; } }
  return T;
}
// A pack on its way: one far order each, at one pace, everyone keeping their place. Its front near his buildings or three of his units (or at its
// goal): the fight starts, the pace is off and everyone goes for the nearest thing there is, still spread over the lane until close
function m2March(g, us, R) {
  if (!us.length) return;
  if (!R.free) {
    let lead = 1e9, near = 0, back = 1e9; for (const e of us) { back = Math.min(back, e.m2b || 0); lead = Math.min(lead, e.u); if (e.tgt) near = 3; } // one of them shoots: that is the fight
    for (const f of g.ents) if (f.side === 0 && f.hp > 0 && f.type !== 'drone' && lead - f.u < M2.raid.near && f.u - lead < 120) near += f.kind === 'b' ? 3 : 1;
    if (near >= 3 || lead - R.u - back < 60) R.free = 1;
    else { for (const e of us) if (!e.m2w) { e.m2w = 1; e.m2v = Math.min(1, R.sp / UDEF[e.type].speed); m2Go(e, R.u + (e.m2b || 0), clamp(e.v, -LANE_V, LANE_V)); } return; }
  }
  for (const e of us) { e.m2v = undefined; e.m2w = 1; const T = m2Prey(g, e); if (T) m2Go(e, T.u, Math.abs(T.u - e.u) > 170 ? clamp(e.v, -LANE_V, LANE_V) : T.v); }
}
const m2Barn = g => { const e = g.m2.barn.st ? null : ctlEnt(g, g.m2.barn.id); return e ? e.hp : 0; };
const m2Left = g => { const n = m2Count(g); return !g.m2.barn.st && n <= M2.people.rbbarn ? 'Barn' : n; }; // the counter: what is left to do; the barn and its two: 'Barn'
// What he is to do now, the line under the top bar; 3: the barn is marked (m2Over). The push is over once no more than two who came with it are left
const M2GOAL = ['', 'Take the three fields', 'Hold your base', 'Destroy the barn', 'Finish the last rebels'];
const m2Goal = g => { const m = g.m2; return m.won ? 0 : !m.push ? 1 : m2Join(g) > 2 ? 2 : m.barn.st ? 4 : 3; };
// The barn stands in the way of the player's units: who walks into it goes round it, the shorter way, and a spot inside it is moved to its edge (the
// rebels come out of it). Reckoned with the barn as a circle of 1 round (0, 0)
function m2Solid(g) {
  const B = g.m2.barn, [du, dv, a, b] = M2.body, cu = B.u + du, cv = B.v + dv, dt = TICK;
  for (const e of g.ents) {
    if (e.side !== 0 || e.kind !== 'u' || e.hp <= 0 || UDEF[e.type].air || Math.abs(e.u - cu) > a * 1.2) continue;
    const on = e.m2n && g.t - e.m2n[3] < dt * 1.5; if (on) { e.u = e.m2n[4]; e.v = e.m2n[5]; } // on its way round: from where it stood, not from where it pushed against the wall
    let x = (e.u - cu) / a, y = (e.v - cv) / b; const k = Math.hypot(x, y); if (k >= 1.2) continue;
    const p = e.po, go = p && p.o === 'go', at = p && p.o === 'attack' && p.au != null, f = p && p.o === 'target' && e.moving ? ctlEnt(g, p.id) : null;
    let T = go ? [p.u, p.v] : at ? [p.au, p.av] : f && f.hp > 0 && f.id !== B.id ? [f.u, f.v] : null;
    if (T && (go || at)) { const X = (T[0] - cu) / a, Y = (T[1] - cv) / b, q = Math.hypot(X, Y); if (q < 1.05) { T = q < 0.05 ? [cu - a * 1.06, cv] : [cu + X / q * a * 1.06, cv + Y / q * b * 1.06]; if (go) [p.u, p.v] = T; else [p.au, p.av] = T; } }
    if (k < 1) { if (k < 0.01) { x = -1; y = 0; } else { x /= k; y /= k; } }
    if (T && e.moving) {
      const X = (T[0] - cu) / a, Y = (T[1] - cv) / b, dx = X - x, dy = Y - y, L2 = dx * dx + dy * dy, t = L2 ? clamp(-(x * dx + y * dy) / L2, 0, 1) : 0;
      if (Math.hypot(x + dx * t, y + dy * t) < 0.97) { // the barn is in between: along its wall
        const w = x * Y - y * X, d = Math.abs(w) < 0.05 && x * X + y * Y < 0 ? (e.id % 2 ? 1 : -1) : Math.sign(w) || 1, r = UDEF[e.type].speed * dt / Math.hypot(y * a, x * b * 2), R = Math.hypot(x, y);
        // no way past the friends who stand there: 2 s on one spot, and this is its place
        if (!e.m2n || Math.hypot(e.u - e.m2n[1], e.v - e.m2n[2]) > 14 || g.t - e.m2n[3] > 1) e.m2n = [g.t, e.u, e.v, g.t, e.u, e.v]; else if (g.t - e.m2n[0] > 2 && (go || at)) { if (go) { p.u = e.u; p.v = e.v; } else { p.au = e.u; p.av = e.v; } e.m2n = undefined; continue; }
        e.m2n[3] = g.t;
        const nx = x - d * y * r, ny = y + d * x * r, n = Math.hypot(nx, ny); x = nx / n * R; y = ny / n * R; e.m2n[4] = cu + x * a; e.m2n[5] = cv + y * b;
      }
    }
    e.u = cu + x * a; e.v = cv + y * b;
  }
}
function m2Step(g) {
  const m = g.m2; if (m.won) return;
  for (const p of m.posts) { if (p.st) continue; const e = ctlEnt(g, p.id); if (!e || e.hp <= 0) { p.st = 1; continue; } e.u = p.u; e.v = p.v; e.moving = false; }
  const B = m.barn, Be = B.st ? null : ctlEnt(g, B.id); if (!B.st) { if (!Be || Be.hp <= 0) { B.st = 1; B.t = g.t; } else { Be.u = B.u; Be.v = B.v; Be.moving = false; m2Solid(g); } }
  m.k = (m.k | 0) + 1; if (m.k % 20 !== 1) return; // three times a second
  const reb = g.ents.filter(e => e.side === 1 && e.kind === 'u' && e.hp > 0), us = reb.filter(e => e.type !== 'rbpost' && e.type !== 'rbbarn' && !e.m2h), left = m2Count(g);
  m.left = left;
  for (const e of reb) if (e.m2h) m2Home(g, e);
  if (!left && B.st) { m.won = g.t; return; }
  if (m.F.every(F => g.nodes[F.n].owner === 0)) { if (!m.h3) m.h3 = g.t; } else m.h3 = 0;
  if (!m.push && (m2Join(g) <= M2.push.left || B.st || Be.hp < Be.maxHp || g.t >= M2.push.at || (m.h3 && g.t - m.h3 >= M2.push.hold))) { // the pipe rings: everyone
    m.push = g.t; ev(g, { type: 'm2push' }); m.q = [];
    for (const R of m.R) { R.u = M2.raid.home; R.v = 0; for (const e of us) if (e.m2r === R.id) e.m2w = undefined; } // a raid still out goes on, to the base
    for (const e of us) if (!e.m2r) { if (e.m2x) { e.po = null; ctlHere(g, e); } e.m2f = undefined; e.m2x = undefined; } // those on the field wait for the wave and walk with it
    const list = []; for (const t of M2T) for (let i = 0; i < m.pool[t]; i++) list.push(t);
    for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(simRnd() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
    m.R.push({ id: 1, u: M2.raid.home, v: 0, free: 0, t: g.t, sp: 30 }); m2Wave(g, 1, list, M2.push.deep);
  }
  while (m.q.length && m.q[0][0] <= g.t) { // out of the farm
    const [, t, v, id, b] = m.q.shift(), k = m2Take(m, t); if (!k) continue;
    const e = spawnUnit(g, 1, k, L - 6, v); e.face = -1; e.m2r = id; e.m2b = b; us.push(e);
  }
  if (m.push) {
    const W = us.filter(e => e.m2r === 1), all = !m.q.length && !W.length || g.t - m.push > M2.push.join; let front = 1e9; for (const e of W) front = Math.min(front, e.u);
    for (const e of us) if (!e.m2r && (all || front <= e.u + 30)) e.m2r = 1;
  } else {
    // the fields
    for (const F of m.F) {
      if (F.fell) continue;
      const G = us.filter(e => e.m2f === F.n);
      if (G.length <= Math.max(F.n0 > 3 ? 2 : 1, Math.round(F.n0 * M2.flee)) && G.length < F.n0) { F.fell = g.t; for (const e of G) { e.m2f = undefined; e.m2x = 1; } m.up++; m.next = Math.min(m.next, g.t + M2.raid.soon); continue; }
      for (const e of G) if (m2Spare(g, e)) m2Calmed(g, e);
      for (const e of G) if (e.po && e.po.o === 'hold' && Math.hypot(e.u - e.m2s[0], e.v - e.m2s[1]) > 30 && g.t - e.lastHurt > 4 && !e.tgt) m2Go(e, e.m2s[0], e.m2s[1]); // back to its place
    }
    for (const e of us) if (e.m2x) { // running home
      if (e.u >= M2.farm) { e.hp = 0; e.dead = true; m.pool[e.type]++; continue; }
      if (!e.po || e.po.o !== 'go') { e.po = { o: 'go', u: M2.farm + 20, v: clamp(e.v, -90, 90) }; e.holdU = undefined; e.holdV = undefined; }
    } else if (e.m2f === undefined && !e.m2r) { let best = null, bd = 260; for (const r of m.R) for (const x of us) if (x.m2r === r.id) { const k = Math.abs(x.u - e.u); if (k < bd) { bd = k; best = r; } } if (best) e.m2r = best.id; else e.m2x = 1; } // jumped off a Tractor: with the raid, else home
    // the raids
    if (g.t >= m.next) {
      const S = M2.raid.list[Math.min(m.raids + m.up, M2.raid.list.length - 1)], room = M2.max - m2Field(g) + reb.filter(e => e.m2h).length, have = { ...m.pool }; have.rbrifle -= M2.spare;
      let list = []; M2T.forEach((t, i) => { for (let j = 0; j < S[i]; j++) if (have[t]-- > 0) list.push(t); else if (have.rbhand-- > 0) list.push('rbhand'); });
      while (list.reduce((a, t) => a + m2People(t), 0) > room && list.length) list.shift();
      if (list.length < 5) m.next = g.t + 5;
      else {
        m.raids++; m.next = g.t + M2.raid.gap;
        const mine = m.F.filter(F => g.nodes[F.n].owner === 0), F = mine.length && !m.tf ? mine[Math.floor(simRnd() * mine.length)] : null; m.tf = F ? 1 : 0; // a field of his, then the base, in turn
        m.R.push({ id: m.raids + 1, u: F ? F.u : M2.raid.home, v: F ? F.v : 0, free: 0, t: g.t }); m2Wave(g, m.raids + 1, list);
      }
    }
  }
  for (const R of m.R) m2March(g, us.filter(e => e.m2r === R.id), R);
  m.R = m.R.filter(R => R.id === 1 || m.q.some(q => q[3] === R.id) || g.ents.some(e => e.m2r === R.id));
}
// What the player's capture of a field meets: a rebel there contests it; only a raid takes one back (never a Supply Cache)
const m2Weight = (n, e) => e.m2r && n.t7 !== 'cache' ? 1 : 0;
function m2Cap(g) { if (g.m2 && g.m2.won && !g.m2.cap) { g.m2.cap = g.t; return true; } return false; }
