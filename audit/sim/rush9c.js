// Batch 9c, step 2: a well-executed early rush, one a faction (Marines, Skitterlings, Shardlings), played through the player's own
// controls only (tryBuild, tryTrain, tryUpgrade, command) and with what its side can see, against the game's AI.
//   bot(S, g, { s, order, wave, more, keep }) → called once a tick (farm.js, a job's `bot`)
//   mix: every second unit it trains (Bloomhost's Spitters: Skitterlings alone lost a third of their matches before 5:30)
//   order: its buildings, each as soon as it can pay; wave: supply that marches; more: the size of the groups that follow; upg: the
//   Barracks' path B (Last Fist's pairs) after that many supply
// It gathers at home, marches as one by attack-move to the enemy's side of the map, forms up short of the base, then goes in: enemy
// fighters first, then what trains units, then whatever else holds the HQ's shield, then the HQ. Outnumbered on the field (what it sees
// 1.5 times its own) it falls back to the form-up spot and goes again with the next group. From its second wave on it adds an economy.
const BASIC = { lastfist: 'rifle', bloomhost: 'skitterling', axiarchs: 'shardling' };
// After `hand` seconds (5:30) the rush has done what it could: the faction's Combined Arms personality (Hard) plays on from there, as a player
// would switch to a normal game, so what the rush gained or cost decides the match.
// Settled on 5:30 snapshots of 15 plans (which building first, 1 to 3 Barracks, waves of 4 to 24), 4 greedy openers each on Classic: one
// Barracks first, two Refineries behind it while the first Marines gather, then go was the best for every faction. Two and three Barracks
// first lose: the credits can't fill them. A second wave goes only when it is stronger than what it has seen.
const PLAN = {
  lastfist: { order: ['barracks', 'refinery', 'refinery'], wave: 8, more: 3, aim: 'eco' },
  bloomhost: { order: ['barracks', 'refinery', 'refinery'], wave: 11, more: 4, aim: 'eco', mix: 'spitter' },
  axiarchs: { order: ['barracks', 'refinery', 'refinery'], wave: 8, more: 3, aim: 'eco' },
};
const AFTER = ['refinery', 'refinery', 'reactor', 'factory', 'barracks'];
function bot(S, g, o) {
  const s = o.s, opp = 1 - s, sd = g.sides[s], fac = S.facOf(sd.faction), P = Object.assign({}, PLAN[fac], o), basic = BASIC[fac], C = S.cur(), M = C.MAP;
  const persona = sd.persona, hand = o.hand ?? 330; sd.persona = null; sd.aiT = 1e9; S.directControl(g, s);
  const home = M.bases[s].rally, eh = M.bases[opp].hq || [S.hqU(opp), 0], er = M.bases[opp].rally, hq = [eh[0], eh[1] || 0];
  const info = { waves: 0, first: null, killed: 0, peak: 0 }, val = us => us.reduce((a, u) => { const c = S.rwD(g, u.type).cost; return a + (c.c + c.e) * (0.4 + 0.6 * u.hp / u.maxHp); }, 0);
  // the form-up spot: on the way from its own rally to the enemy's, 330 short of the enemy rally
  const dx = home[0] - er[0], dv = (home[1] || 0) - (er[1] || 0), D = Math.hypot(dx, dv), form = [er[0] + dx / D * 330, (er[1] || 0) + dv / D * 330];
  const mode = new Map(), mem = new Map(); let next = 0, last = 0, dNext = 0, nTr = 0; // unit id → 'home' | 'march' | 'in'
  const go = (us, kind, a, b) => { if (us.length) S.command(g, s, us.map(u => u.id), kind, a, b); };
  const tick = () => {
    if (g.over || g.t < next || info.hand) return; next = g.t + 0.4; sd.aiT = 1e9;
    if (g.t >= hand) { info.hand = Math.round(g.t); sd.persona = persona; sd.direct = false; sd.aiT = 0; for (const u of g.ents) if (u.side === s && u.po) delete u.po; info.eco = g.sides.map((_, k) => [g.ents.filter(e => e.side === k && e.type === 'refinery' && e.hp > 0).length, Math.round(val(g.ents.filter(e => e.kind === 'u' && e.side === k)))]); return; }
    const B = g.ents.filter(e => e.kind === 'b' && e.side === s && e.hp > 0), n = {}; for (const b of B) n[b.type] = (n[b.type] || 0) + 1;
    const order = info.waves ? P.order.concat(AFTER) : P.order, need = {}; let want = null; for (const t of order) { need[t] = (need[t] || 0) + 1; if ((n[t] || 0) < need[t]) { want = t; break; } }
    let hold = 0; if (want && !S.tryBuild(g, s, want).ok) hold = info.waves ? 0 : S.BD(sd.faction, want).cost.c;
    const cap = S.popCap(g, s), used = S.popUsed(g, s);
    if (used >= cap - 3 && !B.some(b => b.type === 'habitat' && !b.built)) S.tryBuild(g, s, 'habitat');
    const bar = B.filter(b => b.type === 'barracks' && b.built);
    if (P.upg && used >= P.upg && sd.res.e >= 50) { const b = bar.find(b => b.tier === 1 && !b.upgrading); if (b && !B.some(x => x.upgrading)) S.tryUpgrade(g, s, b, 'B'); }
    if (info.waves && sd.res.c > 500) { const r = B.find(b => b.built && !b.upgrading && b.tier === 1 && (b.type === 'refinery' || b.type === 'habitat')); if (r) S.tryUpgrade(g, s, r); }
    for (let k = 0; k < 8; k++) { const q = bar.filter(b => !b.upgrading); if (!q.length || Math.min(...q.map(b => b.queue.length)) >= 2 || sd.res.c < hold + 40) break; if (info.waves && sd.res.c > 350 && S.canTrain(g, s, 'tank')) S.tryTrain(g, s, 'tank'); if (P.mix && info.waves >= (P.mixAt || 0) && nTr++ % 2 && S.tryTrain(g, s, P.mix).ok) continue; if (P.big && info.waves && S.canTrain(g, s, P.big) && S.tryTrain(g, s, P.big).ok) continue; if (!S.tryTrain(g, s, basic).ok) break; }
    // the army
    const us = g.ents.filter(e => e.kind === 'u' && e.side === s && e.hp > 0), pop = a => a.reduce((x, u) => x + S.rwD(g, u.type).pop, 0); info.peak = Math.max(info.peak, Math.round(pop(us)));
    for (const u of us) if (!mode.has(u.id)) mode.set(u.id, 'home');
    const at = k => us.filter(u => mode.get(u.id) === k), H = at('home'), set = (a, k) => { for (const u of a) mode.set(u.id, k); };
    // Its own base first: enemies seen within 520 of its HQ are met by everything that isn't already in the enemy's base
    const my = M.bases[s].hq || [S.hqU(s), 0], th = g.ents.filter(e => e.kind === 'u' && e.side === opp && e.hp > 0 && !S.UDEF[e.type].support && Math.hypot(e.u - my[0], e.v - (my[1] || 0)) < 520 && S.visibleTo(g, s, e)).sort((a, b) => Math.hypot(a.u - my[0], a.v) - Math.hypot(b.u - my[0], b.v))[0];
    if (th) { const D = us.filter(u => mode.get(u.id) !== 'in' && Math.hypot(u.u - my[0], u.v - (my[1] || 0)) < 900); if (g.t >= dNext) { dNext = g.t + 1.5; go(D, 'attack', th.u, th.v); } set(D, 'home'); }
    // What it has seen of the enemy's army in the last 45 s: after the first wave it only goes again when it is the stronger one
    for (const e of g.ents) if (e.kind === 'u' && e.side === opp && e.hp > 0 && !S.UDEF[e.type].support && S.visibleTo(g, s, e)) mem.set(e.id, [g.t, val([e])]);
    let known = 0; for (const [id, [t, v]] of mem) if (g.t - t > 45) mem.delete(id); else known += v;
    if (!th && pop(H) >= (info.waves ? P.more : P.wave) && (!info.waves || val(H) + val(at('in')) + val(at('march')) > known * 1.2)) { set(H, 'march'); go(H, 'attack', form[0], form[1]); info.waves++; if (info.first === null) info.first = Math.round(g.t); }
    const seen = g.ents.filter(e => e.side === opp && e.hp > 0 && S.visibleTo(g, s, e)), F = seen.filter(e => e.kind === 'u' && !S.UDEF[e.type].support && Math.hypot(e.u - hq[0], e.v - hq[1]) < 900);
    const near = (u, p, r) => Math.hypot(u.u - p[0], u.v - p[1]) <= r, Ma = at('march'), I = at('in'), ready = Ma.filter(u => near(u, form, 150));
    if (ready.length && (I.length || pop(ready) >= pop(Ma) * 0.75)) { set(ready, 'in'); last = 0; }
    const In = at('in'); if (!In.length || g.t < last) return; last = g.t + 1.2;
    const mine = val(In.concat(ready)), foe = val(F);
    if (foe > mine * 1.5 && foe > 150 && In.length < 40) { const back = In.concat(at('march')); set(back, 'home'); go(back, 'retreat'); return; } // back out, together, all the way home
    const c = [In.reduce((a, u) => a + u.u, 0) / In.length, In.reduce((a, u) => a + u.v, 0) / In.length], d = e => Math.hypot(e.u - c[0], e.v - c[1]);
    const T = F.filter(e => d(e) < 260 && !e.gone).sort((a, b) => d(a) - d(b))[0]; if (T) { go(In, 'attack', T.u, T.v); return; }
    const bl = seen.filter(e => e.kind === 'b' && e.type !== 'hq' && !e.shielded && !(e.slot >= 100)), rank = e => (P.aim === 'eco' && e.type === 'refinery' ? -120 : e.type === 'barracks' || e.type === 'factory' ? 0 : e.type === 'turret' && e.built ? 60 : e.type === 'refinery' ? 90 : 160) + d(e) * 0.8, hqE = seen.find(e => e.type === 'hq');
    if (hqE && !hqE.shielded) go(In, 'target', hqE.id); else if (bl.length) go(In, 'target', bl.sort((a, b) => rank(a) - rank(b))[0].id); else { const p = Math.floor(g.t / 9) % 3; go(In, 'attack', hq[0] + (p - 1) * 90, hq[1] + (p - 1) * 70); }
  };
  tick.info = info; return tick;
}
module.exports = { bot, PLAN, BASIC };
