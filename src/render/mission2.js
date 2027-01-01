/* ---------- Campaign mission 2's field (v3.36): the farm where Classic's right-hand base would stand ----------
   Scenery only, after the last picture of "They're Here": a low green field with rows of plants, the gray pump house with the rust hand, the
   dark water tower, white and gray houses with round trees, tents and pickups. Everything that never moves is drawn once into one image
   (m2Ground). v3.39: the ice drill (m2DrillArt, its string and steam live in m2DrillLive), scenery only; the barn (DRAW_U.rbbarn, a unit that
   never moves) and its heap. Once the drill is capped (g.m2.cap) its string slows, the steam dies and the five rows run dry one by one, one
   small sprinkler each. The nodes are tomato plots with a standpipe.
   Flat crisp shapes, no glow. Only a game with g.m2 draws any of it. */
const M2A = {
  u0: 1176, y0: -152, w: 1050, h: 330, // the farm's image, in world units
  pump: [1462, -150], // the pump house (its front's middle)
  drill: [1400, -150], top: 92, // the drill's foot, and how high it stands: "Cap the drill" sits beside it, level with its upper half
  // the sprinklers: [u, v], one a row; a row stops M2A.each s after the one before
  rows: [[1282, -122], [1524, -112], [1318, 120], [1566, 152], [1420, 200]],
  slow: 2.2, steam: 3.2, wait: 3.2, each: 1.1, last: 1.4, // the cap: the string stands after slow s, the steam is gone after steam s, then the rows: silent after about 9 s
  img: null, dr: null, k: 0, plot: {},
};
const m2Dry = (g, r) => g.m2.cap ? clamp((g.t - g.m2.cap - M2A.wait - r * M2A.each) / M2A.last, 0, 1) : 0; // how far row r has run dry
const m2Spin = g => g.m2.cap ? clamp(1 - (g.t - g.m2.cap) / M2A.slow, 0, 1) : 1; // how fast the drill still turns
const m2Clear = g => !!g.m2 && (g.m2.won > 0 || (typeof M2V !== 'undefined' && M2V.intro > 0)); // no fog in the opening view and once it is over
function m2House(c, x, y, w, h, wall, side, roof, door = 1) { // a flat-roofed box, a little of its left side showing
  const d = w * 0.22;
  rbFill(c, [[x - w / 2 - d, y - d * 0.5], [x - w / 2, y], [x - w / 2, y - h], [x - w / 2 - d, y - h - d * 0.5]], side, 0.8);
  rbFill(c, [[x - w / 2, y], [x + w / 2, y], [x + w / 2, y - h], [x - w / 2, y - h]], wall, 0.8);
  rbFill(c, [[x - w / 2 - d, y - h - d * 0.5], [x + w / 2 - d, y - h - d * 0.5], [x + w / 2, y - h], [x - w / 2, y - h]], roof, 0.8);
  c.fillStyle = '#3f4a52'; if (door) c.fillRect(x - w * 0.08, y - h * 0.62, w * 0.17, h * 0.62);
  for (const k of w > 30 ? [-0.36, 0.22, 0.36] : [0.24]) c.fillRect(x + w * k - w * 0.05, y - h * 0.66, w * 0.11, h * 0.26);
}
function m2Tree(c, x, y, s) {
  c.fillStyle = 'rgba(30,40,14,0.4)'; c.beginPath(); c.ellipse(x, y, s * 1.1, s * 0.34, 0, 0, 7); c.fill();
  rbFill(c, [[x - s * 0.12, y], [x + s * 0.12, y], [x + s * 0.1, y - s], [x - s * 0.1, y - s]], RBC.wood, 0.5);
  rbDisc(c, x, y - s * 1.5, s, '#3f6a31', 0.9); c.fillStyle = '#55843d'; c.beginPath(); c.arc(x - s * 0.25, y - s * 1.75, s * 0.58, 0, 7); c.fill();
}
function m2Tent(c, x, y, s, col, dk) {
  rbFill(c, [[x - s, y], [x - s * 0.1, y - s * 1.05], [x + s * 0.9, y - s * 0.9], [x + s * 1.3, y]], col, 0.8);
  rbFill(c, [[x - s, y], [x - s * 0.1, y - s * 1.05], [x + s * 0.1, y]], dk, 0.7);
}
function m2Pickup(c, x, y, col, dir = 1) {
  c.save(); c.translate(x, y); c.scale(dir, 1); c.fillStyle = 'rgba(30,20,10,0.42)'; c.beginPath(); c.ellipse(0, 0, 21, 4, 0, 0, 7); c.fill();
  rbFill(c, [[-19, -4], [-19, -11], [-2, -11], [0, -18], [8, -18], [12, -11], [19, -10], [20, -4]], col, 0.9); c.fillStyle = '#37444a'; poly(c, [[1.4, -16.6], [7.4, -16.6], [10, -11.6], [0.4, -11.6]]); c.fill();
  rbWheel(c, -11, -3.6, 4.2, '#a89a7c', 0, 9); rbWheel(c, 12, -3.6, 4.2, '#a89a7c', 0.4, 9); c.restore();
}
function m2Tuft(c, x, y, s, col) { c.fillStyle = col; c.beginPath(); c.moveTo(x - s, y); c.lineTo(x - s * 0.9, y - s * 0.8); c.lineTo(x - s * 0.3, y - s * 1.5); c.lineTo(x + s * 0.4, y - s * 1.3); c.lineTo(x + s, y - s * 0.6); c.lineTo(x + s, y); c.closePath(); c.fill(); }
function m2FarmArt(c) { // in world units (x = u, y = v * DY)
  const R = mulberry(61), X0 = M2A.u0 + 14, X1 = M2A.u0 + M2A.w, edge = (x, up) => { const k = clamp((x - X0) / 130, 0, 1); return (up ? -1 : 1) * (18 + 72 * Math.sqrt(k)) * (up ? 0.98 : 1.28); };
  const field = (off, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(X0 - off, 0); for (let x = X0; x <= X1; x += 26) c.lineTo(x, Math.max(-124, edge(x, 1) - off * 0.5 - R() * 4)); for (let x = X1; x >= X0; x -= 26) c.lineTo(x, edge(x, 0) + off * 0.5 + R() * 4); c.closePath(); c.fill(); };
  field(7, '#8f4a2e'); field(0, '#628f38');
  c.fillStyle = '#547b3a'; for (let i = 0; i < 26; i++) { const x = X0 + 60 + R() * (X1 - X0 - 60), y = (R() * 2 - 1) * 78; if (Math.abs(y) < 62 && R() < 0.6) continue; marsPatch(c, x, clamp(y, -86, 104), 30 + R() * 60, 4 + R() * 7, R); c.fill(); }
  // the lane through it: trampled and pale, so every unit stands out; the road on to the houses
  c.fillStyle = '#a3ab6c'; c.beginPath(); c.moveTo(X0 + 4, 0); for (let x = X0 + 20; x <= X1; x += 30) c.lineTo(x, -Math.min(50, 14 + (x - X0) * 0.5) - R() * 3); for (let x = X1; x >= X0 + 20; x -= 30) c.lineTo(x, Math.min(50, 14 + (x - X0) * 0.5) + R() * 3); c.closePath(); c.fill();
  const line = (off, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (let x = M2A.u0; x <= M2.barn[0]; x += 20) { const y = 4 * Math.sin(x * 0.004) + 2 * Math.sin(x * 0.013 + 1) + off; x > M2A.u0 ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); };
  c.fillStyle = '#d3b488'; c.beginPath(); for (let i = 0; i < 22; i++) { const a = i / 22 * 2 * Math.PI, k = 0.9 + 0.2 * R(); c.lineTo(M2.barn[0] - 46 + Math.cos(a) * 62 * k, 3 + Math.sin(a) * 20 * k); } c.closePath(); c.fill(); // v3.41: the yard before the barn's doors, where the road ends
  line(0, 19, '#dcb892'); line(-4, 1.6, MARS.rut); line(4, 1.6, MARS.rut);
  // rows of plants, far and near
  for (const y of [-112, -104, -60, 58, 66, 78, 88, 104, 112]) {
    const s = 3.2 + (y + 120) / 240 * 2.4; c.fillStyle = '#6b4a2c';
    for (let x = X0 + 40; x < X1; x += 300) { const a = Math.max(x, X0 + 44 + Math.abs(y) * 1.1), b = Math.min(x + 268, X1); if (b > a + 20) { c.fillStyle = '#6b4a2c'; c.fillRect(a, y - 1, b - a, 2.6); c.fillStyle = '#2f3a40'; c.fillRect(a, y + 1.9, b - a, 1.1); c.fillStyle = '#9fc4d2'; for (let x = a + 5; x < b; x += 15) c.fillRect(x, y + 2.8, 1.1, 1.6); } } // the thin drip pipe along the row
    for (let x = X0 + 48 + Math.abs(y) * 1.1; x < X1; x += s * 2.5) { if ((x - X0 - 40) % 300 > 264 || (y < -50 && x > 1352 && x < 1524) || (y < -50 && x > 1560 && x < 1712)) continue; m2Tuft(c, x, y + 1, s, R() < 0.5 ? '#3f6a31' : '#4b7a38'); if (y > 0 && R() < 0.3) { c.fillStyle = '#e0452b'; c.fillRect(x - 1, y - s * 0.9, 2, 2); } }
  }
  // the houses and trees, behind the lane, to the right
  for (const [x, y, w, h, a, b] of [[1292, -80, 40, 18, '#e9e3d6', '#b9b2a4'], [1338, -83, 32, 15, '#a9adab', '#80847f'], [1736, -90, 52, 23, '#efe9dc', '#bfb8a9'], [1812, -95, 40, 18, '#e4ddcf', '#b3ac9d'], [1880, -88, 50, 22, '#a4a8a6', '#7c807c'], [1960, -92, 44, 20, '#e9e3d6', '#b9b2a4'], [1770, -70, 40, 21, '#a9adab', '#80847f']]) m2House(c, x, y, w, h, a, b, '#cfc8b8');
  for (const [x, y, s] of [[1716, -76, 11], [1790, -98, 8], [1838, -76, 11], [1910, -82, 10], [1262, -72, 8], [1363, -86, 8], [1738, -62, 10]]) m2Tree(c, x, y, s);
  // the water tower: a dark drum on four legs with braces
  { const x = 1540, y = -76; c.fillStyle = 'rgba(30,20,10,0.4)'; c.beginPath(); c.ellipse(x, y, 24, 5, 0, 0, 7); c.fill(); c.strokeStyle = '#2c2a2b'; c.lineWidth = 2.6; c.beginPath(); for (const k of [-15, -6, 6, 15]) { c.moveTo(x + k, y); c.lineTo(x + k * 0.62, y - 46); } c.moveTo(x - 14, y - 12); c.lineTo(x + 11, y - 34); c.moveTo(x + 14, y - 12); c.lineTo(x - 11, y - 34); c.stroke();
    rbFill(c, [[x - 15, y - 44], [x + 15, y - 44], [x + 15, y - 68], [x - 15, y - 68]], '#3d3a3b', 1); c.fillStyle = '#575254'; c.fillRect(x - 15, y - 62, 30, 3); c.fillRect(x - 15, y - 50, 30, 2); rbFill(c, [[x - 17, y - 68], [x + 17, y - 68], [x, y - 79]], '#2c2a2b', 1); }
  // the pump house, its pipe and the hand on its front
  { const [x, v] = M2A.pump, y = v * DY; c.strokeStyle = '#4b4a46'; c.lineWidth = 5; c.beginPath(); c.moveTo(x + 20, y - 5); c.lineTo(x + 52, y - 5); c.lineTo(x + 52, y + 12); c.stroke(); c.strokeStyle = '#8f928b'; c.lineWidth = 2.6; c.stroke();
    m2House(c, x, y, 54, 32, '#8f9390', '#6a6d6a', '#a9ada8', 0); c.fillStyle = '#3f4a52'; c.fillRect(x + 8, y - 19, 11, 19); rbMark(c, x - 12, y - 7, 17); rbFill(c, [[x - 20, y - 32], [x - 20, y - 46], [x - 14, y - 46], [x - 14, y - 32]], RBC.steelD, 0.8); rbFill(c, [[x + 4, y - 32], [x + 4, y - 38], [x + 20, y - 38], [x + 20, y - 32]], RBC.steel, 0.8); }
  // tents, crates and pickups
  m2Tent(c, 1322, -66, 13, '#c9b78d', '#a18d64'); m2Tent(c, 1420, 128, 17, '#d8c49a', '#b39c70'); m2Tent(c, 1462, 132, 15, '#c2b88e', '#978d66'); m2Tent(c, 1756, 126, 17, '#d8c49a', '#b39c70');
  m2Pickup(c, 1274, -62, '#5b86ad'); m2Pickup(c, 1560, 130, '#d98a3a'); m2Pickup(c, 1316, 126, '#6d9a5a', -1); m2Pickup(c, 1840, -58, '#5b86ad');
  for (const [x, y] of [[1502, -66], [1512, -65], [1507, -73], [1506, 130], [1517, 131]]) rbFill(c, [[x - 5, y], [x + 5, y], [x + 5, y - 8], [x - 5, y - 8]], '#a87a4a', 0.7);
}
function m2Ground(c, g, time) { // under everything on the field
  const k = clamp(Math.ceil(V.dpr * V.S0 * 2) / 2, 1, 2);
  if (!M2A.img || M2A.k !== k) { M2A.k = k; const im = M2A.img = document.createElement('canvas'); im.width = M2A.w * k; im.height = M2A.h * k; const q = im.getContext('2d'); q.setTransform(k, 0, 0, k, -M2A.u0 * k, -M2A.y0 * k); m2FarmArt(q); }
  c.drawImage(M2A.img, M2A.u0, M2A.y0, M2A.w, M2A.h);
  const x = M2A.drill[0], y = M2A.drill[1] * DY;
  if (!M2A.dr || M2A.dk !== k) { M2A.dk = k; const im = M2A.dr = document.createElement('canvas'); im.width = 110 * k; im.height = 120 * k; const q = im.getContext('2d'); q.setTransform(k, 0, 0, k, 60 * k, 104 * k); m2DrillArt(q); }
  c.drawImage(M2A.dr, x - 60, y - 104, 110, 120); c.save(); c.translate(x, y); m2DrillLive(c, g, time); c.restore();
}
// The ice drill: a homemade derrick of scrap steel and pipe, its foot at (0, 0), taller than the water tower
function m2DrillArt(c) {
  const bar = (x0, y0, x1, y1, w, col) => { c.lineCap = 'butt'; c.strokeStyle = RBC.line; c.lineWidth = w + 1.6; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); c.strokeStyle = col; c.lineWidth = w; c.stroke(); };
  const X = y => 20 + y * 0.17; // half the tower's width at height y (up is -y)
  c.fillStyle = 'rgba(30,20,10,0.4)'; c.beginPath(); c.ellipse(-2, 1, 40, 7, 0, 0, 7); c.fill();
  c.fillStyle = '#6e4a34'; marsPatch(c, 4, 2, 26, 5, mulberry(3)); // the mud round the hole
  // the pipe to the pump house
  c.strokeStyle = '#4b4a46'; c.lineWidth = 5; c.beginPath(); c.moveTo(4, -6); c.lineTo(30, -6); c.stroke(); c.strokeStyle = '#8f928b'; c.lineWidth = 2.6; c.stroke(); for (const x of [14, 25]) rbFill(c, [[x - 1.4, -9.4], [x + 1.4, -9.4], [x + 1.4, -2.6], [x - 1.4, -2.6]], RBC.steelD, 0.6);
  // far legs, then the braces, then the near legs: no two alike
  bar(-13, -5, -4, -84, 2.2, '#6d5a49'); bar(13, -5, 4, -84, 2.2, '#5d605c');
  const lv = [-14, -32, -48, -63, -76], col = ['#b06a3c', RBC.steelD, '#a5793f', RBC.steel];
  for (let i = 0; i < 4; i++) { const a = X(lv[i]), b = X(lv[i + 1]); bar(-a, lv[i], b, lv[i + 1], 1.3, col[i]); bar(a, lv[i], -b, lv[i + 1], 1.3, col[(i + 2) % 4]); bar(-b - 0.6, lv[i + 1], b + 0.6, lv[i + 1], 1.7, col[(i + 1) % 4]); }
  bar(-20, 0, -5, -86, 3, RBC.steel); bar(20, 0, 5, -86, 3, '#a5673c');
  bar(-17.4, -15, -14.4, -32, 3.4, '#a5793f'); bar(12.4, -43.5, 9.8, -58, 3.4, RBC.steel); // splints on the legs
  // the crown: a plank platform and the wheel the cable runs over
  rbFill(c, [[-9, -84], [9, -84], [9, -87], [-9, -87]], RBC.wood, 0.8); rbDisc(c, 0, -89, 3.2, RBC.steelD, 0.9); rbDisc(c, 0, -89, 1.1, RBC.line, 0);
  // the drill floor
  rbFill(c, [[-21, -12], [21, -12], [21, -15.4], [-21, -15.4]], '#9c7146', 0.9); c.fillStyle = RBC.line; for (const x of [-13, -4, 6, 14]) c.fillRect(x, -15, 0.8, 2.8);
  // the casing under it, frost on its lower half and on the near feet
  rbFill(c, [[-4.4, 0], [4.4, 0], [4.4, -12], [-4.4, -12]], RBC.steelD, 0.8);
  c.fillStyle = '#dcebee'; poly(c, [[-4, 0], [4, 0], [4, -6.4], [2.2, -8.2], [1, -5.8], [-0.8, -9.2], [-2.4, -6.4], [-4, -7.6]]); c.fill(); poly(c, [[-21.4, 0], [-18, 0], [-17, -5], [-18.4, -4], [-19.8, -7]]); c.fill(); poly(c, [[21.4, 0], [18, 0], [17.4, -4.4], [18.8, -3.6], [19.8, -6]]); c.fill(); poly(c, [[6, -8], [13, -8], [12, -5.6], [9.6, -6.8], [7.6, -5.2]]); c.fill();
  c.fillStyle = '#b4d0d8'; c.fillRect(-4, -2, 8, 2);
  // the heater: an old drum on bricks, patched, with its chimney and a hose to the hole
  c.strokeStyle = '#2b2724'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(-27, -8); c.quadraticCurveTo(-16, -2, -4, -8); c.stroke();
  rbFill(c, [[-46, 1], [-28, 1], [-28, -2], [-46, -2]], '#7d4a34', 0.7); rbFill(c, [[-46, -2], [-28, -2], [-28, -22], [-46, -22]], '#8b5a3c', 1); rbFill(c, [[-43, -6], [-35, -6.6], [-35, -14], [-43, -13.4]], RBC.steel, 0.7); rbFill(c, [[-34, -12], [-29, -12], [-29, -19], [-34, -19]], '#a5793f', 0.7); c.fillStyle = '#5d3a26'; c.fillRect(-45.4, -18, 16.8, 1.3); c.fillRect(-45.4, -4.6, 16.8, 1.3);
  rbFill(c, [[-41, -22], [-36.4, -22], [-36.4, -35], [-41, -35]], RBC.steelD, 0.8); rbFill(c, [[-42.4, -35], [-35, -35], [-35, -37.4], [-42.4, -37.4]], RBC.steelD, 0.7);
  // the rebels' hand on a sheet of tin, wired to the near side
  rbFill(c, [[-9.8, -33.6], [9.4, -34.4], [9.8, -51], [-9.4, -50.4]], RBC.cream, 0.9); rbMark(c, -0.6, -35.6, 12.6); c.fillStyle = RBC.line; for (const [x, y] of [[-8.6, -35.6], [7.6, -36.2], [-8.2, -49.4], [7.8, -49.8]]) c.fillRect(x, y, 1.2, 1.2);
  // dirty ice at its foot
  for (const [x, y, s, a, b] of [[28, 5, 6, '#c3dae0', '#8fb0ba'], [37, 7, 4.4, '#b2ccd3', '#84a3ad'], [21, 8, 3.6, '#d5e6ea', '#9bb9c2'], [-22, 7, 4, '#c3dae0', '#8fb0ba']]) { rbFill(c, [[x - s, y], [x - s * 0.9, y - s * 0.8], [x - s * 0.1, y - s * 1.35], [x + s * 0.8, y - s], [x + s * 1.1, y]], a, 0.8); c.fillStyle = b; poly(c, [[x + s * 0.1, y - 0.3], [x - s * 0.1, y - s * 1.2], [x + s * 0.75, y - s * 0.9], [x + s, y - 0.3]]); c.fill(); c.fillStyle = '#7b5a46'; c.fillRect(x - s * 0.6, y - s * 0.4, s * 0.6, 1.1); }
}
function m2DrillLive(c, g, time) { // the cable, the string that turns, the heater's steam
  const cap = g.m2.cap, q = cap ? Math.min(g.t - cap, M2A.slow) : 0, turn = ((cap || g.t) + (cap ? q - q * q / (2 * M2A.slow) : 0)) * 1.5;
  c.strokeStyle = RBC.line; c.lineWidth = 1; c.beginPath(); c.moveTo(-1.6, -86); c.lineTo(-1.6, -62); c.moveTo(1.6, -86); c.lineTo(1.6, -62); c.stroke();
  rbFill(c, [[-3.6, -56], [3.6, -56], [2.8, -63], [-2.8, -63]], '#c99a3c', 0.8); // the block it hangs from
  for (const [a, b] of [[-56, -51], [-33.6, -15.4]]) { // the string, above and below the tin sheet, its flats going round
    c.fillStyle = RBC.line; c.fillRect(-2.9, a, 5.8, b - a); c.fillStyle = '#8f928b'; c.fillRect(-2.1, a, 4.2, b - a);
    for (let i = 0; i < 3; i++) { const p = ((turn + i / 3) % 1 + 1) % 1, x = -2.1 + p * 4.2; c.fillStyle = i ? '#5d605c' : '#dfe3dc'; c.fillRect(x - 0.5, a, Math.max(0.2, 1.3 * Math.sin(p * Math.PI)), b - a); }
  }
  for (let i = 0; i < 4; i++) { const a = turn * Math.PI * 2 / 3 + i * Math.PI / 2; if (Math.sin(a) > -0.2) { c.fillStyle = RBC.line; c.fillRect(Math.cos(a) * 8 - 1.8, -18 + Math.sin(a) * 1.4, 3.6, 2.8); c.fillStyle = '#c99a3c'; c.fillRect(Math.cos(a) * 8 - 1.1, -17.4 + Math.sin(a) * 1.4, 2.2, 1.6); } } // the lugs of the turntable
  const k = cap ? clamp(1 - (g.t - cap) / M2A.steam, 0, 1) : 1; if (k <= 0) return;
  for (let i = 0; i < 4; i++) { const p = (time * 0.32 + i / 4) % 1, R = (1.6 + 4.4 * p) * (p > 0.7 ? (1 - p) / 0.3 : 1) * k; if (R < 0.5) continue; c.fillStyle = i % 2 ? '#e9ece8' : '#cfd6d4'; c.beginPath(); c.arc(-38.6 - p * p * 12 + Math.sin(i * 2.4) * p * 2, -38 - p * 22, R, 0, 7); c.fill(); c.strokeStyle = '#8b9492'; c.lineWidth = 0.6; c.stroke(); }
}
function m2Spray(c, g, time) { // one small, low sprinkler a row: two short jets
  c.lineCap = 'round';
  M2A.rows.forEach(([u, v], r) => {
    const k = 1 - m2Dry(g, r), x = u, y = v * DY; if (Math.abs(x - cam.x) > V.cw / 2 / V.S + 40) return;
    const a = (g.m2.cap ? Math.min(g.t, g.m2.cap + M2A.wait + r * M2A.each + M2A.last) : g.t) * 1.5 + r * 1.1;
    c.strokeStyle = '#3a3330'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 7); c.stroke(); c.lineWidth = 1.4; c.beginPath(); c.moveTo(x - Math.cos(a) * 3, y - 7 - Math.sin(a)); c.lineTo(x + Math.cos(a) * 3, y - 7 + Math.sin(a)); c.stroke();
    if (k <= 0.02) return;
    for (const s of [0, Math.PI]) {
      const R = 21 * k, ex = x + Math.cos(a + s) * R, ey = y + Math.sin(a + s) * R * DY, mx = (x + ex) / 2, my = (y + ey) / 2 - 7 - 8 * k;
      c.strokeStyle = '#a9cfe2'; c.lineWidth = 2 * (0.4 + 0.6 * k); c.beginPath(); c.moveTo(x, y - 7); c.quadraticCurveTo(mx, my, ex, ey); c.stroke(); c.strokeStyle = '#f4fbff'; c.lineWidth = 0.9; c.stroke();
      c.fillStyle = '#f4fbff'; for (let j = 0; j < 2; j++) { const q = (time * 1.7 + j / 2 + r * 0.3) % 1, w = 1 - q; c.fillRect(w * w * x + 2 * w * q * mx + q * q * ex, w * w * (y - 7) + 2 * w * q * my + q * q * ey + 1.5, 1.4, 1.9); }
    }
  });
  c.lineCap = 'butt';
}
// A field: a plot of tomatoes on dark soil with a standpipe on a pipe, its pennant in the holder's colour
function m2Plot(c, n, time) {
  const big = (n.r || NODE_R) >= 60, w = P(n.u, n.v), W = big ? 88 : 62, H = big ? 70 : 36, k = clamp(Math.ceil(V.dpr * V.S0 * 2) / 2, 1, 2), key = (big ? 'b' : 's') + k;
  let im = M2A.plot[key];
  if (!im) {
    im = M2A.plot[key] = document.createElement('canvas'); im.width = (W + 12) * k; im.height = (H + 20) * k; const q = im.getContext('2d'), R = mulberry(big ? 5 : 9); q.setTransform(k, 0, 0, k, (W / 2 + 6) * k, (H / 2 + 14) * k);
    q.fillStyle = '#5a3420'; q.beginPath(); q.moveTo(-W / 2, -H / 2); q.lineTo(W / 2 - 3, -H / 2 - 1); q.lineTo(W / 2 + 2, H / 2); q.lineTo(-W / 2 - 3, H / 2 + 1); q.closePath(); q.fill(); q.strokeStyle = '#3c2012'; q.lineWidth = 1.4; q.stroke();
    const n2 = big ? 6 : 4; for (let j = 0; j < n2; j++) { const y = -H / 2 + 9 + j * (H - 10) / (n2 - 1); q.fillStyle = '#74462b'; q.fillRect(-W / 2 + 2, y - 1, W - 4, 2.4); for (let x = -W / 2 + 6; x < W / 2 - 2; x += 8) { m2Tuft(q, x, y, 3.6, R() < 0.5 ? '#3f6a31' : '#558a3c'); if (R() < 0.75) { q.fillStyle = '#ef4a2c'; q.beginPath(); q.arc(x - 1.6 + R() * 3, y - 1.6 - R() * 2.6, 1.35, 0, 7); q.fill(); } } }
  }
  c.drawImage(im, w.x - W / 2 - 6, w.y - H / 2 - 14, W + 12, H + 20);
  c.save(); c.translate(w.x, w.y + 4); // the standpipe: a pipe along the ground, a riser with a tap, a red valve wheel
  c.strokeStyle = RBC.line; c.lineWidth = 4.2; c.beginPath(); c.moveTo(-20, 0); c.lineTo(20, 0); c.stroke(); c.strokeStyle = '#8f928b'; c.lineWidth = 2.6; c.stroke(); for (const x of [-15, 15]) rbFill(c, [[x - 1.2, -3], [x + 1.2, -3], [x + 1.2, 3], [x - 1.2, 3]], RBC.steelD, 0.6);
  rbFill(c, [[-2, 1.6], [2, 1.6], [2, -19], [-2, -19]], '#8f928b', 0.8); rbFill(c, [[1.8, -17], [8.6, -17], [8.6, -11], [6, -11], [6, -14], [1.8, -14]], '#8f928b', 0.7);
  rbFill(c, [[-3, 1.8], [3, 1.8], [3, -2.4], [-3, -2.4]], RBC.steelD, 0.7); c.strokeStyle = RBC.line; c.lineWidth = 3.2; c.beginPath(); c.ellipse(-0.4, -9, 5.2, 5, 0, 0, 7); c.stroke(); c.strokeStyle = '#c4452e'; c.lineWidth = 1.8; c.stroke(); c.lineWidth = 1.2; c.beginPath(); c.moveTo(-5.4, -9); c.lineTo(4.6, -9); c.moveTo(-0.4, -13.8); c.lineTo(-0.4, -4.2); c.stroke(); rbDisc(c, -0.4, -9, 1.3, RBC.steelD, 0.5);
  c.strokeStyle = RBC.line; c.lineWidth = 1.6; c.beginPath(); c.moveTo(0, -20); c.lineTo(0, -42); c.stroke();
  const q = Math.sin(time * 3 + n.u) * 1.4; rbFill(c, [[0, -42], [15, -39 + q], [0, -33]], n.owner === null ? '#efe6d2' : TEAM[n.owner].main, 0.8); c.restore();
}
// Sandbags: a low wall across the near side of a field, two bags deep and one high (v3.38), among the units: whoever stands behind one shows all but the boots
function m2Bags(list, g) {
  for (const F of g.m2.F) { const n = Math.max(3, Math.round(F.bh * 2 / 13)); for (let i = 0; i < n; i++) { const v = F.v - F.bh + (i + 0.5) * F.bh * 2 / n; list.push({ kind: 'm2', u: F.bu, v, f: m2Bag, i }); } }
  for (const p of g.m2.posts) if (p.st) list.push({ kind: 'm2', u: p.u, v: p.v, f: m2OldPost });
  const B = g.m2.barn; if (B.st) list.push({ kind: 'm2', u: B.u, v: B.v, f: m2BarnFall, k: clamp((g.t - B.t) / 1.1, 0, 1) });
  for (const [u, v, n] of M2HB) for (let i = 0; i < n; i++) list.push({ kind: 'm2', u, v: v + i * 13, f: m2Bag, i }); for (const [u, v] of M2HC) list.push({ kind: 'm2', u, v, f: m2Crate });
}
const M2HB = [[1334, -104, 4], [1462, 24, 3], [1462, 72, 3]], M2HC = [[1338, -36], [1346, -26], [1474, -100], [1724, -44], [1458, 64]]; // the home guard's sandbags [u, v, how many] and crates: scenery
function m2Crate(c, e) { const { x, y } = P(e.u, e.v); c.fillStyle = MARS.shadow; c.fillRect(x - 7, y - 1, 17, 2.6); rbFill(c, [[x - 6, y], [x + 6, y], [x + 6, y - 9.6], [x - 6, y - 9.6]], '#a87a4a', 0.8); c.strokeStyle = '#7d5834'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x - 5, y - 1.4); c.lineTo(x + 5, y - 8.4); c.moveTo(x - 5, y - 5); c.lineTo(x + 5, y - 5); c.stroke(); }
function m2Bag(c, e) {
  const w = P(e.u, e.v), o = e.i % 2 ? 2.4 : -1; c.fillStyle = 'rgba(40,14,8,0.5)'; c.fillRect(w.x - 12 + o, w.y - 1, 32, 3.4);
  const bag = (x, y, col) => { c.beginPath(); c.moveTo(x - 7.6, y - 1); c.quadraticCurveTo(x - 8.6, y - 6.4, x - 5, y - 6.6); c.lineTo(x + 5, y - 6.6); c.quadraticCurveTo(x + 8.6, y - 6.4, x + 7.6, y - 1); c.quadraticCurveTo(x, y + 1.4, x - 7.6, y - 1); c.closePath(); c.fillStyle = col; c.fill(); c.strokeStyle = '#2a1c12'; c.lineWidth = 1; c.stroke(); };
  bag(w.x + 11 - o, w.y - 0.8, '#c9b083'); bag(w.x - 3 + o, w.y + 0.6, e.i % 3 === 1 ? '#d2ba8b' : '#dcc598');
}
// A watch post: a scaffold of poles and planks, a tin roof, two rifles on top. The art box faces right like every unit's
function m2Scaffold(c, men) {
  c.strokeStyle = RBC.line; c.lineWidth = 3; c.beginPath(); for (const [a, b] of [[-14, -11], [14, 11], [-5, -4], [7, 6]]) { c.moveTo(a, 0); c.lineTo(b, -37); } c.stroke();
  c.strokeStyle = '#a87a4a'; c.lineWidth = 1.7; c.stroke(); c.strokeStyle = '#7d5834'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-13, -5); c.lineTo(11, -31); c.moveTo(13, -5); c.lineTo(-11, -31); c.moveTo(-13, -18); c.lineTo(13, -18); c.stroke();
  if (men) { const A = RBL.rbrifle[1], B = RBL.rbrifle[0]; for (const [x, L] of [[-7, A], [5, B]]) { c.save(); c.translate(x, -38); rbPerson(c, { ...L, coat: 0 }, 0, 0.2); c.translate(1.4, -13); rbArm(c, L, [[0, -0.6], [3.4, 2.6], [6.4, 1.2]], 0); rbGun(c, 0, 0, 0.95); rbArm(c, L, [[-2.2, -0.8], [-0.8, 3.2], [1.6, 1.4]]); c.restore(); } }
  rbFill(c, [[-17, -36], [17, -36], [17, -39.5], [-17, -39.5]], RBC.wood, 0.8); rbFill(c, [[-16, -39], [-1, -39], [-1, -47], [-16, -46]], '#9fa39d', 0.8); rbFill(c, [[0, -39], [16.5, -39], [16.5, -47.5], [0, -46.5]], '#b18e48', 0.8); rbMark(c, -9, -39.6, 5.6);
}
DRAW_U.rbpost = c => m2Scaffold(c, 1);
RBL.rbpost = [{}]; RB_BOX.rbpost = [-22, -72, 46, 76]; RB_STEP.rbpost = [8, 1]; UVIS.rbpost = { h: 68, w: 19 };
function m2OldPost(c, e) { // destroyed: a heap of its timber
  const w = P(e.u, e.v); c.fillStyle = MARS.shadow; c.beginPath(); c.ellipse(w.x, w.y, 22, 5, 0, 0, 7); c.fill(); c.save(); c.translate(w.x, w.y); c.scale(-US, US);
  for (const [a, x, y, l, col] of [[0.3, -8, -3, 24, '#a87a4a'], [-0.5, 4, -4, 22, '#7d5834'], [0.05, -2, -7, 26, '#a87a4a'], [-0.15, 2, -2, 30, '#8a6a48'], [0.8, 8, -6, 14, '#9fa39d']]) { c.save(); c.translate(x, y); c.rotate(a); rbFill(c, [[-l / 2, -1.5], [l / 2, -1.5], [l / 2, 1.5], [-l / 2, 1.5]], col, 0.8); c.restore(); }
  c.restore();
}
// The barn (v3.39, v3.41 bigger, across the end of the road, turned so that its doors look down it). Drawn in world units, unmirrored; (0, 0) the middle of
// its foot and the sill of its doors. Its front runs from the near corner (x 10) back to the left, its long side back to the right: both are drawn straight
// and then sheared (M2BN.f, M2BN.s). D: 0 whole, 1 battered, 2 about to fall
const M2BN = { k: 1.3, f: 0.28, s: -0.22, y: 8.7, men: [[-15, -68.4], [-2.4, -57.4]] }; // men: where the two on the roof lie, in the barn's own units
const m2BarnStep = e => e.hp > e.maxHp * 0.66 ? 0 : e.hp > e.maxHp * 0.33 ? 1 : 2;
// Where the barn meets the ground, seen from the front: [x, y] of its left, near and right corner, in world units
const m2BarnFoot = (() => { const q = (x, k, d) => [x * M2BN.k, (d + k * (x - 10) + M2BN.y) * M2BN.k]; return [q(-52, M2BN.f, 0), q(10, 0, 0), q(53, M2BN.s, -5)]; })();
// Does whoever stands at (x, y) from its foot stand before its walls? If not, the barn hides them: they come out of its doors, or round it
const m2Before = (x, y) => { const [a, b, c] = m2BarnFoot, q = x < b[0] ? a : c; return y > b[1] + (q[1] - b[1]) * clamp((x - b[0]) / (q[0] - b[0]), 0, 1.4); };
function m2Prone(c, x, y, L, r) { // a Rifleman on his belly on the roof, his rifle over its edge; (x, y) his chest at the edge, r the kick
  c.save(); c.translate(x, y); c.scale(-1.15, 1.15); c.save(); c.rotate(0.3);
  rbLimb(c, [[-7, -1], [-12.4, -3.4], [-18.4, -2.2]], 2.3, shadeRb(L.legs)); rbLimb(c, [[-7, -0.6], [-13, 0.4], [-19, 1]], 2.5, L.legs); rbFill(c, [[-21.6, -0.6], [-18.6, -0.8], [-18.4, 2.2], [-21.4, 2.4]], RBC.boot, 0.5); rbFill(c, [[-21, -3.8], [-18, -3.6], [-18, -1], [-20.8, -1]], RBC.boot, 0.5);
  rbFill(c, [[-8.6, -2.6], [-1, -4.6], [2, -3.2], [1.6, 0.6], [-8.4, 1.4]], L.top, 0.8); rbFill(c, [[-4.8, -3.8], [-2.8, -4.3], [-2.4, 0.8], [-4.4, 1]], RBRUST, 0.5); c.restore();
  c.translate(1.6 - r, -2.4); rbArm(c, L, [[-1, 1], [3.4, 3.4], [7, 1]], 0); rbGun(c, 1, 0.6, 1.05); rbArm(c, L, [[-2.4, 1], [-0.4, 4.2], [3, 1.8]]); rbHead(c, L, 0.6, -0.4); c.restore();
}
function m2BarnArt(c, D, men = 0) {
  const W = '#9b6a44', WD = '#7b5234', T = '#98a19f', TD = '#727b7a', R = '#a9713f', hole = '#231a15', lw = 0.9;
  const planks = (x0, x1, y0, y1, n, col) => { c.strokeStyle = col; c.lineWidth = 0.8; c.beginPath(); for (let i = 1; i < n; i++) { const x = x0 + (x1 - x0) * i / n; c.moveTo(x, y0); c.lineTo(x, y1); } c.stroke(); };
  const turn = (k, f) => { c.save(); c.transform(1, k, 0, 1, 0, -10 * k); f(); c.restore(); }; // a wall that runs back from the near corner
  c.save(); c.scale(M2BN.k, M2BN.k); c.translate(0, M2BN.y);
  c.fillStyle = 'rgba(30,20,10,0.42)'; poly(c, [[-54, -16], [10, 2.6], [70, -14], [60, -24]]); c.fill();
  turn(M2BN.s, () => { // the long side to the right
    rbFill(c, [[10, 0], [53, -5], [53, -35], [10, -32]], WD, lw); c.strokeStyle = '#5f3f28'; c.lineWidth = 0.8; c.beginPath(); for (let i = 1; i < 8; i++) { const x = 10 + i * 5.4; c.moveTo(x, -i * 0.62); c.lineTo(x, -32 - i * 0.37); } c.stroke();
    rbFill(c, [[17, -3], [30, -4.4], [30, -22], [17, -21]], T, 0.8); rbFill(c, [[35, -12], [47, -13], [47, -26], [35, -25]], R, 0.8); // sheet metal over the gaps
  });
  // the roof: two slopes of tin; its lines run back with the long side: a from the front's edge (0 the eave, 1 the knuckle, 2 the ridge), b to the back
  const E = [[13, -30.2], [6, -50.1], [-21, -73.7]], roof = (a, b) => { const i = Math.min(1, Math.floor(a)), f = a - i; return [E[i][0] + (E[i + 1][0] - E[i][0]) * f + 43 * b, E[i][1] + (E[i + 1][1] - E[i][1]) * f - 14.5 * b]; }, sheet = (l, col, w = 0.7) => rbFill(c, l.map(([a, b]) => roof(a, b)), col, w);
  sheet([[0, 0], [1, 0], [1, 1], [0, 1]], T, lw); sheet([[1, 0], [2, 0], [2, 1], [1, 1]], '#b3bab6', lw);
  sheet([[0.08, 0.3], [0.95, 0.36], [0.95, 0.66], [0.08, 0.6]], R); sheet([[1.16, 0.56], [1.8, 0.56], [1.8, 0.86], [1.16, 0.86]], '#8a5a33');
  c.strokeStyle = TD; c.lineWidth = 0.7; c.beginPath(); for (let i = 1; i < 7; i++) for (const [a, b] of [[0, 1], [1, 2]]) { c.moveTo(...roof(a, i / 7)); c.lineTo(...roof(b, i / 7)); } c.stroke();
  turn(M2BN.f, () => { // the front: a gambrel gable of planks
    rbFill(c, [[-52, 0], [10, 0], [10, -32], [6, -49], [-21, -65], [-48, -49], [-52, -32]], W, 1.1); planks(-52, 10, -1, -32, 13, WD); c.strokeStyle = WD; c.beginPath(); for (let i = -3; i <= 3; i++) { const x = -21 + i * 7.6; c.moveTo(x, -33); c.lineTo(x, -62 + Math.abs(i) * 4.4); } c.stroke();
    rbFill(c, [[-55, -31], [-50, -50], [-21, -68], [8, -50], [13, -31], [9.6, -31], [5.4, -48], [-21, -64], [-47.4, -48], [-51.6, -31]], '#8d9592', 0.9); // the edge of the roof
    rbFill(c, [[-50, -2], [-43, -2], [-43, -16], [-50, -15]], T, 0.8); rbFill(c, [[1, -14], [9, -14.6], [9, -28], [1, -27]], R, 0.8);
    // the wide doorway: dark, hay and a workbench inside, both doors standing open
    rbFill(c, [[-38, 0], [-4, 0], [-4, -30], [-38, -30]], hole, 1); rbFill(c, [[-20, 0], [-5, 0], [-5, -9], [-9, -13], [-17, -11.4]], RBC.strawD, 0.7); c.fillStyle = '#4b3a2e'; c.fillRect(-37, -20, 32, 1.6);
    const door = (x, d, k) => { rbFill(c, [[x, 0], [x + 12 * d, k], [x + 12 * d, k - 28], [x, -30]], '#b07a4c', 0.9); c.strokeStyle = RBC.cream; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x + 1.4 * d, -1.4 + k * 0.1); c.lineTo(x + 10.8 * d, k - 26); c.moveTo(x + 1.4 * d, -28); c.lineTo(x + 10.8 * d, k - 2); c.stroke(); };
    door(-38, -1, 7); if (D < 2) door(-4, 1, 3.4); else { rbFill(c, [[-2, 6], [20, 8], [24, 4], [2, 2]], '#b07a4c', 0.9); }
    // the rust hand over the door
    rbFill(c, [[-30.5, -33], [-11.5, -33], [-11.5, -51.5], [-30.5, -51.5]], RBC.cream, 0.9); rbMark(c, -22, -34.8, 14.4);
    if (D) { // step 1: holes shot through it, planks gone
      for (const P0 of [[[-49, -20], [-42, -22], [-43, -29], [-48, -30]], [[3, -3], [8, -4], [8, -11], [4, -12]], [[-8, -52], [-1, -50], [-3, -44], [-9, -45]]]) rbFill(c, P0, hole, 0.8);
      c.strokeStyle = RBC.wood; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-46, -20.6); c.lineTo(-44.4, -29); c.moveTo(-6, -51); c.lineTo(-4, -44.4); c.stroke(); rbFill(c, [[-56, 3], [-44, 5], [-43, 3], [-55, 1]], WD, 0.7);
    }
    if (D > 1) { c.fillStyle = '#3a2a20'; poly(c, [[-37, -31], [-31.4, -33], [-32, -45], [-36, -50], [-40, -40]]); c.fill(); poly(c, [[-10, -32], [-3, -32], [0, -44], [-6, -50], [-10.6, -42]]); c.fill(); }
  });
  if (D) { sheet([[1.3, 0.2], [1.62, 0.16], [1.7, 0.4], [1.24, 0.44]], hole, 0.8); c.strokeStyle = RBC.wood; c.lineWidth = 1.6; c.beginPath(); c.moveTo(...roof(1.24, 0.34)); c.lineTo(...roof(1.68, 0.26)); c.stroke(); turn(M2BN.s, () => { rbFill(c, [[40, -16], [50, -18], [48, -28], [42, -27]], hole, 0.8); rbFill(c, [[30, 1], [44, -1], [45, 1], [31, 3]], T, 0.7); }); }
  if (D > 1) { // step 2: the roof broken in, the corner down, scorched
    sheet([[0.2, 0.3], [0.5, 0.42], [1, 0.34], [1.5, 0.5], [1.8, 0.48], [1.7, 0.7], [1.88, 0.86], [1.3, 0.92], [0.9, 0.84], [0.5, 0.9], [0.3, 0.7]], hole, 1);
    c.strokeStyle = RBC.wood; c.lineWidth = 2; c.beginPath(); for (const [a, b] of [[[0.3, 0.42], [1.7, 0.56]], [[0.3, 0.64], [1.8, 0.78]], [[1, 0.36], [1, 0.9]]]) { c.moveTo(...roof(...a)); c.lineTo(...roof(...b)); } c.stroke();
    turn(M2BN.s, () => { rbFill(c, [[36, -3.6], [53, -5], [54, -20], [46, -30], [40, -18]], hole, 0.9); rbFill(c, [[38, 0], [58, 2], [60, -2], [41, -5]], WD, 0.8); });
  }
  if (men) M2BN.men.forEach(([x, y], i) => m2Prone(c, x, y, { ...RBL.rbrifle[i ? 0 : 1], coat: 0 }, 0)); // v3.41: its defence
  turn(M2BN.s, () => { rbWheel(c, 27, -4, 8.4, '#d0ad68', 0.3, 11); rbFill(c, [[38, 4], [52, 4], [52, -5], [47, -7], [38, -6]], '#c75a40', 0.8); c.fillStyle = RBC.line; for (let i = 0; i < 4; i++) c.fillRect(40 + i * 2.2, -4, 1, 6); }); // tractor parts outside
  c.restore();
}
DRAW_U.rbbarn = (c, T, u) => { c.save(); c.scale(-1 / US, 1 / US); m2BarnArt(c, u.rbD || 0, 1); c.restore(); };
RBL.rbbarn = [{}]; RB_BOX.rbbarn = [-74, -86, 142, 106]; RB_STEP.rbbarn = [8, 1]; UVIS.rbbarn = { h: 70, w: 30 };
function m2BarnFall(c, e) { // it goes down within a second; the heap stays
  const w = P(e.u, e.v), k = e.k; c.fillStyle = MARS.shadow; c.beginPath(); c.ellipse(w.x, w.y, 78, 12, 0, 0, 7); c.fill(); c.save(); c.translate(w.x, w.y);
  if (k < 1) { c.save(); c.translate(Math.sin(k * 40) * 1.6 * (1 - k), 0); c.transform(1 + 0.12 * k, 0, 0.25 * k, 1 - 0.78 * k * k, 0, 0); m2BarnArt(c, 2); c.restore(); }
  if (k > 0.55) {
    c.scale(M2BN.k, M2BN.k);
    rbFill(c, [[-54, 3], [-40, -8], [-16, -15], [6, -18], [30, -13], [52, -4], [58, 4], [20, 8], [-30, 8]], '#4a3526', 0.9);
    for (const [x, y, a, l, h, col] of [[-30, -8, -0.3, 44, 4, '#9b6a44'], [14, -12, 0.25, 50, 4, '#7b5234'], [-8, -14, -0.75, 30, 3.4, '#8a5a33'], [34, -8, 0.5, 34, 3.4, '#9b6a44'], [-36, 1, 0.12, 34, 4, '#7b5234'], [4, -2, -0.1, 58, 4, '#a87a4a'], [24, -16, -1.1, 22, 3, '#8a5a33'], [-20, -16, 1.2, 20, 3, '#9b6a44']]) { c.save(); c.translate(x, y); c.rotate(a); rbFill(c, [[-l / 2, -h / 2], [l / 2, -h / 2], [l / 2, h / 2], [-l / 2, h / 2]], col, 0.9); c.restore(); }
    rbFill(c, [[6, -16], [30, -19], [38, -9], [13, -5]], '#98a19f', 0.9); rbFill(c, [[-46, -4], [-26, -10], [-20, -2], [-40, 4]], '#a9713f', 0.9); rbFill(c, [[30, 2], [50, -3], [54, 3], [36, 7]], '#b3bab6', 0.9);
    c.save(); c.translate(-4, 1); c.rotate(-0.2); rbFill(c, [[-9, 4], [9, 4], [9, -9], [-9, -9]], RBC.cream, 0.9); rbMark(c, -1, 2.6, 11); c.restore(); rbWheel(c, 27, 0, 8.4, '#d0ad68', 0.3, 11);
  }
  c.restore();
}
// v3.41: back to front round the barn: whoever is before its walls is drawn over it, whoever isn't is hidden by it (e.v alone can't tell)
function m2Order(g) {
  const B = g.m2.barn; if (B.st) return (a, b) => (a.v - b.v) || (a.u - b.u);
  const key = e => { if (e.type === 'rbbarn' || Math.abs(e.u - B.u) > 80) return e.v; return m2Before(e.u - B.u, (e.v - B.v) * DY) ? Math.max(e.v, B.v + 0.5 + e.v * 1e-3) : Math.min(e.v, B.v - 0.5 + e.v * 1e-3); };
  return (a, b) => (key(a) - key(b)) || (a.u - b.u);
}
// Drawing only: a raid comes out at the edge of the map, beside the barn, and who runs home is gone a little before it. Here the first walk round its
// corner and the others in at its doors: their places for this frame, put back after it (render)
function m2Round(g) {
  const B = g.m2.barn, out = []; if (B.st) return out;
  for (const e of g.ents) {
    if (e.side !== 1 || e.kind !== 'u' || e.m2h || e.hp <= 0 || e.type === 'rbbarn' || e.type === 'rbpost') continue;
    if (e.m2r && e.u > B.u + 16 && e.v > -70) { out.push([e, e.u, e.v]); e.v += (-70 - e.v) * clamp((e.u - B.u - 16) / 44, 0, 1); }
    else if (e.m2x && e.u > M2.farm - 70) { out.push([e, e.u, e.v]); const k = clamp((e.u - M2.farm + 70) / 70, 0, 1); e.v += (B.v - 8 - e.v) * k; e.u += 36 * k; }
  }
  return out;
}
// Over everything: the barn's own health bar, and the flat mark over it while it is the goal
function m2Over(c, g, time) {
  const B = g.m2.barn; if (B.st || g.m2.won) return; const e = g.ents.find(x => x.id === B.id); if (!e) return;
  const goal = m2Goal(g) === 3, w = P(B.u, B.v), y = w.y - 111, x = w.x - 18;
  if (goal || e.hp < e.maxHp) bar(c, x, y, 84, e.hp / e.maxHp, 5, lostF(e));
  if (!goal) return;
  const q = y - 9 - 3 * Math.abs(Math.sin(time * 2.6)); // a broad arrow, pointing at it
  poly(c, [[x, q], [x - 12, q - 12], [x - 5, q - 12], [x - 5, q - 23], [x + 5, q - 23], [x + 5, q - 12], [x + 12, q - 12]]); c.fillStyle = '#ffd34d'; c.fill(); c.strokeStyle = RBC.line; c.lineWidth = 2; c.lineJoin = 'round'; c.stroke();
}
// The arrow that bobs over the Barracks he could upgrade (v3.41, src/ui/mission2.js: M2V.bar)
function m2Arrow(c, b, time) { const x = P(b.u, b.v).x, q = Math.max(bTop(b) - 20, (V.ft - V.A) / V.S + YB() + 40 / V.S) - 4 * Math.abs(Math.sin(time * 3.2)); poly(c, [[x, q], [x - 10, q - 10], [x - 4, q - 10], [x - 4, q - 20], [x + 4, q - 20], [x + 4, q - 10], [x + 10, q - 10]]); c.fillStyle = '#ffd34d'; c.fill(); c.strokeStyle = RBC.line; c.lineWidth = 1.8; c.lineJoin = 'round'; c.stroke(); }
// The minimap: the farm's green, the drill and the barn
function m2Mini(c, mx, h) { c.fillStyle = '#5e8a3c'; c.fillRect(mx(M2A.u0 + 14), 2, mx(UMAX) - mx(M2A.u0 + 14), h - 4); c.fillStyle = '#e6cda8'; c.fillRect(mx(M2A.u0 + 14), h / 2 - 1, mx(UMAX) - mx(M2A.u0 + 14), 2);
  const d = mx(M2A.drill[0]); c.fillStyle = '#e4f1f4'; c.fillRect(d - 1, 3, 2, 7); c.fillStyle = RBC.line; c.fillRect(d - 2.5, 9, 5, 1.6);
  const B = game && game.m2 && game.m2.barn; if (B) { const x = mx(B.u); if (m2Goal(game) === 3) { const r = 5 + 2.5 * (0.5 + 0.5 * Math.sin(performance.now() / 190)); c.fillStyle = '#ffd34d'; c.fillRect(x - r, 6.5 - r, 2 * r, 2 * r); } // v3.41: the goal
    c.fillStyle = RBC.line; c.fillRect(x - 3.5, 3.5, 7, 6); c.fillStyle = B.st ? '#7b5234' : '#ffb47e'; c.fillRect(x - 2.5, 4.5, 5, 4); } }
