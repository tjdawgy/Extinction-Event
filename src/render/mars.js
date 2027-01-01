/* ---------- Classic: Mars by day (v3.35) ----------
   Looks only, on every Classic field (matches, the tutorial, the Test Range, campaign mission 2): the last picture of "They're Here"
   (ground-assault/CAMPAIGN.md, "The last picture"): flat bands of pale sky with thin clouds, red desert, the ridge behind the left base,
   two flat-topped mesas on the right, one pale dirt road down the lane. Flat crisp shapes only. The strip where armies meet (LANE_V deep)
   is paler and dustier than any unit; what is drawn on it gets a dark edge here (marsUnder), never another team colour.
   The ground is baked into groundCache, the sky into SKY.bg, the ridge and mesas are a few dozen flat polygons a frame. */
const marsOn = () => MAP.id === 'classic';
const MARS = {
  sky: [[0.34, '#b0c2cc'], [0.62, '#c9d0d2'], [0.84, '#e5dfd5'], [1.01, '#d3d4d0']], cloud: '#eae4d9', cloudLow: '#f0ece4',
  ground: '#bf613c', far: '#c9896e', far2: '#c47a5a', dark: '#a94f30', light: '#ca6f48', strip: '#d79b78', stripIn: '#dfab8a', road: '#edcba9', rut: '#b9805f',
  ink: 'rgba(44,14,8,', shadow: 'rgba(38,12,6,0.62)', shadowAir: 'rgba(38,12,6,0.4)',
  creep: 'rgba(78,34,72,0.74)', field: 'rgba(132,196,224,0.34)',
  fog: { grey: [124, 88, 68, 0.56], dark: [116, 80, 60, 1] },
};
const marsInk = a => MARS.ink + a + ')';
function marsSky(c, cw, ch, hy, x0 = 0) {
  const H = Math.max(hy, 10);
  c.fillStyle = MARS.ground; c.fillRect(0, Math.max(0, hy) - 1, cw, ch);
  let a = 0; // the bands bow a little, as in the picture (lowest in the middle)
  for (let i = MARS.sky.length - 1; i >= 0; i--) { // from the horizon up, each band laid over the one under it
    const k = MARS.sky[i][0], y = H * k, d = i < MARS.sky.length - 1 ? H * 0.06 : 0;
    c.fillStyle = MARS.sky[i][1]; c.beginPath(); c.moveTo(0, 0); c.lineTo(cw, 0); c.lineTo(cw, y - d); c.quadraticCurveTo(cw / 2, y + d, 0, y - d); c.closePath(); c.fill(); a = i;
  }
  const R = mulberry(41); // thin flat clouds: pointed at both ends, longer and thinner toward the horizon
  for (let i = 0; i < 34; i++) {
    const k = 0.04 + 0.72 * R(), y = H * k, w = (18 + R() * 90) * (cw / 844) * (1.2 - 0.5 * k), h = Math.max(1, (1.4 + R() * 4.2) * (1.15 - k) * clamp(H / 90, 0.5, 2.4)), x = R() * (cw + 120) - 60, s = (R() - 0.5) * h;
    c.fillStyle = k > 0.6 ? MARS.cloudLow : MARS.cloud;
    c.beginPath(); c.moveTo(x - w, y + s); c.bezierCurveTo(x - w * 0.6, y - h, x - w * 0.1, y - h * 0.5, x + w * 0.2, y - h * 0.9); c.quadraticCurveTo(x + w * 0.7, y - h * 0.8, x + w, y - s);
    c.quadraticCurveTo(x + w * 0.4, y + h * 0.9, x - w * 0.1, y + h * 0.5); c.quadraticCurveTo(x - w * 0.6, y + h, x - w, y + s); c.closePath(); c.fill();
  }
}
// The ridge (behind the left base, running into the distance) and the two mesas, as facets made once: [points, colour]
const MARSB = (() => {
  const R = mulberry(77), ridge = [], tones = ['#bc6a47', '#a9583a', '#93452f', '#c47450', '#9d4d34'];
  const N = 30, rows = []; // three rows of points: the crest, the shoulder and the foot, lower and closer to the horizon to the right
  for (let i = 0; i <= N; i++) { const k = i / N, x = -560 + 1230 * k, h = 40 * Math.pow(1 - k, 0.8) + 2, f = 34 * Math.pow(1 - k, 0.7); rows.push([[x + R() * 18, -h * (0.72 + R() * 0.4)], [x + R() * 24, -h * 0.3 + f * 0.2 + R() * 5], [x + R() * 20, f * (0.72 + R() * 0.35) + 1]]); }
  for (let i = 0; i < N; i++) for (let j = 0; j < 2; j++) { const a = rows[i][j], b = rows[i + 1][j], d = rows[i][j + 1], e = rows[i + 1][j + 1];
    const t = k => tones[(R() * 2 + k) % 5 | 0]; if (R() < 0.5) ridge.push([[a, b, d], t(j)], [[b, e, d], t(j + 2)]); else ridge.push([[a, b, e], t(j)], [[a, e, d], t(j + 2)]); }
  const mesa = (x, w, h, seed) => { // a flat cap, three courses of cliff in flat blocks, a skirt of fallen rock
    const r = mulberry(seed), out = [], cap = ['#a9583f', '#b5654a', '#93452f', '#c07152'], lev = [0, 0.16, 0.36, 0.55], wd = [0.5, 0.52, 0.54, 0.57];
    for (let q = 0; q < 3; q++) for (let i = 0; i < 7; i++) { const a = i / 7 * 2 - 1, b = (i + 1) / 7 * 2 - 1, y0 = -h * (1 - lev[q]), y1 = -h * (1 - lev[q + 1]); out.push([[[x + a * w * wd[q], y0], [x + b * w * wd[q] + 0.4, y0], [x + b * w * wd[q + 1] + 0.4, y1 + 0.4], [x + a * w * wd[q + 1], y1 + 0.4]], i < 2 ? '#7d4434' : cap[(r() * 4) | 0]]); }
    for (let i = 0; i < 7; i++) { const a = i / 7 * 2 - 1, b = (i + 1) / 7 * 2 - 1; out.push([[[x + a * w * 0.57, -h * 0.45], [x + b * w * 0.57 + 0.4, -h * 0.45], [x + b * w + 0.4, 9], [x + a * w, 9]], i < 2 ? '#8b4a37' : i % 2 ? '#bc6a47' : '#b56443']); }
    out.push([[[x - w * 0.5, -h], [x - w * 0.42, -h * 1.05], [x + w * 0.4, -h * 1.06], [x + w * 0.5, -h]], '#c9794f']);
    return out;
  };
  return { ridge, mesas: [...mesa(1290, 92, 46, 5), ...mesa(1700, 150, 62, 8)] };
})();
function marsBack(c) { // behind the ground's own things: the mesas stand far off and barely drift, the ridge belongs to the field
  const part = (list, p) => { c.save(); c.translate((cam.x - L / 2) * (1 - p), HORIZON); for (const [pts, col] of list) { c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fillStyle = col; c.strokeStyle = col; c.lineWidth = 0.5; c.fill(); c.stroke(); } c.restore(); };
  part(MARSB.mesas, 0.8); part(MARSB.ridge, 1);
}
// A long flat patch with a loose edge, n points around
function marsPatch(c, x, y, rx, ry, R, n = 14) {
  const P_ = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, k = 0.72 + R() * 0.5; P_.push([x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k]); }
  c.beginPath(); for (let i = 0; i < n; i++) { const a = P_[i], b = P_[(i + 1) % n], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; i ? c.quadraticCurveTo(a[0], a[1], m[0], m[1]) : c.moveTo((P_[n - 1][0] + a[0]) / 2, (P_[n - 1][1] + a[1]) / 2) || c.quadraticCurveTo(a[0], a[1], m[0], m[1]); } c.closePath(); c.fill();
}
function marsGround(c) {
  const X0 = GB.x0, X1 = GB.x1, W = X1 - X0, R = mulberry(23);
  c.save(); c.beginPath(); c.rect(X0, HORIZON, W, GB.y1 - HORIZON); c.clip();
  c.fillStyle = MARS.ground; c.fillRect(X0, HORIZON, W, GB.y1 - HORIZON);
  c.fillStyle = MARS.far; c.fillRect(X0, HORIZON, W, 7); c.fillStyle = MARS.far2; c.fillRect(X0, HORIZON + 7, W, 7);
  for (let i = 0; i < 60; i++) { const v = GV0 + 40 + R() * (GV1 - GV0 - 40), k = 0.5 + (v - GV0) / (GV1 - GV0); c.fillStyle = R() < 0.5 ? MARS.dark : MARS.light; c.globalAlpha = 0.55; marsPatch(c, X0 + R() * W, v * DY, (60 + R() * 150) * k, (5 + R() * 12) * k, R); }
  c.globalAlpha = 1;
  const band = (hv, j, col, seed) => { const r = mulberry(seed), st = 46, up = [], dn = []; for (let x = X0 - st; x <= X1 + st; x += st) { up.push([x, (-hv - r() * j) * DY]); dn.push([x, (hv + r() * j) * DY]); } // the dusty strip: trampled ground, flat, with a loose edge
    c.fillStyle = col; c.beginPath(); up.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); for (let i = dn.length - 1; i >= 0; i--) c.lineTo(dn[i][0], dn[i][1]); c.closePath(); c.fill(); };
  band(LANE_V + 34, 34, '#cb8159', 3); band(LANE_V + 14, 22, MARS.strip, 4); band(LANE_V - 26, 24, MARS.stripIn, 5);
  const road = x => 4 * Math.sin(x * 0.004) + 2 * Math.sin(x * 0.013 + 1); // the road, nearly straight, two ruts
  const line = (off, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (let x = X0; x <= X1; x += 20) { const y = road(x) + off; x > X0 ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); };
  line(0, 17, MARS.road); line(-4, 1.6, MARS.rut); line(4, 1.6, MARS.rut);
  for (const k of BG.craters) { const [x, y] = gp(k.u, k.v); c.fillStyle = '#b06a48'; c.beginPath(); c.ellipse(x, y, k.r, k.r * DY, 0, 0, 7); c.fill(); c.fillStyle = '#c98660'; c.beginPath(); c.ellipse(x + 1, y + k.r * 0.12, k.r * 0.8, k.r * DY * 0.72, 0, 0, 7); c.fill(); }
  for (const r of BG.rocks) { // a few dark stones, flat, off the strip
    if (Math.abs(r.v) < LANE_V + 20 && r.r > 2.6) continue;
    const [x, y] = gp(r.u, r.v), s = r.r * (0.6 + 0.6 * (r.v - GV0) / (GV1 - GV0)) * 0.8;
    c.fillStyle = '#7b3a26'; c.beginPath(); c.moveTo(x - s * 1.4, y); c.lineTo(x - s * 0.7, y - s * 0.8); c.lineTo(x + s * 0.5, y - s * 0.9); c.lineTo(x + s * 1.5, y); c.closePath(); c.fill();
    c.fillStyle = '#a9593c'; c.beginPath(); c.moveTo(x - s * 0.7, y - s * 0.8); c.lineTo(x + s * 0.5, y - s * 0.9); c.lineTo(x + s * 0.2, y - s * 0.35); c.closePath(); c.fill();
  }
  c.restore();
}
// The path on c now gets a dark edge under its coming stroke (rings, markers and lines on the pale strip)
function marsUnder(c, a = 0.6, w = 2) { if (!marsOn()) return; const s = c.strokeStyle, l = c.lineWidth; c.strokeStyle = marsInk(a); c.lineWidth = l + w; c.stroke(); c.strokeStyle = s; c.lineWidth = l; }
// Classic's picture in the map choice: the same bands, mesas, strip and road behind the bases and nodes
function marsThumb(c, w, h) {
  c.save(); rr(c, 0, 0, w, h, 8); c.clip();
  const hy = h * 0.26; let y = 0; for (const [k, col] of MARS.sky) { c.fillStyle = col; c.fillRect(0, y, w, hy * k - y + 1); y = hy * k; }
  c.fillStyle = MARS.ground; c.fillRect(0, hy, w, h - hy); c.fillStyle = MARS.far; c.fillRect(0, hy, w, 2);
  const mesa = (x, b, t) => { c.fillStyle = '#a9583f'; c.beginPath(); c.moveTo(x - b, hy + 1); c.lineTo(x - b * 0.55, hy - t * 0.45); c.lineTo(x - b * 0.5, hy - t); c.lineTo(x + b * 0.5, hy - t); c.lineTo(x + b * 0.55, hy - t * 0.45); c.lineTo(x + b, hy + 1); c.closePath(); c.fill(); c.fillStyle = '#7d4434'; c.beginPath(); c.moveTo(x - b, hy + 1); c.lineTo(x - b * 0.55, hy - t * 0.45); c.lineTo(x - b * 0.5, hy - t); c.lineTo(x - b * 0.2, hy - t); c.lineTo(x - b * 0.3, hy + 1); c.closePath(); c.fill(); };
  mesa(w * 0.74, w * 0.07, h * 0.13); mesa(w * 0.95, w * 0.1, h * 0.17);
  c.fillStyle = '#a9583a'; c.beginPath(); c.moveTo(0, hy + h * 0.1); c.lineTo(0, hy - h * 0.09); c.lineTo(w * 0.08, hy - h * 0.06); c.lineTo(w * 0.14, hy - h * 0.08); c.lineTo(w * 0.24, hy - h * 0.03); c.lineTo(w * 0.36, hy); c.lineTo(w * 0.2, hy + h * 0.06); c.closePath(); c.fill();
  c.fillStyle = MARS.strip; c.fillRect(0, h * 0.5 - h * 0.13, w, h * 0.26); c.fillStyle = MARS.road; c.fillRect(0, h / 2 - 1.5, w, 3);
  c.restore();
}
// Classic's meteors: a dark filling disc, a dashed bone ring over a dark one, a cross; the fall a dark rock with a fire-orange streak, both edged
function marsMeteor(c, m, k, ry, time) {
  const y0 = m.v * DY, ring = (col, w) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.ellipse(m.u, y0, m.r, ry, 0, 0, 7); c.stroke(); };
  ring('#2a0905', m.big ? 6 : 4.5); c.setLineDash([8, 6]); c.lineDashOffset = -time * 30; ring(m.big ? '#ffd34d' : '#fff3dd', m.big ? 3.2 : 2.2); c.setLineDash([]); c.lineDashOffset = 0;
  for (const [col, w] of [['#2a0905', 4], ['#fff3dd', 1.8]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(m.u - 7, y0); c.lineTo(m.u + 7, y0); c.moveTo(m.u, y0 - 5); c.lineTo(m.u, y0 + 5); c.stroke(); }
  if (k <= 0.72) return;
  const f = (k - 0.72) / 0.28, x = m.u - 160 * (1 - f), y = y0 - 420 * (1 - f), s = m.big ? 2 : 1.2, tri = (w, col, l) => { c.fillStyle = col; c.beginPath(); c.moveTo(x - 50 * l, y - 131 * l); c.lineTo(x + w, y - w * 0.3); c.lineTo(x - w, y + w * 0.3); c.closePath(); c.fill(); };
  tri(8 * s, '#3a0f08', 1); tri(5.5 * s, '#e2541b', 0.94); tri(2.6 * s, '#ffd98a', 0.6);
  c.fillStyle = '#4a2418'; c.strokeStyle = '#1c0703'; c.lineWidth = 2; c.beginPath(); c.arc(x, y, 7 * s, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#e2541b'; c.beginPath(); c.arc(x + 1.5 * s, y + 2 * s, 3.4 * s, 0, 7); c.fill();
}
// A crisp dark rim around a union of ground patches (creep): a slightly larger ellipse under every one
function marsEdge(c, patches, col, w) { c.fillStyle = col; for (const p of patches) if (p.r >= 2) { c.beginPath(); c.ellipse(p.u, p.v * DY, p.r + w, (p.r + w) * DY, 0, 0, 7); c.fill(); } }
/* v3.38: the map is called Farm: what the farm of campaign mission 2 has become, far back behind the lane on the right: the pump house with the rust
   hand, the water tower, three dried-up fields with their sprinklers standing still. Scenery only, drawn once into one image, smaller and dustier
   than anything that plays; it stands behind the strip (v under -165), between the east node and the right-hand base and behind it. */
const FARM = { u0: 1060, y0: -190, w: 740, h: 112, k: 0, img: null, s: 0.66, pump: [1216, -99], tower: [1292, -103], plots: [[1126, -96, 62, 9], [1348, -101, 44, 7], [1672, -98, 84, 10]] };
function farmArt(c) {
  const R = mulberry(19), S = FARM.s, at = (x, y, f) => { c.save(); c.translate(x, y); c.scale(S, S); f(); c.restore(); };
  for (const [x, y, w, h] of FARM.plots) {
    c.fillStyle = '#8a5138'; poly(c, [[x - w + 5, y - h], [x + w - 3, y - h - 1], [x + w + 4, y + h], [x - w - 4, y + h + 1]]); c.fill();
    for (let j = 0; j < 4; j++) { const yy = y - h + 3 + j * (2 * h - 4) / 3; c.fillStyle = '#7a452f'; c.fillRect(x - w + 4, yy - 0.5, 2 * w - 8, 1.6); for (let q = x - w + 8; q < x + w - 6; q += 7) if (R() < 0.45) { c.strokeStyle = R() < 0.5 ? '#a98459' : '#94704a'; c.lineWidth = 1; c.beginPath(); c.moveTo(q, yy); c.lineTo(q + R() * 3 - 1.5, yy - 2.5 - R() * 2); c.stroke(); } }
    for (const k of [-0.55, 0.5]) { c.strokeStyle = '#4b3129'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x + w * k, y + 2); c.lineTo(x + w * k, y - 7); c.moveTo(x + w * k - 3, y - 6); c.lineTo(x + w * k + 3, y - 8); c.stroke(); }
  }
  at(...FARM.tower, () => { c.strokeStyle = '#2c2a2b'; c.lineWidth = 2.6; c.beginPath(); for (const k of [-15, -6, 6, 15]) { c.moveTo(k, 0); c.lineTo(k * 0.62, -46); } c.moveTo(-14, -12); c.lineTo(11, -34); c.moveTo(14, -12); c.lineTo(-11, -34); c.stroke();
    rbFill(c, [[-15, -44], [15, -44], [15, -68], [-15, -68]], '#3d3a3b', 1); c.fillStyle = '#575254'; c.fillRect(-15, -62, 30, 3); c.fillRect(-15, -50, 30, 2); rbFill(c, [[-17, -68], [17, -68], [0, -79]], '#2c2a2b', 1); });
  at(...FARM.pump, () => { c.strokeStyle = '#4b4a46'; c.lineWidth = 5; c.beginPath(); c.moveTo(20, -5); c.lineTo(52, -5); c.stroke(); c.strokeStyle = '#8f928b'; c.lineWidth = 2.6; c.stroke();
    m2House(c, 0, 0, 54, 32, '#8f9390', '#6a6d6a', '#a9ada8', 0); c.fillStyle = '#3f4a52'; c.fillRect(8, -19, 11, 19); rbMark(c, -12, -7, 17); rbFill(c, [[-20, -32], [-20, -46], [-14, -46], [-14, -32]], RBC.steelD, 0.8); rbFill(c, [[4, -32], [4, -38], [20, -38], [20, -32]], RBC.steel, 0.8); });
  c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(191,120,84,0.34)'; c.fillRect(FARM.u0, FARM.y0, FARM.w, FARM.h); c.globalCompositeOperation = 'source-over'; // dust over all of it
}
function farmOld(c) {
  const k = clamp(Math.ceil(V.dpr * V.S0 * 2) / 2, 1, 2);
  if (!FARM.img || FARM.k !== k) { FARM.k = k; const im = FARM.img = document.createElement('canvas'); im.width = FARM.w * k; im.height = FARM.h * k; const q = im.getContext('2d'); q.setTransform(k, 0, 0, k, -FARM.u0 * k, -FARM.y0 * k); farmArt(q); }
  c.drawImage(FARM.img, FARM.u0, FARM.y0, FARM.w, FARM.h);
}
