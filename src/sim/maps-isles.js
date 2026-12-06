/* ---------- Shattered Isles (v3.11, batch 7d): docs/MAPS.md "7d" ----------
   Islands in a sea, mirrored across x = 1200. Each side's home island holds its base (Classic's west base, number for number; the
   east base its mirror) and its closest Refinery. Two lanes of bridges, north and south, each hop across two small islands on each
   side between the home islands (four small islands a lane). Three cliff islands no bridge reaches: one per side between the lanes
   near its home, one shared in the centre. Only aircraft get there, and only aircraft capture their nodes (n.air7, updateNodes).
   Only with REWORK.b7d (src/sim/rework-7d.js): with it off the map is never listed or played.
   The ground (isles): the walkable ground is the home islands (ellipses), the small islands (discs) and the bridges (a causeway
   isles.cw wide along each lane between the home islands); everything else is sea, closed for ground units (mapNav), and the cliff
   islands are closed too (aircraft only). Heights for the rising sea (src/sim/rework-7d.js): a small island is lowest at its edge
   (he) and highest in its middle (hc), its height falling off with the square of the distance from its centre; a bridge (the
   causeway, through the islands too) has its lane's height (h); home and cliff islands never flood.
   Node order: 0 the west Refinery, 1 the centre (the Supply Cache), 2 the east Refinery (the three spots the AI knows from Classic),
   then the rest. A node with air: true (the cliff islands) is captured by aircraft. */
MAPS.isles = (() => {
  const W = 2400, mx = p => [W - p[0], p[1]], wb = MAPS.classic.bases[0];
  const north = [[0, 0], [440, 0], [560, -160], [820, -290], [1060, -330], [1340, -330], [1580, -290], [1840, -160], [1960, 0], [W, 0]];
  const south = north.map(([x, y]) => [x, -y]);
  // the small islands of one lane's west half: [x, y, R, he, hc] (first: nearer home; second: out in the open sea)
  const isl = (s) => [[820, s * 290, 100, 1.6, 3.4, 'first'], [1060, s * 330, 90, 1.4, 2.6, 'second']];
  const small = [];
  for (const s of [-1, 1]) for (const [x, y, R, he, hc, k] of isl(s)) { small.push({ c: [x, y], R, he, hc, k, lane: s < 0 ? 0 : 1 }); small.push({ c: [W - x, y], R, he, hc, k, lane: s < 0 ? 0 : 1 }); }
  const node = (id, name, x, y, r, air) => [{ id: 'w' + id, name: 'west ' + name, type: 'income', at: [x, y], r, ...(air ? { air: true } : {}) }, { id: 'e' + id, name: 'east ' + name, type: 'income', at: [W - x, y], r, ...(air ? { air: true } : {}) }];
  const [wr, er] = node('r', 'Refinery', 540, 0, 50), [wf, ef] = node('f', 'Forge', 820, -335, 40), [ws, es] = node('s', 'Spring', 820, 335, 40);
  const [wy, ey] = node('y', 'Relay', 1060, -375, 40), [wt, et] = node('t', 'Watchtower', 1060, 375, 40), [wk, ek] = node('k', 'cliff Refinery', 860, 0, 70, true);
  return {
    id: 'isles', v: 1,
    display: { name: 'Shattered Isles', desc: 'Islands and narrow bridges; cliff isles only aircraft reach. The sea rises late.', thumb: { style: 'lanes', tint: '#1d3a52' } },
    size: { w: W, h: 1000 },
    armyCap: 100,
    symmetry: 'mirror-x',
    bases: [
      { id: 'west', hq: wb.hq, face: [1, 0], sigPad: wb.sigPad, rally: wb.rally, pads: wb.pads },
      { id: 'east', hq: mx(wb.hq), face: [-1, 0], sigPad: mx(wb.sigPad), rally: mx(wb.rally), pads: wb.pads.map(mx) },
    ],
    modes: { '1v1': [['west'], ['east']] },
    lanes: [
      { id: 'north', name: 'North', path: north, width: 64 },
      { id: 'south', name: 'South', path: south, width: 64 },
    ],
    blockers: [],
    isles: {
      home: [{ c: [290, 0], rx: 330, ry: 275 }, { c: [W - 290, 0], rx: 330, ry: 275 }],
      small,
      cliff: [{ c: [860, 0], R: 82, k: 'w' }, { c: [W - 860, 0], R: 82, k: 'e' }, { c: [1200, 0], R: 96, k: 'c' }],
      cw: 64, x0: 440, x1: W - 440, h: [3.9, 3.4], // the causeway's width, where it runs (between the home islands) and each lane's height
    },
    nodes: [
      wr, { id: 'c', name: 'centre cliff', type: 'income', at: [1200, 0], r: 85, air: true }, er, // the shared Supply Cache on the centre cliff island
      wf, ef, ws, es, wy, ey, wt, et, wk, ek,
    ],
    conditions: ['heavyFog', 'scarce'],
    fog: 'grid', fogCell: 20, depthW: 1,
    ai: { lanes: true },
  };
})();
// The ground of an islands map at (u, v): 0 sea, 1 open ground (a home island, a small island or a bridge), 2 a cliff island
function isleAt(m, u, v) {
  const I = m.isles;
  for (const C of I.cliff) if (Math.hypot(u - C.c[0], v - C.c[1]) <= C.R) return 2;
  for (const H of I.home) { const a = (u - H.c[0]) / H.rx, b = (v - H.c[1]) / H.ry; if (a * a + b * b <= 1) return 1; }
  for (const S of I.small) if (Math.hypot(u - S.c[0], v - S.c[1]) <= S.R) return 1;
  if (u >= I.x0 - 40 && u <= I.x1 + 40) for (const ln of m.lanes) if (Math.abs(v - laneYOf(ln, u)) <= I.cw / 2) return 1;
  return 0;
}
// A lane's centre at x (laneY for any map's lane: the islands map asks before it is the current map, in validateMap)
function laneYOf(ln, x) { const p = ln.path; for (let i = 1; i < p.length; i++) if (x <= p[i][0]) { const [x0, y0] = p[i - 1], [x1, y1] = p[i]; return x1 === x0 ? y1 : y0 + (y1 - y0) * (x - x0) / (x1 - x0); } return p[p.length - 1][1]; }
const isleOpen = (m, u, v) => isleAt(m, u, v) === 1;
