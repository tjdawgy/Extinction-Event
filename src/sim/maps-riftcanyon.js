/* ---------- Rift Canyon (v3.10, batch 7c): docs/MAPS.md "7c" ----------
   A narrow two-lane canyon between Classic's bases (the west base is Classic's, number for number; the east base its mirror
   across x = 1150). The Rim (north) is the long, wide way round with no chokes; the Floor (south) is shorter and narrow, with
   a choke on each side and its narrowest stretch in the middle, where the shared Supply Cache sits. A canyon wall splits them,
   open only at two burrow passages (one cell of the navigation grid wide: single file) at about a third and two thirds of the
   way across. Only with REWORK.b7c (src/sim/rework-7c.js): with it off the map is never listed or played. Node order: 0 the west
   Refinery, 1 the centre (the Supply Cache), 2 the east Refinery (the three spots the AI knows from Classic), then the rest.
   canyon: the spots the rockslide event uses (src/sim/rework-7c.js): the passages (x of the open column, the wall's y span), the
   Floor's chokes and its middle. */
MAPS.riftcanyon = (() => {
  const W = 2300, mx = p => [W - p[0], p[1]], wb = MAPS.classic.bases[0];
  const rim = [[0, 0], [420, 0], [620, -250], [1680, -250], [1880, 0], [2300, 0]];
  const floor = [[0, 0], [460, 0], [560, 70], [1740, 70], [1840, 0], [2300, 0]];
  const wallW = [[600, -55], [640, -130], [750, -130], [750, 20], [640, 20]]; // the canyon wall's west end, up to the west passage
  const wallM = [[790, -130], [1510, -130], [1510, 20], [790, 20]];           // between the two passages
  // under the Floor: its south wall, pinched at the two chokes (open y 20 to 105) and the middle (open y 20 to 85)
  const south = [[520, 400], [560, 170], [870, 160], [890, 105], [950, 105], [970, 160], [1070, 160], [1090, 85], [1210, 85], [1230, 160], [1330, 160], [1350, 105], [1410, 105], [1430, 160], [1740, 170], [1780, 400]];
  const node = (id, name, x, y, r) => [{ id: 'w' + id, name: 'west ' + name, type: 'income', at: [x, y], r }, { id: 'e' + id, name: 'east ' + name, type: 'income', at: [W - x, y], r }];
  const [wr, er] = node('r', 'Refinery', 520, -20, 55), [ws, es] = node('s', 'Spring', 810, 100, 45), [wy, ey] = node('y', 'Relay', 770, -205, 50), [wt, et] = node('t', 'Watchtower', 1050, -175, 40);
  return {
    id: 'riftcanyon', v: 1,
    display: { name: 'Rift Canyon', desc: 'A wide Rim and a short, narrow Floor with chokes, joined by two single-file burrow passages. Rockslides close the canyon late.', thumb: { style: 'lanes', tint: '#3a2e28' } },
    size: { w: W, h: 800 },
    armyCap: 100,
    symmetry: 'mirror-x',
    bases: [
      { id: 'west', hq: wb.hq, face: [1, 0], sigPad: wb.sigPad, rally: wb.rally, pads: wb.pads },
      { id: 'east', hq: mx(wb.hq), face: [-1, 0], sigPad: mx(wb.sigPad), rally: mx(wb.rally), pads: wb.pads.map(mx) },
    ],
    modes: { '1v1': [['west'], ['east']] },
    lanes: [
      { id: 'rim', name: 'Rim', path: rim, width: 240 },
      { id: 'floor', name: 'Floor', path: floor, width: 120 },
    ],
    blockers: [{ id: 'wallW', poly: wallW }, { id: 'wallM', poly: wallM }, { id: 'wallE', poly: wallW.map(mx).reverse() }, { id: 'south', poly: south }],
    nodes: [
      wr, { id: 'c', name: 'centre', type: 'income', at: [1150, 60], r: 40 }, er, // the shared Supply Cache in the Floor's narrowest spot
      ws, es, wy, ey, wt, et,
    ],
    canyon: {
      pass: [{ x: 770, y0: -130, y1: 20 }, { x: W - 770, y0: -130, y1: 20 }], // the open column (x) and the wall it crosses (y0 to y1)
      chokes: [[920, 62], [W - 920, 62]], mid: [1150, 52],
    },
    conditions: ['heavyFog', 'scarce'],
    fog: 'grid', fogCell: 20, depthW: 1,
    ai: { lanes: true },
  };
})();
