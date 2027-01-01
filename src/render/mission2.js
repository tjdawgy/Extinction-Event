/* ---------- Campaign mission 2's field (v3.36): the farm where Classic's right-hand base would stand ----------
   Scenery only, after the last picture of "They're Here": a low green field with rows of plants, the gray pump house with the rust hand, the
   dark water tower, white and gray houses with round trees, tents and pickups. Everything that never moves is drawn once into one image
   (m2Ground); the sprinklers turn, and stop row by row once the well is capped (g.m2.cap). The nodes are tomato plots with a hand pump.
   Flat crisp shapes, no glow. Only a game with g.m2 draws any of it. */
const M2A = {
  u0: 1176, y0: -152, w: 1050, h: 330, // the farm's image, in world units
  pump: [1462, -150], // the pump house (its front's middle): where "Cap the well" sits
  // the sprinklers: [u, v], row by row; a row stops M2A.each s after the one before
  rows: [[[1268, -140], [1368, -146], [1560, -146], [1660, -146]], [[1236, -92], [1420, -96], [1610, -94]], [[1300, 92], [1480, 96], [1660, 92]], [[1250, 140], [1390, 146], [1540, 144], [1690, 146]], [[1320, 196], [1470, 200], [1620, 198]]],
  each: 1.1, last: 1.4, // 5 rows: silent after about 6 s
  img: null, k: 0, plot: {},
};
const m2Dry = (g, r) => g.m2.cap ? clamp((g.t - g.m2.cap - r * M2A.each) / M2A.last, 0, 1) : 0; // how far row r has run dry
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
  const line = (off, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (let x = M2A.u0; x <= X1; x += 20) { const y = 4 * Math.sin(x * 0.004) + 2 * Math.sin(x * 0.013 + 1) + off; x > M2A.u0 ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); };
  line(0, 19, '#dcb892'); line(-4, 1.6, MARS.rut); line(4, 1.6, MARS.rut);
  // rows of plants, far and near
  for (const y of [-112, -104, -60, 58, 66, 78, 88, 104, 112]) {
    const s = 3.2 + (y + 120) / 240 * 2.4; c.fillStyle = '#6b4a2c';
    for (let x = X0 + 40; x < X1; x += 300) { const a = Math.max(x, X0 + 44 + Math.abs(y) * 1.1), b = Math.min(x + 268, X1); if (b > a + 20) c.fillRect(a, y - 1, b - a, 2.6); }
    for (let x = X0 + 48 + Math.abs(y) * 1.1; x < X1; x += s * 2.5) { if ((x - X0 - 40) % 300 > 264 || (y < -50 && Math.abs(x - M2A.pump[0]) < 62)) continue; m2Tuft(c, x, y + 1, s, R() < 0.5 ? '#3f6a31' : '#4b7a38'); if (y > 0 && R() < 0.3) { c.fillStyle = '#e0452b'; c.fillRect(x - 1, y - s * 0.9, 2, 2); } }
  }
  // the houses and trees, behind the lane, to the right
  for (const [x, y, w, h, a, b] of [[1610, -92, 44, 20, '#e9e3d6', '#b9b2a4'], [1672, -97, 36, 17, '#a9adab', '#80847f'], [1736, -90, 52, 23, '#efe9dc', '#bfb8a9'], [1812, -95, 40, 18, '#e4ddcf', '#b3ac9d'], [1880, -88, 50, 22, '#a4a8a6', '#7c807c'], [1960, -92, 44, 20, '#e9e3d6', '#b9b2a4'], [1770, -70, 40, 21, '#a9adab', '#80847f'], [1690, -71, 44, 22, '#efe9dc', '#bfb8a9']]) m2House(c, x, y, w, h, a, b, '#cfc8b8');
  for (const [x, y, s] of [[1582, -84, 9], [1645, -80, 10], [1716, -76, 11], [1790, -98, 8], [1838, -76, 11], [1910, -82, 10], [1396, -103, 7], [1352, -104, 7], [1738, -62, 10]]) m2Tree(c, x, y, s);
  // the water tower: a dark drum on four legs with braces
  { const x = 1540, y = -76; c.fillStyle = 'rgba(30,20,10,0.4)'; c.beginPath(); c.ellipse(x, y, 24, 5, 0, 0, 7); c.fill(); c.strokeStyle = '#2c2a2b'; c.lineWidth = 2.6; c.beginPath(); for (const k of [-15, -6, 6, 15]) { c.moveTo(x + k, y); c.lineTo(x + k * 0.62, y - 46); } c.moveTo(x - 14, y - 12); c.lineTo(x + 11, y - 34); c.moveTo(x + 14, y - 12); c.lineTo(x - 11, y - 34); c.stroke();
    rbFill(c, [[x - 15, y - 44], [x + 15, y - 44], [x + 15, y - 68], [x - 15, y - 68]], '#3d3a3b', 1); c.fillStyle = '#575254'; c.fillRect(x - 15, y - 62, 30, 3); c.fillRect(x - 15, y - 50, 30, 2); rbFill(c, [[x - 17, y - 68], [x + 17, y - 68], [x, y - 79]], '#2c2a2b', 1); }
  // the pump house, its pipe and the hand on its front
  { const [x, v] = M2A.pump, y = v * DY; c.strokeStyle = '#4b4a46'; c.lineWidth = 5; c.beginPath(); c.moveTo(x + 20, y - 5); c.lineTo(x + 52, y - 5); c.lineTo(x + 52, y + 12); c.stroke(); c.strokeStyle = '#8f928b'; c.lineWidth = 2.6; c.stroke();
    m2House(c, x, y, 54, 32, '#8f9390', '#6a6d6a', '#a9ada8', 0); c.fillStyle = '#3f4a52'; c.fillRect(x + 8, y - 19, 11, 19); rbMark(c, x - 12, y - 7, 17); rbFill(c, [[x - 20, y - 32], [x - 20, y - 46], [x - 14, y - 46], [x - 14, y - 32]], RBC.steelD, 0.8); rbFill(c, [[x + 4, y - 32], [x + 4, y - 38], [x + 20, y - 38], [x + 20, y - 32]], RBC.steel, 0.8); }
  // tents, crates and pickups
  m2Tent(c, 1330, -74, 15, '#d8c49a', '#b39c70'); m2Tent(c, 1364, -71, 13, '#c9b78d', '#a18d64'); m2Tent(c, 1600, -62, 15, '#d8c49a', '#b39c70'); m2Tent(c, 1420, 128, 17, '#d8c49a', '#b39c70'); m2Tent(c, 1462, 132, 15, '#c2b88e', '#978d66'); m2Tent(c, 1756, 126, 17, '#d8c49a', '#b39c70');
  m2Pickup(c, 1290, -72, '#5b86ad'); m2Pickup(c, 1650, -60, '#d98a3a', -1); m2Pickup(c, 1560, 130, '#d98a3a'); m2Pickup(c, 1316, 126, '#6d9a5a', -1); m2Pickup(c, 1840, -58, '#5b86ad');
  for (const [x, y] of [[1404, -66], [1414, -65], [1409, -73], [1506, 130], [1517, 131]]) rbFill(c, [[x - 5, y], [x + 5, y], [x + 5, y - 8], [x - 5, y - 8]], '#a87a4a', 0.7);
}
function m2Ground(c, g, time) { // under everything on the field
  const k = clamp(Math.ceil(V.dpr * V.S0 * 2) / 2, 1, 2);
  if (!M2A.img || M2A.k !== k) { M2A.k = k; const im = M2A.img = document.createElement('canvas'); im.width = M2A.w * k; im.height = M2A.h * k; const q = im.getContext('2d'); q.setTransform(k, 0, 0, k, -M2A.u0 * k, -M2A.y0 * k); m2FarmArt(q); }
  c.drawImage(M2A.img, M2A.u0, M2A.y0, M2A.w, M2A.h);
}
function m2Spray(c, g, time) { // the turning jets: two arcs a head, white-blue, each with a few drops
  c.lineCap = 'round';
  M2A.rows.forEach((row, r) => row.forEach(([u, v], i) => {
    const k = 1 - m2Dry(g, r), x = u, y = v * DY; if (Math.abs(x - cam.x) > V.cw / 2 / V.S + 70) return;
    c.strokeStyle = '#3a3330'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 11); c.stroke(); c.lineWidth = 1.6; c.beginPath(); const a = (g.m2.cap ? Math.min(g.t, g.m2.cap + r * M2A.each + M2A.last) : g.t) * 1.5 + i * 1.3 + r * 0.8; c.moveTo(x - Math.cos(a) * 4, y - 11 - Math.sin(a) * 1.5); c.lineTo(x + Math.cos(a) * 4, y - 11 + Math.sin(a) * 1.5); c.stroke();
    if (k <= 0.02) return;
    for (const s of [0, Math.PI]) {
      const R = 46 * k, ex = x + Math.cos(a + s) * R, ey = y + Math.sin(a + s) * R * DY, mx = (x + ex) / 2, my = (y + ey) / 2 - 11 - 26 * k;
      c.strokeStyle = '#a9cfe2'; c.lineWidth = 3.4 * (0.4 + 0.6 * k); c.beginPath(); c.moveTo(x, y - 11); c.quadraticCurveTo(mx, my, ex, ey); c.stroke(); c.strokeStyle = '#f4fbff'; c.lineWidth = 1.5; c.stroke();
      c.fillStyle = '#f4fbff'; for (let j = 0; j < 4; j++) { const q = (time * 1.7 + j / 4 + i * 0.3) % 1, w = 1 - q, px = w * w * x + 2 * w * q * mx + q * q * ex, py = w * w * (y - 11) + 2 * w * q * my + q * q * ey; c.fillRect(px + Math.sin(j * 3) * 3, py + 3 + q * 3, 1.8, 2.6); }
    }
  }));
  c.lineCap = 'butt';
}
// A field: a plot of tomatoes on dark soil with a hand pump, its pennant in the holder's colour
function m2Plot(c, n, time) {
  const big = (n.r || NODE_R) >= 60, w = P(n.u, n.v), W = big ? 88 : 62, H = big ? 70 : 36, k = clamp(Math.ceil(V.dpr * V.S0 * 2) / 2, 1, 2), key = (big ? 'b' : 's') + k;
  let im = M2A.plot[key];
  if (!im) {
    im = M2A.plot[key] = document.createElement('canvas'); im.width = (W + 12) * k; im.height = (H + 20) * k; const q = im.getContext('2d'), R = mulberry(big ? 5 : 9); q.setTransform(k, 0, 0, k, (W / 2 + 6) * k, (H / 2 + 14) * k);
    q.fillStyle = '#5a3420'; q.beginPath(); q.moveTo(-W / 2, -H / 2); q.lineTo(W / 2 - 3, -H / 2 - 1); q.lineTo(W / 2 + 2, H / 2); q.lineTo(-W / 2 - 3, H / 2 + 1); q.closePath(); q.fill(); q.strokeStyle = '#3c2012'; q.lineWidth = 1.4; q.stroke();
    const n2 = big ? 6 : 4; for (let j = 0; j < n2; j++) { const y = -H / 2 + 9 + j * (H - 10) / (n2 - 1); q.fillStyle = '#74462b'; q.fillRect(-W / 2 + 2, y - 1, W - 4, 2.4); for (let x = -W / 2 + 6; x < W / 2 - 2; x += 8) { m2Tuft(q, x, y, 3.6, R() < 0.5 ? '#3f6a31' : '#558a3c'); if (R() < 0.75) { q.fillStyle = '#ef4a2c'; q.beginPath(); q.arc(x - 1.6 + R() * 3, y - 1.6 - R() * 2.6, 1.35, 0, 7); q.fill(); } } }
  }
  c.drawImage(im, w.x - W / 2 - 6, w.y - H / 2 - 14, W + 12, H + 20);
  c.save(); c.translate(w.x, w.y + 4); // the pump
  rbFill(c, [[-9, 0], [9, 0], [7, -4], [-7, -4]], '#9b9a90', 0.8); rbFill(c, [[-3, -3], [3, -3], [2.4, -20], [-2.4, -20]], '#4f7f8c', 0.8); rbFill(c, [[2, -14], [10, -14], [10, -9], [7.6, -9], [7.6, -11.6], [2, -11.6]], '#4f7f8c', 0.7); rbLimb(c, [[-1, -20], [-6, -24], [-13, -18]], 1.6, '#3a5a63');
  c.strokeStyle = RBC.line; c.lineWidth = 1.6; c.beginPath(); c.moveTo(0, -20); c.lineTo(0, -42); c.stroke();
  const q = Math.sin(time * 3 + n.u) * 1.4; rbFill(c, [[0, -42], [15, -39 + q], [0, -33]], n.owner === null ? '#efe6d2' : TEAM[n.owner].main, 0.8); c.restore();
}
// Sandbags: a low wall across the near side of a field, two bags deep and one high (v3.38), among the units: whoever stands behind one shows all but the boots
function m2Bags(list, g) {
  for (const F of g.m2.F) { const n = Math.max(3, Math.round(F.bh * 2 / 13)); for (let i = 0; i < n; i++) { const v = F.v - F.bh + (i + 0.5) * F.bh * 2 / n; list.push({ kind: 'm2', u: F.bu, v, f: m2Bag, i }); } }
  for (const p of g.m2.posts) if (p.st) list.push({ kind: 'm2', u: p.u, v: p.v, f: m2OldPost, i: p.st });
}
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
function m2OldPost(c, e) { // destroyed: a heap of its timber; left empty: the scaffold alone
  const w = P(e.u, e.v); c.fillStyle = MARS.shadow; c.beginPath(); c.ellipse(w.x, w.y, 22, 5, 0, 0, 7); c.fill(); c.save(); c.translate(w.x, w.y); c.scale(-US, US);
  if (e.i === 2) m2Scaffold(c, 0);
  else for (const [a, x, y, l, col] of [[0.3, -8, -3, 24, '#a87a4a'], [-0.5, 4, -4, 22, '#7d5834'], [0.05, -2, -7, 26, '#a87a4a'], [-0.15, 2, -2, 30, '#8a6a48'], [0.8, 8, -6, 14, '#9fa39d']]) { c.save(); c.translate(x, y); c.rotate(a); rbFill(c, [[-l / 2, -1.5], [l / 2, -1.5], [l / 2, 1.5], [-l / 2, 1.5]], col, 0.8); c.restore(); }
  c.restore();
}
// The minimap: the farm's green, and the pipe's spot
function m2Mini(c, mx, h) { c.fillStyle = '#5e8a3c'; c.fillRect(mx(M2A.u0 + 14), 2, mx(UMAX) - mx(M2A.u0 + 14), h - 4); c.fillStyle = '#e6cda8'; c.fillRect(mx(M2A.u0 + 14), h / 2 - 1, mx(UMAX) - mx(M2A.u0 + 14), 2); }
