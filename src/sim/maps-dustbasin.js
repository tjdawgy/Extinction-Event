/* ---------- Dust Basin (v3.14, batch 7f1): docs/MAPS.md "7f" (the open-map foundation) ----------
   The first open map: no lanes. Two bases in opposite corners (the west base in the south-west, the east base in the north-east),
   point-symmetric (rotated 180° about the centre, 950, 0). Each base sits on a plateau closed by cliffs, with one main ramp (its
   north side) and a narrow pass between its east cliff and the crater. In the middle a ring of cliffs, the crater, holds the Supply
   Cache; it opens north and south (two ramps). A ridge comes down from each long edge, so the roads around the crater meet a choke.
   Ground units path around every cliff (the navigation grid, NAV); aircraft fly over everything.
   Nodes per side: the Refinery (nearest the base, just outside the ramp), a Forge and a Spring in the pocket behind the base, a
   Watchtower over the north road, a Relay forward on the south road; the shared Supply Cache in the crater. 7a's node rules.
   spine: a line from the west rally point through the centre to the east one, x always growing: the depth an army keeps where the
   engine has no lane to follow (openTv, src/sim/rework-7f.js): the Classic AI's rally and attack moves follow it, and paths do the
   rest. Only with REWORK.b7f: with it off the map is never listed or played.
   Node order: 0 the west Refinery, 1 the centre (the Cache), 2 the east Refinery (the three spots the AI knows from Classic). */
MAPS.dustbasin = (() => {
  const W = 1900, R = p => [Math.round((W - p[0]) * 100) / 100, -p[1]], wb = MAPS.classic.bases[0];
  const band = (P, w) => { // a polyline drawn w wide, as a polygon (ends squared off)
    const h = w / 2, A = [], B = [];
    for (let i = 0; i < P.length; i++) {
      const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy), nx = -dy / d * h, ny = dx / d * h;
      A.push([Math.round(P[i][0] + nx), Math.round(P[i][1] + ny)]); B.push([Math.round(P[i][0] - nx), Math.round(P[i][1] - ny)]);
    }
    return A.concat(B.reverse());
  };
  const arc = (c, r, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; return [Math.round(c[0] + r * Math.cos(a)), Math.round(c[1] + r * Math.sin(a))]; });
  const west = { // each shape on the west half, and its image on the east
    rimA: { k: 'cliff', poly: band([[-20, 60], [290, 60]], 60) },                               // the west plateau's north rim (the ramp east of it)
    rimB: { k: 'cliff', poly: band([[470, 60], [640, 130], [690, 290], [690, 570]], 60) },       // its east rim
    ridge: { k: 'rock', poly: band([[770, -570], [770, -370]], 70) },                           // the ridge down from the north edge (the north road's choke)
    crater: { k: 'cliff', poly: band(arc([950, 0], 210, 115, 245, 7), 60) },                    // the crater's west half
  };
  const blockers = [];
  for (const [k, b] of Object.entries(west)) blockers.push({ id: k + 'W', kind: b.k, poly: b.poly }, { id: k + 'E', kind: b.k, poly: b.poly.map(R).reverse() });
  const dv = 370, sh = p => [Math.round((p[0] + 10) * 100) / 100, p[1] + dv]; // Classic's west base, moved into the south-west corner
  const west0 = { id: 'west', hq: sh(wb.hq), face: [1, 0], sigPad: sh(wb.sigPad), rally: [420, 160], pads: wb.pads.map(sh) };
  const east0 = { id: 'east', hq: R(west0.hq), face: [-1, 0], sigPad: R(west0.sigPad), rally: R(west0.rally), pads: west0.pads.map(R) };
  const node = (id, name, at, r) => [{ id: 'w' + id, name: 'west ' + name, type: 'income', at, r }, { id: 'e' + id, name: 'east ' + name, type: 'income', at: R(at), r }];
  const [wr, er] = node('r', 'Refinery', [560, -110], 55), [wf, ef] = node('f', 'Forge', [120, -330], 45), [wt, et] = node('t', 'Watchtower', [650, -440], 40);
  const [ws, es] = node('s', 'Spring', [400, -380], 45), [wy, ey] = node('y', 'Relay', [880, 340], 45);
  return {
    id: 'dustbasin', v: 1, open: true, experimental: true,
    display: { name: 'Dust Basin', desc: 'An open map: no lanes. Bases in opposite corners, cliffs, ramps and a crater with a Cache.', thumb: { style: 'open', tint: '#3d3428' } },
    size: { w: W, h: 1100 },
    armyCap: 100,
    symmetry: 'rot180',
    bases: [west0, east0],
    modes: { '1v1': [['west'], ['east']] },
    lanes: [{ id: 'open', name: 'Field', path: [[0, 0], [W, 0]], width: 1100 }], // one lane over the whole field: the engine's depth limit (LANE_V), never followed (MAP_LANED stays false)
    spine: [[0, west0.rally[1]], [west0.rally[0], west0.rally[1]], [950, 0], [east0.rally[0], east0.rally[1]], [W, east0.rally[1]]],
    blockers,
    nodes: [wr, { id: 'c', name: 'Supply Cache', type: 'income', at: [950, 0], r: 50, fixed: true }, er, wf, ef, wt, et, ws, es, wy, ey],
    conditions: ['heavyFog', 'scarce'],
    fog: 'grid', fogCell: 20, depthW: 1,
    ai: { open: true },
  };
})();
