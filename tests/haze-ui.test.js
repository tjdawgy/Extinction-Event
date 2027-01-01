// v3.39, v3.40: Farm's fog, in a normal match and in campaign mission 2, is a thin haze with drifting banks of dust (src/render/mars.js): ground nobody has seen shows through it, with no hard edge, and it gives
// nothing away: an enemy unit, building, creep, power field, shot or node capture out of view changes no pixel of the field or the minimap.
const test = require('node:test');
const assert = require('node:assert');
const { findPlaywright, NARROW, openPage } = require('./browser-kit');

test('the haze on Farm: see-through, soft, and silent about the enemy', { skip: !findPlaywright() && 'playwright not installed' }, async () => {
  const b = await findPlaywright().chromium.launch(), { page, errors } = await openPage(b, { ...NARROW, width: 844, height: 390 }, { dsf: 1 });
  try {
    const r = await page.evaluate(() => {
      useMap('classic'); game = newGame('normal', { map: 'classic', seed: 7, factions: ['lastfist', 'bloomhost'] }); const g = game, out = {}; g.countdown = 0; g.sides[1].aiT = 1e9; running = false; hideOverlay(); hideCountdown(); directControl(g, 0); camTouched = true; resize();
      for (let i = 0; i < 90; i++) { update(g, TICK); g.events.length = 0; }
      const mm = document.createElement('canvas'); mm.width = 380; mm.height = 26; const q = mm.getContext('2d');
      const see = () => { updateVision(g); HAZE.F = null; cam.x = 1180; cam.vx = 0; clampCam(); render(ctx, g, 5, null, -1); render(ctx, g, 5, null, -1); drawMinimap(q, g, 380, 26); return [ctx.getImageData(0, 0, cv.width, cv.height).data, q.getImageData(0, 0, 380, 26).data]; };
      const diff = (A, B) => A.map((a, i) => { let n = 0; for (let k = 0; k < a.length; k++) if (a[k] !== B[i][k]) n++; return n; });
      const A = see(), al = i => HAZE.mm.c.getImageData(i, 0, 1, 1).data[3] / 255, at = u => cellOf(u);
      out.clear = al(at(500)); out.dark = al(at(1200)); out.step = 0; for (let i = 1; i < FOG_N; i++) out.step = Math.max(out.step, Math.abs(al(i) - al(i - 1)));
      out.same = diff(A, see()); // the picture itself stands still
      const px = (u, v) => { const k = cv.width / V.cw, x = Math.round(((u - cam.x) * V.S + V.cw / 2) * k), y = Math.round((v * DY - YB()) * V.S * k + V.A * k); return [...ctx.getImageData(x, y, 1, 1).data.slice(0, 3)]; };
      { const l = []; for (let v = -60; v <= 60; v += 1) l.push(px(1240, v).reduce((a, b) => a + b, 0)); out.road = Math.max(...l) - Math.min(...l); } // the road, its ruts and the strip beside it, never seen
      // everything of the enemy's out of view: a unit, a building, one under construction, creep, a power field, a pool, a shot, a node taken and one being taken
      const e = spawnUnit(g, 1, 'skitterling', 1230, 20), b = mkBuilding(g, 1, 'barracks', 1), b2 = mkBuilding(g, 1, 'refinery', 2); b.built = true; g.creep[1].push({ k: 'x1', u: 1180, v: 0, r: 120 }); g.field[1].push({ k: 'y1', u: 1120, v: 20, r: 120 });
      g.projs.push({ side: 1, u: 1200, v: 10, pu: 1190, pv: 10, z: 10, pz: 10, weapon: 'spine' }); g.acid.push({ side: 1, u: 1220, v: 30, r: 30, t0: g.t, end: g.t + 9 });
      const N = g.nodes.filter(n => !g.fog[0].vis[cellOf(n.u)]); out.nodes = N.length; N[0].owner = 1; N[0].prog = -100; if (N[1]) { N[1].prog = -60; N[1].c = [0, 2]; }
      out.hidden = diff(A, see()); out.card = nodesSeen(g).find(n => n.id === N[0].id).owner;
      // the same things in view are drawn (so the test looks at the right spots) ...
      const S = spawnUnit(g, 0, 'rifle', N[0].u - 20, 60), sh = g.projs.splice(0), C = see(); out.shown = diff(A, C); out.now = nodesSeen(g).find(n => n.id === N[0].id).owner;
      // ... and left again: the node stands as last seen, whatever becomes of it; explored ground is lighter than unexplored
      S.u = 420; S.v = 0; const D = see(); out.grey = al(at(N[0].u)); N[0].owner = null; N[0].prog = 0; out.later = diff(D, see()); out.still = nodesSeen(g).find(n => n.id === N[0].id).owner; out.save = JSON.parse(JSON.stringify({ nk: nodeKnown(g) })).nk[N[0].id][0];
      // no other map, and campaign mission 2 has the same (v3.40): hidden rebels are not drawn, the farm is; none in the opening view and after the win; the enemy's start is not "seen before"
      out.hq = al(at(1480)); out.move = (() => { const X = BANK.img; cam.x = 1180; clampCam(); const pic = () => { render(ctx, g, 5, null, -1); return ctx.getImageData(0, 0, cv.width, cv.height).data; }, a = pic(); render(ctx, g, 25, null, -1); const b = ctx.getImageData(0, 0, cv.width, cv.height).data; let all = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) > 3) all++; return [X === BANK.img, all]; })();
      { game = m2Game(1); setTeams(['oath', 'reb']); const h = game, D = () => { HAZE.F = null; cam.x = 1300; clampCam(); render(ctx, h, 5, null, -1); render(ctx, h, 5, null, -1); drawMinimap(q, h, 380, 26); return [ctx.getImageData(0, 0, cv.width, cv.height).data, q.getImageData(0, 0, 380, 26).data]; }, a = D(); out.m2 = [hazeOn(h), +al(at(1500)).toFixed(2), +al(at(1020)).toFixed(2), al(at(450))];
        const keep = h.ents; h.ents = keep.filter(e => e.side === 0 || e.u < 760 || e.type === 'rbbarn'); out.reb = diff(a, D()); h.ents = h.ents.filter(e => e.type !== 'rbbarn'); out.barn = diff(a, D())[0]; h.ents = keep;
        h.nodes[2].owner = 1; out.flag = nodesSeen(h)[2].owner; M2V.intro = 1; D(); out.open = al(at(1500)); M2V.intro = 0; h.m2.won = 1; D(); out.won = al(at(1500)); game = g; } useMap('twolane'); out.two = hazeOn(newGame('normal', { map: 'twolane' })); useMap('classic'); return out;
    });
    assert.ok(r.clear < 0.01 && r.dark > 0.42 && r.dark < 0.6, `in view ${r.clear}, never seen ${r.dark}`); assert.ok(r.grey > 0.18 && r.grey < 0.34, 'seen before ' + r.grey); assert.ok(r.step < 0.08, 'no hard edge: ' + r.step);
    assert.ok(r.road > 60, 'the road shows through: ' + r.road);
    assert.deepStrictEqual(r.same, [0, 0]); assert.ok(r.nodes >= 1);
    assert.deepStrictEqual(r.hidden, [0, 0], 'nothing out of view is given away'); assert.strictEqual(r.card, null);
    assert.ok(r.shown[0] > 500 && r.shown[1] > 4, 'in view it is drawn: ' + r.shown); assert.strictEqual(r.now, 1);
    assert.deepStrictEqual(r.later, [0, 0]); assert.strictEqual(r.still, 1); assert.strictEqual(r.save, 1); assert.deepStrictEqual([r.two, r.m2, r.reb, r.flag, r.open, r.won], [false, [true, 0.55, 0.55, 0], [0, 0], null, 0, 0]); assert.ok(r.barn > 200, 'the barn shows through'); assert.ok(r.hq > 0.5, 'no lighter strip at the enemy start: ' + r.hq); assert.ok(r.move[0] && r.move[1] > 300, 'the banks drift: ' + r.move);
    assert.deepStrictEqual(errors, []);
  } finally { await b.close(); }
});
