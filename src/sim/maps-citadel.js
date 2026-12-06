/* ---------- The Citadel (v3.13, batch 7e): docs/MAPS.md "7e" ----------
   Three lanes between Classic's bases (the west base is Classic's, number for number; the east base its mirror across x = 1150).
   The north and south lanes run around a walled fortress in the middle of the map; the centre lane runs straight through it and is
   the shortest way. Rock outcrops (permanent blockers) close the ground between the centre lane and the outer lanes from x 700 up
   to the fortress, so the centre lane meets the fortress at its gate. The fortress (citadel below) is a ring of walls with one gate
   facing each side (on the centre lane); walls close the ground for ground units (the navigation grid), except burrowed Bloomhost
   units, which pass under them; aircraft fly over. Walls can't be attacked: the meteor storm breaks one section a side in Stage 2
   and brings them all down in Stage 3 (src/sim/rework-7e.js). Inside: the map's one Gun Emplacement (covering both gates; v3.16, b7f2: its courtyard only, gunR7) and the
   Vault (a node type of its own: twice a Refinery's income, 2 T to capture). Only with REWORK.b7e: with it off the map is never
   listed or played.
   Node order: 0 the west Refinery, 1 the centre (the Vault), 2 the east Refinery (the three spots the AI knows from Classic), then
   the Gun Emplacement and the lane nodes. fixed: the node keeps its type under Shuffle nodes (shuffle7a). */
MAPS.citadel = (() => {
  const W = 2300, mx = p => [W - p[0], p[1]], fy = p => [p[0], -p[1]], wb = MAPS.classic.bases[0];
  const north = [[0, 0], [420, 0], [640, -330], [1660, -330], [1880, 0], [W, 0]];
  const rockNW = [[690, -120], [975, -120], [975, -212], [720, -212], [680, -170]]; // between the centre lane and the north lane, up to the fortress's west wall
  const node = (id, name, x, y, r) => [{ id: 'w' + id, name: 'west ' + name, type: 'income', at: [x, y], r }, { id: 'e' + id, name: 'east ' + name, type: 'income', at: [W - x, y], r }];
  const [wr, er] = node('r', 'Refinery', 560, 0, 55), [wf, ef] = node('f', 'Forge', 760, -330, 45), [wt, et] = node('t', 'Watchtower', 1000, -330, 40);
  const [wy, ey] = node('y', 'Relay', 760, 330, 45), [ws, es] = node('s', 'Spring', 1000, 330, 45);
  return {
    id: 'citadel', v: 1,
    display: { name: 'The Citadel', desc: 'A walled fortress on the centre lane holds a Gun and a rich Vault. Meteors break the walls late.', thumb: { style: 'lanes', tint: '#3a3446' } },
    size: { w: W, h: 1000 },
    armyCap: 110,
    symmetry: 'mirror-x',
    bases: [
      { id: 'west', hq: wb.hq, face: [1, 0], sigPad: wb.sigPad, rally: wb.rally, pads: wb.pads },
      { id: 'east', hq: mx(wb.hq), face: [-1, 0], sigPad: mx(wb.sigPad), rally: mx(wb.rally), pads: wb.pads.map(mx) },
    ],
    modes: { '1v1': [['west'], ['east']] },
    lanes: [
      { id: 'north', name: 'North', path: north, width: 200 },
      { id: 'centre', name: 'Centre', path: [[0, 0], [W, 0]], width: 200 },
      { id: 'south', name: 'South', path: north.map(fy), width: 200 },
    ],
    blockers: [
      { id: 'rockNW', poly: rockNW }, { id: 'rockNE', poly: rockNW.map(mx).reverse() },
      { id: 'rockSW', poly: rockNW.map(fy).reverse() }, { id: 'rockSE', poly: rockNW.map(p => fy(mx(p))) },
    ],
    // the fortress: centre c, outer half-size hx × hy, walls t thick, each gate 2 × gate wide (on the west and east walls, at y 0);
    // the Stage 2 breach is brk wide in the middle of one half of the north or south wall (each side's half)
    citadel: { c: [1150, 0], hx: 170, hy: 140, t: 20, gate: 45, brk: 80 },
    nodes: [
      wr, { id: 'c', name: 'Vault', type: 'income', at: [1150, 55], r: 45, fixed: true }, er, // the Vault, inside the fortress
      { id: 'g', name: 'Gun Emplacement', type: 'income', at: [1150, -55], r: 40, fixed: true }, // the map's one Gun Emplacement, inside the fortress (covers both gates; b7f2: the courtyard only)
      wf, ef, wt, et, wy, ey, ws, es,
    ],
    conditions: ['heavyFog', 'scarce'],
    fog: 'grid', fogCell: 20, depthW: 1,
    ai: { lanes: true },
  };
})();
// The fortress's wall sections, each a rectangle [x0, y0, x1, y1] with an id: west and east walls split by their gates (N, S),
// the north and south walls split in the middle (W, E: each side's half)
function walls7e(m) {
  const F = m.citadel; if (!F) return [];
  const [cx, cy] = F.c, x0 = cx - F.hx, x1 = cx + F.hx, y0 = cy - F.hy, y1 = cy + F.hy, t = F.t, gt = F.gate;
  return [
    { id: 'wN', r: [x0, y0, x0 + t, cy - gt] }, { id: 'wS', r: [x0, cy + gt, x0 + t, y1] },
    { id: 'eN', r: [x1 - t, y0, x1, cy - gt] }, { id: 'eS', r: [x1 - t, cy + gt, x1, y1] },
    { id: 'nW', r: [x0, y0, cx, y0 + t] }, { id: 'nE', r: [cx, y0, x1, y0 + t] },
    { id: 'sW', r: [x0, y1 - t, cx, y1] }, { id: 'sE', r: [cx, y1 - t, x1, y1] },
  ];
}
// The breach a Stage 2 giant meteor opens in wall section id (the middle brk of its length): a rectangle, or null
function brk7e(m, id) {
  const w = walls7e(m).find(q => q.id === id), F = m.citadel; if (!w || !F) return null;
  const [a, b, c, d] = w.r, hz = c - a > d - b;
  if (hz) { const mid = (a + c) / 2; return [mid - F.brk / 2, b, mid + F.brk / 2, d]; }
  const mid = (b + d) / 2; return [a, mid - F.brk / 2, c, mid + F.brk / 2];
}
// Inside the fortress (its interior, within the walls)
const inFort7e = (m, u, v) => { const F = m.citadel; return !!F && Math.abs(u - F.c[0]) < F.hx - F.t && Math.abs(v - F.c[1]) < F.hy - F.t; };
