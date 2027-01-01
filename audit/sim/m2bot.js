// Campaign mission 2 without graphics (v3.36): a sensible bot and a careless one (only Marines, never a field).
//   node audit/sim/m2bot.js [--n 10] [--careless] [--seed 1] [--v]       one line a battle, then the totals
// node audit/sim/m2bot.js --duel [--n 20]                              the mixed fight in the Test Range (Step 6)
const { loadSim } = require('../../tests/load-sim.js');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : (process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[i + 1] : true); };
const S = loadSim(), TICK = 1 / 60;
function play(seed, careless, verbose) {
  const g = S.m2Game(seed), side = g.sides[0], has = t => g.ents.filter(e => e.kind === 'b' && e.side === 0 && e.type === t && e.hp > 0).length;
  const plan = careless ? ['refinery', 'habitat', 'barracks', 'barracks', 'habitat'] : ['barracks', 'refinery', 'refinery', 'habitat', 'reactor', 'factory', 'habitat', 'habitat'];
  let tgt = null, at = -1, log = [], pushAt = 0, endAt = 0, endArmy = 0, go2 = 0, pool = '', low = 1e9, home = true;
  const fair = +arg('fair', 1400); // the army (credits) with which the sensible bot goes for the farm once the push is beaten
  for (let k = 0; !g.over && !g.m2.won && g.t < 1200; k++) {
    if (k % 90 === 0) { // the thinking: every 1.5 s, like a person with a plan
      const cap = S.popCap(g, 0), used = S.popUsed(g, 0), us = g.ents.filter(e => e.kind === 'u' && e.side === 0 && e.hp > 0);
      const miss = plan.find((t, i) => plan.slice(0, i + 1).filter(x => x === t).length > has(t));
      const want = used >= cap - 2 && cap < 80 && !(miss === 'habitat') && has('habitat') < 5 ? 'habitat' : miss;
      if (endAt && !miss && side.res.c > 350 && has('barracks') < 2) S.tryBuild(g, 0, 'barracks'); // rebuilding with money to spare
      let saving = false;
      const bar = careless ? [] : g.ents.filter(e => e.kind === 'b' && e.side === 0 && e.type === 'barracks' && e.built && e.hp > 0), spec = bar.some(b => b.tier > 1 || b.upgrading);
      if (bar.length && !spec && g.t > +arg('upAt', 45) && us.length >= 10) { const r = S.tryUpgrade(g, 0, bar[0], 'A'); if (r.ok) log.push(`Specialists ${mm(g.t)}`); else if (/credits/i.test(r.msg)) saving = true; } // v3.41: one Barracks to Specialists, early
      if (want && (us.length >= 8 || g.t > 30)) { const r = S.tryBuild(g, 0, want); if (!r.ok && /credits|energy/i.test(r.msg || '')) saving = g.t > 20 && us.length >= 12; }
      if (!saving) {
        if (careless) S.tryTrain(g, 0, 'rifle');
        else { const c = t => us.filter(e => e.type === t).length + g.ents.filter(b => b.queue).reduce((a, b) => a + b.queue.filter(q => q === t).length, 0);
          const q = b => b.queue.length, free = g.ents.some(b => b.kind === 'b' && b.side === 0 && b.built && (b.type === 'barracks' || b.type === 'factory') && q(b) < 2);
          if (free) { if (has('factory') && c('tank') * 4 <= us.length && S.tryTrain(g, 0, 'tank').ok) { /* */ } else if (S.canTrain(g, 0, 'heavy') && c('heavy') * 3 < c('rifle') && side.res.e >= 25 && c('rifle') >= 10) S.tryTrain(g, 0, 'heavy'); else S.tryTrain(g, 0, 'rifle'); } }
      }
      const ids = us.map(e => e.id), power = us.reduce((a, e) => a + S.UDEF[e.type].cost.c, 0);
      if (!careless && ids.length) {
        const left = S.m2Count(g), F = g.m2.F.find(f => g.nodes[f.n].owner !== 0 && !(g.nodes[f.n].dp7)), late = g.m2.push || left <= 80 || g.t > 560;
        const fit = tgt && F && F.n === at ? power > 450 : power >= (F ? [700, 1100, 1600][g.m2.F.indexOf(F)] : 1e9);
        if (endAt) { if (power >= fair) { if (!go2) { go2 = g.t; log.push(`to the farm ${mm(g.t)} with ${us.length}`); } } else if (go2 && power < 350) go2 = 0; } // v3.39: rebuilt to a fair army: the posts, the drill, the barn
        const on = us.filter(e => e.u > 900).length, FR = [[1150, 0], [1330, -20], [1530, 20]], lead = Math.max(...us.map(e => e.u)), pack = us.filter(e => e.u > lead - 200), step = lead < 1050 || pack.length < us.length * 0.6 && lead < 1250 ? 0 : g.ents.some(e => e.side === 1 && e.hp > 0 && e.u < 1500 && S.visibleTo(g, 0, e)) ? 1 : 2;
        const go = go2 ? FR[step] : !late && F && fit ? [F.u - 20, F.v * 0.8] : [480, 0], key = go.join();
        if (go2) { const far = us.filter(e => Math.hypot(e.u - go[0], e.v - go[1]) > 90 && !(e.po && e.po.o === 'attack' && e.po.m2k === key)).map(e => e.id); if (far.length) { S.command(g, 0, far, 'attack', go[0], go[1]); for (const e of us) if (e.po && far.includes(e.id)) e.po.m2k = key; } } else
        if (key !== tgt2(tgt) || k % 540 === 0) { tgt = !late && F && fit ? go : null; at = tgt ? F.n : -1; const far = us.filter(e => Math.hypot(e.u - go[0], e.v - go[1]) > 110).map(e => e.id); if (far.length) S.command(g, 0, far, tgt || late ? 'attack' : 'attack', go[0], go[1]); }
      }
    }
    S.update(g, TICK); g.events.length = 0;
    if (g.m2.push && !pushAt) { pushAt = g.t; log.push(`push ${mm(g.t)} with ${S.m2Count(g)} left, army ${g.ents.filter(e => e.kind === 'u' && e.side === 0).length}`); }
    if (pushAt && !endAt && k % 20 === 0 && !g.m2.q.length && !S.m2Join(g)) { endAt = g.t; endArmy = g.ents.filter(e => e.kind === 'u' && e.side === 0).length; log.push(`push beaten ${mm(g.t)}, army ${endArmy}, ${side.res.c | 0} credits`); }
    low = Math.min(low, side.hq.hp / side.hq.maxHp);
    if (verbose && k % 3600 === 0) console.log(mm(g.t), 'rebels', S.m2Count(g), 'field', S.m2Field(g), 'mine', g.ents.filter(e => e.kind === 'u' && e.side === 0).map(e => e.type[0]).sort().join(''), 'res', side.res.c | 0, side.res.e | 0, 'nodes', g.nodes.filter(n => n.owner === 0).length, 'bld', g.ents.filter(e => e.kind === 'b').length);
  }
  if (g.t >= 1199 && verbose) console.log(g.ents.filter(e => e.side === 1 && e.hp > 0).map(e => `${e.type}@${e.u | 0},${e.v | 0} r${e.m2r} t${e.tgt} ${e.po && e.po.o}`).join('\n'), g.m2.q.length, JSON.stringify(g.m2.pool), g.rbq && g.rbq.length);
  return { win: !!g.m2.won, t: g.t, end: g.m2.won && endAt ? g.t - endAt : 0, barn: g.m2.barn.st ? 0 : Math.round(S.m2Barn(g)), left: S.m2Count(g), log: log.join('; '), nodes: g.nodes.filter(n => n.owner === 0).length, low: Math.round(low * 100), army: g.ents.filter(e => e.kind === 'u' && e.side === 0).length };
}
const tgt2 = t => t ? t.join() : '480,0', mm = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
function duel(seed) { // the mixed fight of v3.33: 10 Farmhands, 8 Riflemen, 3 Bottle Throwers, 2 Gun Trucks, 1 Tractor v 10 Marines, 2 Heavies, 1 Tank
  const A = { rifle: 10, heavy: 2, tank: 1 }, B = { rbhand: 10, rbrifle: 8, rbflame: 3, rbtruck: 2, rbtractor: 1 };
  const g = S.rangeGame({ seed }), val = s => g.ents.filter(e => e.side === s && e.hp > 0).reduce((a, e) => a + S.UDEF[e.type].cost.c * e.hp / e.maxHp, 0);
  let i = 0; for (const t in A) for (let k = 0; k < A[t]; k++) S.rangeUnit(g, 0, t, 640 - (t === 'rifle' ? 0 : 30) - (k % 2) * 16, (k - (A[t] - 1) / 2) * 20);
  for (const t in B) for (let k = 0; k < B[t]; k++) S.rangeUnit(g, 1, t, 1000 + { rbhand: 0, rbrifle: 30, rbflame: 20, rbtruck: 60, rbtractor: 10 }[t], (k - (B[t] - 1) / 2) * 20);
  const v0 = [val(0), val(1)]; S.rangeMode(g, 0, 'attack'); S.rangeMode(g, 1, 'attack');
  while (!g.wipe && g.t < 180) S.rangeStep(g);
  const s = g.wipe ? g.wipe.side === 0 ? 1 : 0 : -1; return { win: s, share: s < 0 ? 0 : val(s) / v0[s], v0 };
}
if (require.main === module) (async () => {
  if (arg('duel')) {
    const n = +arg('n', 20), w = [0, 0], sh = [0, 0]; let v0;
    for (let i = 0; i < n; i++) { const r = duel(500 + i); v0 = r.v0; if (r.win >= 0) { w[r.win]++; sh[r.win] += r.share; } }
    console.log(`Red Oath (${v0[0]}) v rebels (${v0[1]}): Red Oath wins ${w[0]}/${n} with ${(100 * sh[0] / (w[0] || 1)).toFixed(0)}% left; rebels win ${w[1]} with ${(100 * sh[1] / (w[1] || 1)).toFixed(0)}% left`);
  } else {
    const n = +arg('n', 10), s0 = +arg('seed', 1), c = !!arg('careless'); const js = []; for (let i = 0; i < n; i++) js.push(s0 + i);
    let w = 0, T = 0; const E = [];
    const cp = require('child_process'), K = Math.min(4, n); // a few battles at once: one process a battle
    if (n > 1) { const out = {}; await Promise.all(Array.from({ length: K }, async () => { while (js.length) { const s = js.shift(); out[s] = await new Promise(ok => cp.execFile(process.execPath, [__filename, '--n', '1', '--seed', s, '--json', '--fair', arg('fair', 1400), '--upAt', arg('upAt', 45), ...(c ? ['--careless'] : [])], { maxBuffer: 1e8 }, (e, o) => ok(JSON.parse(o)))); } })); play.out = out; }
    if (arg('json')) { console.log(JSON.stringify(play(s0, c, false))); return; }
   
    for (let i = 0; i < n; i++) { const r = play.out ? play.out[s0 + i] : play(s0 + i, c, !!arg('v')); if (r.win) { w++; T += r.t; E.push(r.end); } console.log(`seed ${s0 + i}: ${r.win ? 'WIN ' : 'lost'} ${mm(r.t)}, ${r.left} rebels left, fields ${r.nodes}, army ${r.army}, HQ low ${r.low}% | ${r.log}`); }
    console.log(`${c ? 'careless' : 'sensible'}: ${w}/${n} won, mean win ${mm(T / (w || 1))}, from the end of the push to the win ${mm(E.reduce((a, b) => a + b, 0) / (w || 1))} (${E.map(mm).join(', ')})`);
  }
})();
module.exports = { play, duel };
