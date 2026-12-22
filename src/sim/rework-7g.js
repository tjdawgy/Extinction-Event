/* ---------- Batch 7g (v3.17, docs/MAPS.md "7g"): the crowd fix, wider columns, Frontier, base expansions, the Frontier flood ----------
   v3.19 (batch 8a): permanent. The switch, its old code paths and its Test Range toggle are gone; "Off" below is history.
   One switch, REWORK.b7g (rwB7g), stored per game in g.rw, on by default, with a Test Range switch ("Batch 7g frontier"). Off: v3.16
   exactly (FP_V316): Frontier is never listed and can't be played (newGame refuses it), and nothing below runs.
   On:
   1. Crowds at openings (open maps, with b7f2's traffic rule; q7f2 asks crowd7g/lane7g, NAV.g7):
      - A unit that has waited B7G.crowd.join s in a column behind a friend who is fighting joins the fight if it can reach a target
        (a free spot in its reach of a visible enemy, straight from where it stands: u.j7), otherwise it spreads out beside the
        opening (a free spot outside the narrow ground, beside or behind it: u.sx7) and stands there B7G.crowd.hold s.
      - Columns: where the corridor fits two or three bodies abreast (ramps), each unit keeps its own file across it (u.id), and only a
        friend in its own file ahead makes it wait (lane7g).
      - The positional AI (ai7f2): a big army (B7G.stage.n units or more) sent to a spot in or behind a narrow opening gathers just
        outside the opening first (stage7g: B7G.stage.share of it within B7G.stage.r, or B7G.stage.max s), then goes in.
   2. Frontier (src/sim/maps-frontier.js) and base expansions (below, Part 2).
   3. The Frontier flood (EV7B.T.frontier, kind 'fl7g': the 7b framework's banners, ripple line, dormant nodes, Stage 3 HQ bonus, the
      Draw at 30:00; src/sim/rework-7b.js asks hz7g). */
const B7G = {
  crowd: { join: 4, fight: 1.2, reach: 160, hold: 6, tries: [40, 70, 100], free: 15, back: 0.35 }, // waited 4 s behind a friend that fired in the last 1.2 s: join (an enemy within reach + 160) or spread (spots 40/70/100 out, no friend within 15, no further into the opening than 0.35) for 6 s
  file: { max: 3, gap: 6, lat: 0.85, near: 60, on: 120, keep: 0.25 }, // files across a corridor: up to 3; bodies + 6 apart; a friend blocks only within 0.85 of both bodies across; none within 60 of the goal; friends coming the other way within 120 ahead: one column 0.25 of the width to its own side
  stage: { n: 12, w: 140, tail: 420, before: 70, share: 0.7, r: 160, max: 20 }, // the AI's gathering spot: 12+ units; an opening is ground at most 140 wide within the path's last 420; the spot 70 before it; go on with 70% within 160, or after 20 s
};
NAV.st7g = { join: 0, spread: 0, file: 0, stage: 0 }; // counters (read only by the reports and tests)
NAV.g7 = null; // the game while the crowd rules run (fog-update sets it each tick: open map, b7f2 and b7g on)

/* ---- files across a wide corridor ----
   The corridor's width at the unit (ck7f2) in its body's terms across its heading: k files fit (at most B7G.file.max). Its file is its
   id mod k; the waypoint moves sideways to that file's line (a point it can walk to straight, in the open). Returns [wu, wv, k]. */
function lane7g(u, wu, wv, tu, tv, mx, mv) {
  const w = Math.min(ck7f2(u.u, u.v), ck7f2(u.u + mx * 24, u.v + mv * 24)), F = B7G.file;
  if (w >= 65535 || w > B7F2.q.w || Math.hypot(tu - u.u, tv - u.v) < F.near) return [wu, wv, 1];
  const pu = -mv, pv = mx, sc = Math.hypot(pu, pv * DY) || 1, r0 = bodyR7(u); // the corridor across the heading, in body terms
  const on = oncoming7g(u, mx, mv);
  const k = on ? 1 : Math.max(1, Math.min(F.max, Math.floor(w * sc / (2 * r0 + F.gap))));
  if (k < 2 && !on) return [wu, wv, 1];
  const off = on ? w * F.keep : ((u.id % k) - (k - 1) / 2) * (w / k) * 0.8; // friends coming the other way: one column on its own side (each way keeps to its right)
  for (const f of [1, 0.5]) {
    const x = clamp(wu + pu * off * f, 0, L), y = wv + pv * off * f;
    if (!navShut(x, y) && navClear(u.u, u.v, x, y)) { NAV.st7g.file++; return [x, y, on ? 2 : k]; } // (on: its own side's line, as a file)
  }
  return [wu, wv, on ? 1 : k];
}
// A friend coming the other way within B7G.file.on ahead (moving, heading against u's): both keep to their own side
function oncoming7g(u, mx, mv) {
  const C = BODY6.cell, R = B7G.file.on, n = Math.ceil(R / C), gx = Math.floor(u.u / C), gy = Math.floor(u.v * DY / C);
  for (let dx = -n; dx <= n; dx++) for (let dy = -n; dy <= n; dy++) {
    const cell = B6GRID.get((gx + dx) * 400003 + gy + dy); if (!cell) continue;
    for (const it of cell) {
      const e = it.e; if (e === u || it.air || e.side !== u.side || e.hp <= 0 || !e.moving || !e.m7) continue;
      if (e.m7[0] * mx + e.m7[1] * mv > -0.3) continue;
      const gu = e.u - u.u, gv = (e.v - u.v) * DY, a = gu * mx + gv * mv * DY;
      if (a > 0 && a < R && Math.abs(-gu * mv * DY + gv * mx) < R * 0.6) return e;
    }
  }
  return null;
}
// Is the friend ahead in u's own file (close across its heading, in body terms)?
function inFile7g(u, e, mx, mv) {
  const bu = e.u - u.u, bv = (e.v - u.v) * DY, hu = mx, hv = mv * DY, hl = Math.hypot(hu, hv) || 1;
  return Math.abs(-bu * hv + bv * hu) / hl < (bodyR7(u) + bodyR7(e)) * B7G.file.lat;
}
/* ---- the crowd fix: waiting behind a friend who is fighting ----
   q7f2 calls this when u would wait behind friend e. Returns a point to step to (join or spread), 'stop' (standing aside) or null
   (wait as before). u.f7 = when it began waiting behind fighting friends; u.j7 = [u, v, until] its way into the fight; u.sx7 = [u, v,
   tu, tv, until] its spot beside the opening for the goal (tu, tv). */
const fighting7g = (e, now) => // fired in the last B7G.crowd.fight s
  e.lastAct !== undefined && now - e.lastAct < B7G.crowd.fight;
function crowd7g(u, e, tu, tv, mx, mv) {
  const g = NAV.g7, now = NAV.now, C = B7G.crowd;
  u.wf7 = fighting7g(e, now) || (e.wf7 && e.w7 !== undefined && now - e.w7 < 0.05) ? 1 : 0; // behind a fight: the friend ahead fights, or waits behind one
  if (!g || !u.wf7) { u.f7 = undefined; return null; }
  if (u.f7 === undefined) u.f7 = now;
  if (now - u.f7 < C.join) return null;
  u.f7 = undefined;
  const d = UDEF[u.type], R = (d.weapon ? d.range : 0) || 20;
  // join: a free spot in reach of a visible enemy within reach + C.reach, straight from here, nearest first
  if (d.weapon && d.hitsGround !== false) {
    let best = null, bd = 1e9;
    for (const f of (g.x7h ? g.ents.concat(g.guards) : g.ents)) { // v3.18 (b7h): and the Ferals (a fight with a pack is a fight)
      if (f.side === u.side || (f.side > 1 && f.f7h === undefined) || f.hp <= 0 || f.gone || (f.kind === 'u' && UDEF[f.type].air) || !visibleTo(g, u.side, f)) continue;
      const df = Math.hypot(f.u - u.u, f.v - u.v); if (df > R + C.reach + (f.half || 0)) continue;
      const rr = Math.max(14, (R + (f.half || 0)) * 0.85);
      for (let k = 0; k < 12; k++) {
        const a = (NAV.h7 ? Math.atan2(u.v - f.v, u.u - f.u) : 0) + k * Math.PI / 6, x = clamp(f.u + Math.cos(a) * rr, 0, L), y = f.v + Math.sin(a) * rr, dd = Math.hypot(x - u.u, y - u.v);
        if (dd >= bd || navShut(x, y) || !navClear(u.u, u.v, x, y) || friend7g(g, u, x, y)) continue;
        bd = dd; best = [x, y];
      }
    }
    if (best) { u.j7 = [best[0], best[1], now + 5]; NAV.st7g.join++; return best; }
  }
  // spread: a free spot outside the narrow ground, beside or behind (never further into the opening)
  let best = null, bd = 1e9;
  for (const r of C.tries) for (let k = 0; k < 16; k++) {
    const a = (NAV.h7 ? Math.atan2(mv, mx) : 0) + k * Math.PI / 8, cu = Math.cos(a), cv = Math.sin(a), x = clamp(u.u + cu * r, 0, L), y = u.v + cv * r;
    if (cu * mx + cv * mv > C.back || navShut(x, y) || ck7f2(x, y) <= B7F2.q.w || !navClear(u.u, u.v, x, y) || friend7g(g, u, x, y)) continue;
    if (r < bd) { bd = r; best = [x, y]; }
  }
  if (best) { u.sx7 = [best[0], best[1], tu, tv, now + C.hold]; NAV.st7g.spread++; return best; }
  return null;
}
function friend7g(g, u, x, y) { // a friend (or a friend's spread spot) within B7G.crowd.free of (x, y)
  const F = B7G.crowd.free;
  for (const e of g.ents) if (e !== u && e.kind === 'u' && e.side === u.side && e.hp > 0 && (Math.hypot(e.u - x, (e.v - y) * DY) < F || (e.sx7 && Math.hypot(e.sx7[0] - x, (e.sx7[1] - y) * DY) < F))) return true;
  return false;
}
// Before q7f2's rules: a unit joining a fight or standing aside keeps doing so. Returns a point, 'stop' or null
function keep7g(u, tu, tv) {
  const now = NAV.now;
  if (u.j7) { if (now < u.j7[2] && Math.hypot(u.j7[0] - u.u, u.j7[1] - u.v) > 6) return [u.j7[0], u.j7[1]]; u.j7 = undefined; }
  if (u.sx7) {
    const S = u.sx7;
    if (now >= S[4] || Math.abs(S[2] - tu) + Math.abs(S[3] - tv) > 40) { u.sx7 = undefined; return null; }
    return Math.hypot(S[0] - u.u, S[1] - u.v) > 5 ? [S[0], S[1]] : 'stop';
  }
  return null;
}

/* ---- the AI's gathering spot outside a narrow opening (ai7f2, a big army) ----
   The path from the army's middle to the goal: if ground at most B7G.stage.w wide lies within its last B7G.stage.tail (or the goal is in
   it), the army first gathers B7G.stage.before short of where that narrow stretch begins. side.p7.g7 = { k, st, t0, go }. */
function stage7g(g, s, sp, goal, c0, army) {
  const S = B7G.stage;
  if (!NAV.on || army.length < S.n || !goal || goal === 'end') return goal;
  const k = Math.round(goal[0] / 30) + ',' + Math.round(goal[1] / 30);
  let G7 = sp.g7;
  if (!G7 || G7.k !== k) {
    G7 = sp.g7 = { k, st: null, t0: g.t, go: 1 };
    const p = navPath(c0[0], c0[1], goal[0], goal[1]);
    if (p && p.length) {
      const pts = [[c0[0], c0[1]]]; let a = pts[0]; // the path every 10 px, with its distance from the start
      const dist = [0];
      for (const q of p) { const dd = Math.hypot(q[0] - a[0], q[1] - a[1]), n = Math.max(1, Math.ceil(dd / 10)); for (let i = 1; i <= n; i++) { pts.push([a[0] + (q[0] - a[0]) * i / n, a[1] + (q[1] - a[1]) * i / n]); dist.push(dist[dist.length - 1] + dd / n); } a = q; }
      const tot = dist[dist.length - 1]; let ent = -1;
      for (let i = pts.length - 1; i >= 0 && tot - dist[i] <= S.tail; i--) if (ck7f2(pts[i][0], pts[i][1]) <= S.w) ent = i; // the narrow stretch nearest the start within the tail
      if (ent > 0) { let j = ent; while (j > 0 && dist[ent] - dist[j] < S.before) j--; if (j > 0 || dist[ent] >= S.before * 0.5) { G7.st = pts[j]; G7.go = 0; NAV.st7g.stage++; } }
    }
  }
  if (G7.go) return goal;
  const v = armyValue(army), at = armyValue(army.filter(u => Math.hypot(u.u - G7.st[0], u.v - G7.st[1]) <= S.r));
  if ((v > 0 && at >= v * S.share) || g.t - G7.t0 > S.max) { G7.go = 1; return goal; }
  return G7.st;
}

/* ---- Part 2: base expansions (Frontier: MAP.sites) ----
   Each site i holds the structure on build slot EXP7 + 5i and four pads on EXP7 + 5i + 1..4 (B7G.ex.pads around it). The structure is
   the faction's 'exp7' building (Last Fist Outpost, Bloomhost Hive Bud, Axiarch Power Anchor: BDEF*.exp7, noPad: never on a regular pad).
   - Claiming (tryExpand): an empty site (no structure standing, no enemy building on its pads), a ground unit of the side within
     B7G.ex.r of it, no enemy unit there, dry ground; the cost B7G.ex.cost; it builds over the definition's time like any building and
     can be attacked while building. The owner rebuilds a lost structure the same way while any of its buildings on the pads stand;
     until they are all gone nobody else can claim the site.
   - The pads (tryBuild with the pad's slot): any building but a signature building, while the side's structure there is finished.
     Units made there come out at the expansion (Axiarch warp-ins beside it; no drop pods) and a player's hold beside it.
   - The structure gone or unfinished: its pads' buildings shut down (b.off7: no production, upgrades, building, guns, income, supply,
     creep or power) and stand; finished again, they switch back on (update7g).
   - Twists: the Outpost is a Relay for Last Fist drop pods and the Hive Bud a tunnel exit (relay7 with i = EXR7 + site: exRelay7g); the
     Hive Bud spreads creep as far as a Hive (updateCreep); the Power Anchor is a power-field source and Axiarch units and buildings
     within B7G.ex.anchorR recharge shields B7G.ex.anchor× as fast (updateShields).
   g.ex7: per site { o: the side whose structure or buildings stand there (null: free), b: the structure's id, on: finished }; g.ex7s:
   counters for the reports (first finished, built, lost, rebuilt, by kind). */
const EXP7 = 200, EXR7 = 1000; // build slots EXP7 + 5 × site + k (k 0: the structure, 1-4: the pads); Relay index EXR7 + site
Object.assign(B7G, {
  ex: { cost: { c: 200, e: 50 }, r: 110, pads: [[-82, -62], [82, -62], [-82, 62], [82, 62]], out: 120, anchorR: 300, anchor: 1.5, creepR: 1.0 },
});
// The three structures (one role, exp7, per faction; drawn by the art's exp7 entries)
BDEF.exp7 = { name: 'Outpost', cost: B7G.ex.cost, hp: 1000, half: 30, h: 50, time: 30, noPad: true, exp7: true, up: [null, null, null, null] };
BDEF_BH.exp7 = { name: 'Hive Bud', cost: B7G.ex.cost, hp: 1050, half: 30, h: 24, time: 30, noPad: true, exp7: true, up: [null, null, null, null] };
BDEF_AX.exp7 = { name: 'Power Anchor', cost: B7G.ex.cost, hp: 800, shp: 300, half: 30, h: 58, time: 30, noPad: true, exp7: true, up: [null, null, null, null] };
// Live texts (v2.45's rule: no number written into a description): the pad count and the Anchor's recharge read from B7G.ex
for (const [D, verb, more] of [[BDEF.exp7, 'build', () => 'It also works as a Relay for your drop pods.'], [BDEF_BH.exp7, 'grow', () => 'It spreads creep around the site and works as a tunnel exit.'], [BDEF_AX.exp7, 'form', () => `It holds a power field, and your units and buildings near it recharge shields ${Math.round((B7G.ex.anchor - 1) * 100)}% faster.`]]) {
  Object.defineProperty(D, 'desc', { get: () => `An expansion structure: claim an expansion site with a ground unit there and ${verb} it for ${B7G.ex.pads.length} more building pads. ${more()}`, enumerable: true, configurable: true });
  const t = () => `${B7G.ex.pads.length} expansion pads`; D.tiers = [null]; for (let k = 1; k <= 3; k++) Object.defineProperty(D.tiers, k, { get: t, enumerable: true });
}
const ex7On = g => !!(g && g.ex7);
const exSite7 = k => Math.floor((k - EXP7) / 5), exK7 = k => (k - EXP7) % 5;
const exPos7 = k => { const S = MAP.sites[exSite7(k)], j = exK7(k); return j ? { u: S.at[0] + B7G.ex.pads[j - 1][0], v: S.at[1] + B7G.ex.pads[j - 1][1] } : { u: S.at[0], v: S.at[1] }; };
const exAt7 = (g, k) => g.ents.find(e => e.kind === 'b' && e.hp > 0 && e.slot === k) || null; // what stands on that slot
const exB7g = (g, i) => exAt7(g, EXP7 + 5 * i); // site i's structure
const exPadsOf7 = (g, i) => { const a = []; for (const e of g.ents) if (e.kind === 'b' && e.hp > 0 && e.slot > EXP7 + 5 * i && e.slot <= EXP7 + 5 * i + 4) a.push(e); return a; };
function setup7g(g) {
  if (!MAP.sites) return;
  g.ex7 = MAP.sites.map(() => ({ o: null, b: 0, on: 0 }));
  g.ex7s = { first: [null, null], built: [0, 0], lost: [0, 0], rebuilt: [0, 0], safe: [0, 0], cont: [0, 0], sites: [[], []] };
}
// The site's state for side s: { ok, msg } whether s may claim (or rebuild) it now
function expandCheck(g, s, i) {
  const S = MAP.sites && MAP.sites[i]; if (!ex7On(g) || !S) return { ok: false, msg: 'No expansion site here' };
  if (g.over) return { ok: false, msg: 'The match is over' };
  if (g.countdown > 0) return WAIT_GO;
  if (exB7g(g, i)) return { ok: false, msg: exB7g(g, i).side === s ? 'Your expansion already stands here' : 'The enemy holds this site' };
  if (fer7Site(g, i)) return { ok: false, msg: 'Ferals guard this site: clear them first' }; // v3.18 (b7h)
  const pads = exPadsOf7(g, i);
  if (pads.some(b => b.side !== s)) return { ok: false, msg: 'Enemy buildings still stand on this site: destroy them first' };
  const [u, v] = S.at, R = B7G.ex.r;
  let mine = false;
  for (const e of g.ents) {
    if (e.kind !== 'u' || e.hp <= 0 || e.gone || UDEF[e.type].air || Math.hypot(e.u - u, e.v - v) > R) continue;
    if (e.side === s) { if (!e.temp) mine = true; } else if (e.side === 1 - s) return { ok: false, msg: 'Enemy units stand on the site' };
  }
  if (!mine) return { ok: false, msg: 'Send a ground unit to the site first' };
  if (g.x7b && !dry7b(g, u, v)) return { ok: false, msg: 'The site is under deep water' };
  const d = bdS(g, s, 'exp7'), side = g.sides[s];
  if (side.res.c < d.cost.c) return { ok: false, msg: `Need ${Math.ceil(d.cost.c - side.res.c)} more credits` };
  if (side.res.e < d.cost.e) return { ok: false, msg: `Need ${Math.ceil(d.cost.e - side.res.e)} more energy` };
  return { ok: true, rebuild: pads.length > 0 };
}
function tryExpand(g, s, i) {
  const c = expandCheck(g, s, i); if (!c.ok) return c;
  const d = bdS(g, s, 'exp7'), side = g.sides[s];
  side.res.c -= d.cost.c; side.res.e -= d.cost.e;
  const nb = mkBuilding(g, s, 'exp7', EXP7 + 5 * i); nb.spent = { c: d.cost.c, e: d.cost.e }; nb.ex7 = i;
  logSpend(g, s, 'b', d.cost.c, d.cost.e); lg(g, s, 'B', 'exp7', nb.id);
  if (c.rebuild) g.ex7s.rebuilt[s]++;
  ev(g, { type: 'ex7', side: s, i, k: c.rebuild ? 'rebuild' : 'claim' });
  return { ok: true, msg: `${c.rebuild ? 'Rebuilding' : 'Building'} the ${d.name}` };
}
// tryBuild's check for an expansion pad (k: the slot)
function exPadOk7(g, s, type, k) {
  const i = exSite7(k), j = exK7(k);
  if (!ex7On(g) || !MAP.sites[i] || j < 1) return { ok: false, msg: 'No such pad' };
  const d = bdS(g, s, type);
  if (d.sig) return { ok: false, msg: 'Signature buildings go on your base\'s signature pad, not an expansion pad' };
  const b = exB7g(g, i);
  if (!b || b.side !== s) return { ok: false, msg: 'Claim this expansion site first' };
  if (!b.built) return { ok: false, msg: `The ${bdOf(b).name} is still building` };
  if (exAt7(g, k)) return { ok: false, msg: 'That pad is in use' };
  return { ok: true };
}
// Once a tick: each site's owner, its buildings switched on or off, the counters
function update7g(g) {
  const X = g.ex7, C = g.ex7s;
  for (let i = 0; i < X.length; i++) {
    const S = X[i], b = exB7g(g, i), pads = exPadsOf7(g, i), on = !!(b && b.built);
    if (S.b && (!b || b.id !== S.b) && S.on) { const was = S.o; if (was === 0 || was === 1) { C.lost[was]++; ev(g, { type: 'ex7', side: was, i, k: 'lost' }); } }
    if (b && on && !S.on) { // finished
      const s = b.side; C.built[s]++; if (C.first[s] === null) C.first[s] = Math.round(g.t); C.sites[s].push(MAP.sites[i].kind[0]);
      if (MAP.sites[i].kind === 'safe') C.safe[s]++; else C.cont[s]++;
      ev(g, { type: 'ex7', side: s, i, k: 'built' });
    }
    S.b = b ? b.id : 0; S.on = on ? 1 : 0; S.o = b ? b.side : pads.length ? pads[0].side : null;
    for (const p of pads) { if (on && p.side === b.side) { if (p.off7) delete p.off7; } else p.off7 = 1; }
  }
}
// The Outpost (pods) and the Hive Bud (tunnel exit) as a Relay: relay7 with i >= EXR7. A point beside the structure, out of its pads
function exOut7(i, g) { // g (v3.20, b9a): the east half's sites open to the image of the west's side
  const S = MAP.sites[i], o = east9a(g, i) ? -B7G.ex.out : B7G.ex.out; let u = S.at[0], v = S.at[1] + o;
  if (Math.abs(v) > MAP.size.h / 2 - 20 || (NAV.on && navShut(u, v))) v = S.at[1] - o;
  if (NAV.on && navShut(u, v)) [u, v] = navOpen(u, v);
  return [u, v];
}
function exRelay7g(g, s, i) {
  if (!ex7On(g) || i < EXR7) return null;
  const k = i - EXR7, b = exB7g(g, k); if (!b || b.side !== s || !b.built) return null;
  const f = facOf(g.sides[s].faction); if (f === 'axiarchs') return null;
  const [u, v] = exOut7(k, g), c = [0, 0];
  for (const e of g.ents) if (e.kind === 'u' && e.hp > 0 && (e.side === 0 || e.side === 1) && !UDEF[e.type].air && Math.hypot(e.u - u, e.v - v) < B7G.ex.r) c[e.side]++;
  return { id: i, u, v, owner: s, c, t7: 'relay', ex7: k };
}
// relayAi7: the AI's pick among its held Relays and its Outposts or Hive Buds: the one nearest the enemy HQ
function exRelayPick7g(g, s, R, opp) {
  let best = R;
  for (let i = 0; i < g.ex7.length; i++) { const n = exRelay7g(g, s, EXR7 + i); if (n && !n.c[1 - s] && (!best || Math.abs(n.u - opp) < Math.abs(best.u - opp))) best = n; }
  return best;
}
// Units made on an expansion pad: Axiarch warp-ins beside the site (startWarp's spot search from there)
function exWarp7g(g, s, type, b) {
  const [u, v] = exOut7(exSite7(b.slot), g), p = warpSpot(g, s, u, v);
  g.warps.push({ side: s, type, u: p.u, v: p.v, t0: g.t, end: g.t + WARP.ch, r7: 1 }); // r7: kept where it is (a Relay warp's rule)
}
// The Power Anchor: Axiarch shields recharge faster within its reach
function anchor7g(g, e) {
  for (const b of g.ents) if (b.kind === 'b' && b.type === 'exp7' && b.side === e.side && b.built && b.hp > 0 && b.fac === 'axiarchs' && Math.hypot(b.u - e.u, b.v - e.v) <= B7G.ex.anchorR) return B7G.ex.anchor;
  return 1;
}
// A direct side's units trained on an expansion pad: they hold beside the site (ctlTrained's spot)
const exFr7g = (b, g) => { const [u, v] = exOut7(exSite7(b.slot), g); return { u, v }; };

/* ---- Part 3: the Frontier flood (EV7B.T.frontier, kind 'fl7g'; the 7b framework) ----
   The map's flood levels (MAP.flood: 1 the basin, the lowest ground; 2 each contested site's surroundings; 3 their approaches). Each
   change comes B7G.fl.rise s after its stage starts (the stage's banner and the ripple line, 10 s ahead, announce it):
     Stage 1: level 1 shallow. Stage 2: level 1 deep, level 2 shallow. Stage 3: levels 1, 2 and 3 deep.
   High ground (the plateaus, the mesas, the roads) and the safe sites never flood. Water hurts and slows units only (7b's rules:
   shallow 40% slower, deep 8% of max health a second, nodes under deep water dormant); buildings and expansion structures are never
   hurt. A zone (zones7b's entry) is { k: -1, s: shallow levels, d: deep levels } as bit masks (1 << level). */
EV7B.T.frontier = { kind: 'fl7g', name: 'Rising flood', warn: 975, s1: 1020, s2: 1260, s3: 1500 }; // Warning 16:15, Stage 1 17:00, Stage 2 21:00, Stage 3 25:00 (provisional)
B7G.fl = { rise: 10 };
LAYOUT7A.frontier = { wr: 'ref', er: 'ref', c: 'cache', wa: 'spring', ea: 'spring', wb: 'forge', eb: 'forge', wc: 'ref', ec: 'ref', wt: 'tower', et: 'tower', wy: 'relay', ey: 'relay' };
function zones7g(t, T) {
  const r = B7G.fl.rise, S1 = t >= T.s1 + r, S2 = t >= T.s2 + r, S3 = t >= T.s3 + r;
  const d = (S2 ? 2 : 0) | (S3 ? 4 | 8 : 0), s = (S1 ? 2 : 0) | (S2 ? 4 : 0);
  return d || s ? [{ k: -1, s, d }] : [];
}
const inPoly7g = (x, y, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
const BB7G = { map: null, bb: null }; // each level polygon's bounding box (kept per map)
function hz7g(z, u, v) { // 0 dry, 1 shallow, 2 deep
  if (!z.length || !MAP.flood) return 0;
  if (BB7G.map !== MAP) { BB7G.map = MAP; BB7G.bb = MAP.flood.map(F => { const xs = F.poly.map(p => p[0]), ys = F.poly.map(p => p[1]); return [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]; }); }
  let h = 0;
  for (const Z of z) for (let i = 0; i < MAP.flood.length; i++) {
    const F = MAP.flood[i], bit = 1 << F.lvl, w = Z.d & bit ? 2 : Z.s & bit ? 1 : 0; if (w <= h) continue;
    const B = BB7G.bb[i]; if (u < B[0] || u > B[1] || v < B[2] || v > B[3] || !inPoly7g(u, v, F.poly)) continue;
    h = w; if (h >= 2) return 2;
  }
  return h;
}
// The positional AI's places on Frontier (7f2's names, in the west side's frame; the east's turned 180°): ramp the foot of the home
// ramp, top the plateau inside it, gate the home field, nck the choke north of the home field (the ridge and site A's rim), pass the
// field's south-east way out, north the north road, south the field beyond the pass, sck the far mesa's choke at the south road's
// end (the north road's end, for the enemy), cache the side's contested site (contest), cN, cS the two contested sites.
POS7F2.frontier = {
  ramp: [470, 150], top: [470, 330], gate: [700, 0], nck: [760, -260], pass: [980, 150], north: [1000, -690], south: [1150, 250], sck: [1400, 600],
  cN: [1250, -320], cS: [1650, 320], cache: [1250, -320],
  routes: { n: [['m', 'nck'], ['m', 'north'], ['e', 'sck'], ['e', 'pass'], ['e', 'gate'], ['e', 'ramp']], s: [['m', 'pass'], ['m', 'sck'], ['e', 'north'], ['e', 'nck'], ['e', 'gate'], ['e', 'ramp']] },
  entry: { n: 'pass', s: 'nck' },
};

/* ---- Part 4: the AI's expansions (ai7g from aiUpdate, after the positional AI; Frontier, every difficulty) ----
   By personality (B7G.ai.pk): when it starts (from), how many it keeps (max), how often it starts another (gap), which kinds it takes
   (contested sites too or safe only) and in what order, and how it fills the pads (first). A claim (side.xg7) sends a group of its own
   fighting units (one or two for a safe site, more for a contested one) to the site; on arrival it claims (tryExpand), the group
   guards the building and then rejoins the army. It rebuilds a lost structure first while its buildings stand there. It fills its
   finished expansions' pads one building at a time. Its army defends an expansion as it defends home (ai7f2's defend), and it strikes
   enemy expansions it knows of with little defence (side.r7 with x: the site; ai7f2's raid). It only uses what it could see: its
   fog's remembered buildings (ghosts) and units in view; a site it can't see and thinks free may turn out held (the claim fails and
   it remembers the site as held for B7G.ai.held s). After the flood's Warning it claims no site that will go under. */
B7G.ai = {
  pk: {
    boomer:    { from: 120, max: 4, gap: 75,  kinds: ['safe', 'contested'], order: 'near', first: ['refinery', 'refinery', 'reactor', 'barracks'] },
    economist: { from: 240, max: 3, gap: 150, kinds: ['safe', 'contested'], order: 'safe', cont: 720, first: ['refinery', 'reactor', 'refinery', 'turret'] },
    turtle:    { from: 540, max: 2, gap: 180, kinds: ['safe'], order: 'safe', first: ['turret', 'refinery', 'turret', 'reactor'] },
    aggressor: { from: 300, max: 2, gap: 180, kinds: ['safe', 'contested'], order: 'safe', cont: 600, first: ['barracks', 'refinery', 'turret', 'reactor'] },
    trickster: { from: 180, max: 3, gap: 120, kinds: ['safe', 'contested'], order: 'near', first: ['refinery', 'turret', 'reactor', 'barracks'] },
  },
  grp: { safe: 1, contested: 4 }, guard: 40, dur: 90, held: 120, reserve: 60, padEvery: 8, strike: { every: { Hard: 45, Normal: 80, Easy: 140 }, weak: 0.6, n: 8 },
};
// What the side knows of site i: 'mine' (its structure or buildings stand there), 'theirs' (it remembers enemy buildings there), or 'free'
function exKnow7g(g, s, i) {
  const S = g.ex7[i]; if (S.o === s) return 'mine';
  const base = EXP7 + 5 * i, f = g.fog[s];
  for (const id in f.ghosts) { const gh = f.ghosts[id]; if (gh.side === 1 - s && gh.slot >= base && gh.slot <= base + 4) return 'theirs'; }
  const M = g.sides[s].xg7h; if (M && M[i] > g.t) return 'theirs';
  return 'free';
}
function ai7g(g, s, D, P, mine, theirs, myV, thV) {
  const side = g.sides[s], Z = dial9(g, s), A = B7G.ai; // v3.20: Z, the side's dials (from B7G.ai.pk by personality)
  // 1. the claim under way: walk, claim, guard, done
  const J = side.xg7;
  if (J) {
    const live = J.ids.map(id => g.ents.find(e => e.id === id && e.hp > 0)).filter(Boolean), S = MAP.sites[J.i], st = exB7g(g, J.i);
    if (!live.length || g.t > J.end || (st && st.side === s && st.built && g.t > (J.at || 0) + A.guard) || (st && st.side !== s)) { side.xg7 = null; }
    else {
      if (!st) {
        const c = expandCheck(g, s, J.i);
        if (c.ok) { tryExpand(g, s, J.i); J.at = g.t; }
        else if (/Enemy (units|buildings)/.test(c.msg)) { const near = theirs.filter(e => e.fresh && Math.hypot(e.u - S.at[0], e.v - S.at[1]) < 300); if (aiPower(near) > aiPower(live) * 0.8 || /buildings/.test(c.msg)) { (side.xg7h || (side.xg7h = {}))[J.i] = g.t + A.held; side.xg7 = null; } }
      }
    }
  }
  // 2. fill the pads of finished expansions (one building every padEvery s)
  if (g.t - (side.x7p || -1e9) >= A.padEvery) {
    for (let i = 0; i < g.ex7.length; i++) {
      const b = exB7g(g, i); if (!b || b.side !== s || !b.built) continue;
      const have = exPadsOf7(g, i), free = [1, 2, 3, 4].filter(k => !exAt7(g, EXP7 + 5 * i + k)); if (!free.length) continue;
      const order = MAP.sites[i].kind === 'contested' ? ['turret'].concat(Z.exPads) : Z.exPads, want = order[Math.min(have.length, order.length - 1)];
      const d = bdS(g, s, want); if (!d || (d.req && !hasBuilt(g, s, d.req))) continue;
      if (side.res.c < d.cost.c + A.reserve || side.res.e < d.cost.e) continue;
      if (tryBuild(g, s, want, EXP7 + 5 * i + (east9a(g, i) ? free[free.length - 1] : free[0])).ok) { side.x7p = g.t; break; }
    }
  }
  // 3. a new claim (or a rebuild): personality, money, a free site it can reach dry
  const X = g.x7b, own = g.ex7.filter((S, i) => S.o === s).length;
  if (!side.xg7 && g.t >= Z.exFrom && (own < Z.exMax || g.ex7.some(S => S.o === s && !S.b)) && g.t - (side.xg7t || -1e9) >= (own ? Z.exGap : 0) && side.res.c >= B7G.ex.cost.c + A.reserve && side.res.e >= B7G.ex.cost.e) {
    const home = [hqU(s), MAP.bases[s].hq[1] || 0];
    let best = null, bs = -1e9;
    for (let i = 0; i < g.ex7.length; i++) {
      const S = MAP.sites[i], kn = exKnow7g(g, s, i), rebuild = g.ex7[i].o === s && !g.ex7[i].b;
      if (exB7g(g, i) && exB7g(g, i).side === s) continue;
      if (fer7Site(g, i)) continue; // v3.18 (b7h): Ferals guard it (ai7h decides when to clear them)
      if (!rebuild && (kn !== 'free' || own >= Z.exMax)) continue;
      if (S.kind === 'safe' && S.near !== s && S.near !== -1) continue; // its own safe sites (and the contested ones)
      if (S.kind === 'contested' && g.t < Z.exContested) continue;
      if (X && X.st >= 1 && X.zEnd && hazZ7b(g, X.zEnd, S.at[0], S.at[1]) >= 2) continue; // it will go under
      const near = theirs.filter(e => e.fresh && Math.hypot(e.u - S.at[0], e.v - S.at[1]) < 350); if (near.length && aiPower(near) > 0) continue;
      const d = len7f2(home, S.at);
      let sc = rebuild ? 1e5 : 0;
      sc += Z.exOrder === 'safe' ? (S.kind === 'safe' ? 5000 : 0) - d : -d + (S.kind === 'contested' ? 300 : 0);
      if (sc > bs) { bs = sc; best = i; }
    }
    if (best !== null) {
      const S = MAP.sites[best], n = A.grp[S.kind] || 1, busy = id => capBusy(side, id) || id === side.scoutId || (side.r7 && side.r7.ids.includes(id));
      const pool = mine.filter(u => { const d = UDEF[u.type]; return !d.air && !d.support && !d.tunnel && !u.temp && !busy(u.id) && !d.siege; }).sort((a, b) => Math.hypot(a.u - S.at[0], a.v - S.at[1]) - Math.hypot(b.u - S.at[0], b.v - S.at[1]) || a.id - b.id);
      if (pool.length >= n + (S.kind === 'contested' ? 4 : 1)) {
        const ids = pool.slice(0, n).map(u => u.id);
        side.xg7 = { i: best, ids, end: g.t + A.dur, u: S.at[0], v: S.at[1] + (east9a(g, best) ? -30 : 30) }; side.xg7t = g.t; // u, v: where the group stands (updateUnit's capture-group rule)
      }
    }
  }
  // 4. a strike at an enemy expansion it knows of, little defended (the raid slot)
  if (!side.r7 && ai7f2On(g) && g.t - (side.x7s || -1e9) >= Z.strikeEvery && Z.exStrike) {
    side.x7s = g.t;
    const f = g.fog[s], fresh = theirs.filter(e => e.fresh && !(UDEF[e.type] || {}).support), army = mine.filter(u => !UDEF[u.type].air && !UDEF[u.type].support && !u.temp && !capBusy(side, u.id) && !(side.xg7 && side.xg7.ids.includes(u.id)));
    let best = null, bs = 0;
    for (let i = 0; i < g.ex7.length; i++) {
      if (exKnow7g(g, s, i) !== 'theirs') continue;
      const S = MAP.sites[i], def = aiPower(near7(fresh, S.at, 350), guns7f2(g, s, S.at, 0));
      const grp = army.slice().sort((a, b) => Math.hypot(a.u - S.at[0], a.v - S.at[1]) - Math.hypot(b.u - S.at[0], b.v - S.at[1]) || a.id - b.id).slice(0, A.strike.n);
      if (grp.length < 3 || def > aiPower(grp) * A.strike.weak) continue;
      const sc = 1 / (1 + def) + (S.kind === 'safe' ? 0.2 : 0);
      if (sc > bs) { bs = sc; best = { i, grp }; }
    }
    if (best) { side.r7 = { ids: best.grp.map(u => u.id), x: best.i, n: null, end: g.t + 70, v0: armyValue(best.grp) }; x7f2(side).rd++; (side.x7k || (side.x7k = [0])) [0]++; }
  }
}
// The raid's target when it strikes an expansion (ai7f2 asks): the site while the side still knows enemy buildings there
const exRaid7g = (g, s, raid) => raid.x !== undefined && exKnow7g(g, s, raid.x) === 'theirs' ? { u: MAP.sites[raid.x].at[0], v: MAP.sites[raid.x].at[1], owner: 1 - s } : null;
// Expansions as home for the positional AI's defend: its own sites with a structure or buildings there
const exHomes7g = (g, s) => g.ex7 ? g.ex7.map((S, i) => S.o === s ? MAP.sites[i].at : null).filter(Boolean) : [];
// out7b on the Frontier flood: a unit on ground about to go deep: the nearest spot that stays dry or shallow, on open ground
function out7g(g, e) {
  const X = g.x7b; if (hz7g(X.za, e.u, e.v) < 2) return null;
  const H = MAP.size.h / 2 - 16;
  for (let r = 60; r <= 600; r += 40) {
    let best = null;
    for (let k = 0; k < 16; k++) {
      const a = k / 16 * Math.PI * 2, cu = clamp(e.u + Math.cos(a) * r, 10, L - 10), cv = e.v + Math.sin(a) * r;
      if (Math.abs(cv) > H || (NAV.on && navShut(cu, cv)) || hz7g(X.za, cu, cv) >= 2) continue;
      const d = Math.hypot(cu - e.u, cv - e.v); if (!best || d < best[2]) best = [cu, cv, d];
    }
    if (best) return [best[0], best[1]];
  }
  return null;
}
