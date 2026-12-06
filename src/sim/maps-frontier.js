/* ---------- Frontier (v3.17, batch 7g): docs/MAPS.md "7g" (a large open map with base expansions) ----------
   About 4 screens wide and 3 tall at 667×375 (the view shows about 724 × 532 of the world): 2900 × 1600. Point-symmetric (rotated
   180° about the centre, 1450, 0): every shape, base, node, site and flood level on the east is the west one turned. Bases in opposite
   corners (west in the south-west, east in the north-east) on cliff plateaus with a wide ramp each.
   Per side (the west's, turned for the east):
   - the home field in front of the base ramp, with the side's closest node, a Refinery;
   - safe expansion site A: high ground on a plateau behind its own ramp, near home (north of the home field), a Spring beside it;
   - safe expansion site B: high ground on a mesa further out (the south middle), behind its ramp, a Forge beside it;
   - contested site C: low ground in the middle (north-west of the centre for the west), a Refinery beside it, closed from the north
     road by a rock ridge;
   - a rock ridge west of the middle (a choke with the plateau's rim on the way to the north road), a Watchtower on the north road and
     a Relay at the basin's edge.
   The centre is the lowest ground (a basin with the shared Supply Cache). Roads: north (west to east, past the far mesa's choke) and
   south (its image), both on dry ground; the direct way across the basin floods (the event, EV7B.T.frontier, kind 'fl7g').
   flood: level polygons (1 the basin, the lowest ground; 2 each contested site's surroundings; 3 their approaches): the event's
   stages read them (src/sim/rework-7g.js, hz7g). sites: the expansion sites (Part 2). Only with REWORK.b7g: off, the map is never
   listed or played. Node order: 0 the west Refinery, 1 the centre (the Cache), 2 the east Refinery (the three spots the AI knows). */
MAPS.frontier = (() => {
  const W = 2900, H = 1600, R = p => [Math.round((W - p[0]) * 100) / 100, -p[1]];
  const band = (P, w) => { // a polyline drawn w wide, as a polygon (ends squared off)
    const h = w / 2, A = [], B = [];
    for (let i = 0; i < P.length; i++) {
      const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy), nx = -dy / d * h, ny = dx / d * h;
      A.push([Math.round(P[i][0] + nx), Math.round(P[i][1] + ny)]); B.push([Math.round(P[i][0] - nx), Math.round(P[i][1] - ny)]);
    }
    return A.concat(B.reverse());
  };
  const ring = (c, rx, ry, n) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return [Math.round(c[0] + rx * Math.cos(a)), Math.round(c[1] + ry * Math.sin(a))]; });
  const west = { // each shape on the west half, and its image on the east
    homeN: { k: 'cliff', poly: band([[-20, 230], [380, 230]], 60) },                                 // the home plateau's north rim (the ramp east of it, 380..560)
    homeE: { k: 'cliff', poly: band([[560, 230], [700, 290], [760, 440], [760, 820]], 60) },          // its east rim
    aS: { k: 'cliff', poly: band([[-20, -150], [300, -150]], 60) },                                   // site A's plateau, south rim (its ramp east of it, 300..460)
    aE: { k: 'cliff', poly: band([[460, -150], [620, -210], [640, -480], [640, -820]], 60) },         // its east rim
    ridge: { k: 'rock', poly: band([[880, -120], [880, -400]], 70) },                                 // the ridge west of the middle (a choke with site A's rim)
    bN: { k: 'cliff', poly: band([[740, 470], [1000, 440]], 60) },                                    // site B's mesa, north rim (its ramp 1000..1160)
    bE: { k: 'cliff', poly: band([[1160, 440], [1280, 470], [1280, 820]], 60) },                      // its east rim
    cRidge: { k: 'rock', poly: band([[1040, -560], [1250, -590], [1400, -545]], 60) },                // the ridge between the contested site and the north road
  };
  const blockers = [];
  for (const [k, b] of Object.entries(west)) blockers.push({ id: k + 'W', kind: b.k, poly: b.poly }, { id: k + 'E', kind: b.k, poly: b.poly.map(R).reverse() });
  const cb = MAPS.classic.bases[0], sh = p => [Math.round((p[0] + 20) * 100) / 100, p[1] + 580]; // Classic's west base, moved into the south-west corner
  const west0 = { id: 'west', hq: sh(cb.hq), face: [1, 0], sigPad: sh(cb.sigPad), rally: [470, 320], pads: cb.pads.map(sh) };
  const east0 = { id: 'east', hq: R(west0.hq), face: [-1, 0], sigPad: R(west0.sigPad), rally: R(west0.rally), pads: west0.pads.map(R) };
  const node = (id, name, at, r) => [{ id: 'w' + id, name: 'west ' + name, type: 'income', at, r }, { id: 'e' + id, name: 'east ' + name, type: 'income', at: R(at), r }];
  const [wr, er] = node('r', 'Refinery', [620, 40], 55), [wa, ea] = node('a', 'Spring', [210, -620], 45), [wb, eb] = node('b', 'Forge', [1180, 700], 40);
  const [wc, ec] = node('c', 'contested Refinery', [1100, -200], 45), [wt, et] = node('t', 'Watchtower', [900, -680], 40), [wy, ey] = node('y', 'Relay', [1000, 250], 45);
  // expansion sites: at (the structure), kind (safe: high ground, never floods; contested: low ground), the node beside it, near (the side it's safe for)
  const site = (id, name, at, kind, nd, s) => [{ id: 'w' + id, name: 'west ' + name, at, kind, node: 'w' + nd, near: kind === 'safe' ? s : -1 }, { id: 'e' + id, name: 'east ' + name, at: R(at), kind, node: 'e' + nd, near: kind === 'safe' ? 1 - s : -1 }];
  const [sa, sa2] = site('A', 'high site', [450, -500], 'safe', 'a', 0), [sb, sb2] = site('B', 'far site', [1030, 650], 'safe', 'b', 0), [sc, sc2] = site('C', 'contested site', [1250, -320], 'contested', 'c', 0);
  // flood levels (the west's; the basin is its own image)
  const L3w = [[900, -200], [960, -430], [1100, -520], [1300, -520], [1410, -460], [1440, -300], [1450, -150], [1200, -60], [980, -80]];
  const flood = [
    { lvl: 1, poly: ring([1450, 0], 360, 230, 28) },
    { lvl: 2, poly: ring(sc.at, 200, 200, 20) }, { lvl: 2, poly: ring(sc2.at, 200, 200, 20) },
    { lvl: 3, poly: L3w }, { lvl: 3, poly: L3w.map(R) },
  ];
  return {
    id: 'frontier', v: 1, open: true, experimental: true,
    display: { name: 'Frontier', desc: 'A big open map with base expansions: claim sites for 4 more pads. High ground stays dry; the middle floods late.', thumb: { style: 'open', tint: '#2f3a2c' } },
    size: { w: W, h: H },
    armyCap: 110,
    symmetry: 'rot180',
    bases: [west0, east0],
    modes: { '1v1': [['west'], ['east']] },
    lanes: [{ id: 'open', name: 'Field', path: [[0, 0], [W, 0]], width: H }], // one lane over the whole field: the engine's depth limit (LANE_V), never followed (MAP_LANED stays false)
    spine: [[0, west0.rally[1]], [west0.rally[0], west0.rally[1]], [1450, 0], [east0.rally[0], east0.rally[1]], [W, east0.rally[1]]],
    blockers,
    nodes: [wr, { id: 'c', name: 'Supply Cache', type: 'income', at: [1450, 0], r: 50, fixed: true }, er, wa, ea, wb, eb, wc, ec, wt, et, wy, ey],
    sites: [sa, sa2, sb, sb2, sc, sc2],
    flood,
    conditions: ['heavyFog', 'scarce'],
    fog: 'grid', fogCell: 20, depthW: 1,
    ai: { open: true },
  };
})();
