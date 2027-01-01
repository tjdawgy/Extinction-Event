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
  haze: { col: [88, 56, 44], mini: [158, 110, 84], seen: 0.25, dark: 0.55, bank: 0.4, fade: 130, top: 48, rows: 24 }, // v3.39: unseen ground (marsHaze): how strong where the player has been / never was, how far it fades in at its sides, and below the horizon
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
/* ---------- Farm's fog (v3.39): a thin, dusty haze instead of a wall ----------
   Looks only; what the player's side sees is worked out as before (src/sim/fog-update.js). One small image over the whole width of the ground,
   a pixel a fog cell and MARS.haze.rows deep, stretched over it: clear in view, light where the player has been, stronger where nobody was.
   It grows from the edge of what is seen over `fade` units and fades out below the horizon, so it has no straight edge anywhere. Cells ease
   over FOG8.t s; the image is written only while something eases. The minimap draws its own one-row copy. Never drawn in campaign mission 2. */
const HAZE = { F: null, last: 0, im: null, mm: null, x0: 0, nx: 0, nv: null, ne: null, a: null, b: null, writes: 0 };
MAP_HOOKS.push(() => { HAZE.im = null; });
const hazeOn = g => marsOn() && !!g; // v3.40: campaign mission 2 too
function hazeImg(F) {
  const Z = HAZE, H = MARS.haze, now = performance.now();
  if (!Z.im || Z.nv.length !== FOG_N) {
    const lo = Math.floor(GB.x0 / FOG_CELL), hi = Math.ceil(GB.x1 / FOG_CELL), mk = (w, h) => { const v = document.createElement('canvas'); v.width = w; v.height = h; const c = v.getContext('2d'); return { v, c, d: c.createImageData(w, h) }; };
    Z.x0 = lo; Z.nx = hi - lo; Z.im = mk(Z.nx, H.rows); Z.mk = mk(Z.nx, H.rows); Z.mm = mk(FOG_N, 1); Z.F = null;
    for (const k of ['nv', 'ne', 'a', 'b']) Z[k] = new Float32Array(FOG_N);
  }
  const P0 = Object.getPrototypeOf, snap = !Z.F || (Z.F !== F && P0(Z.F) !== F && P0(F) !== Z.F), k = snap ? 1 : Math.min(1, (now - Z.last) / 1000 / FOG8.t); if (!snap && k < 0.03) return Z;
  Z.F = F; Z.last = now; let ch = snap;
  for (let i = 0; i < FOG_N; i++) for (const [A, t] of [[Z.nv, F.vis[i] ? 0 : 1], [Z.ne, F.vis[i] || (F.exp[i] && F.seen[i]) ? 0 : 1]]) if (A[i] !== t) { A[i] = snap ? t : A[i] + clamp(t - A[i], -k, k); ch = true; }
  if (!ch) return Z;
  const st = FOG_CELL / H.fade, soft = (A, o) => { // no steeper than 1 over `fade` units, measured from the seen side
    for (let i = 0; i < FOG_N; i++) o[i] = i ? Math.min(A[i], o[i - 1] + st) : A[i];
    for (let i = FOG_N - 2; i >= 0; i--) o[i] = Math.min(o[i], o[i + 1] + st);
    for (let i = 0; i < FOG_N; i++) o[i] = o[i] * o[i] * (3 - 2 * o[i]);
  };
  soft(Z.nv, Z.a); soft(Z.ne, Z.b);
  const al = i => Z.a[i] * H.seen + Z.b[i] * (H.dark - H.seen), px = (d, q, v, C = H.col) => { d[q] = C[0]; d[q + 1] = C[1]; d[q + 2] = C[2]; d[q + 3] = v * 255; }, deep = (GB.y1 - HORIZON) / H.rows;
  for (let i = 0; i < FOG_N; i++) px(Z.mm.d.data, i * 4, al(i), H.mini); // lighter dust: the minimap's plate is dark
  for (let r = 0; r < H.rows; r++) { const y = clamp((r + 0.5) * deep / H.top, 0, 1), f = r ? y * y * (3 - 2 * y) : 0; for (let i = 0; i < Z.nx; i++) { const j = clamp(i + Z.x0, 0, FOG_N - 1), q = (r * Z.nx + i) * 4; px(Z.im.d.data, q, f * al(j)); px(Z.mk.d.data, q, f * (Z.a[j] * H.bank + Z.b[j] * (1 - H.bank))); } }
  for (const I of [Z.im, Z.mm, Z.mk]) I.c.putImageData(I.d, 0, 0);
  Z.writes++; return Z;
}
function marsHaze(c, F, time = 0) {
  const Z = hazeImg(F); c.save(); c.imageSmoothingEnabled = true; hazeBanks(c, Z, time); c.restore();
}
/* v3.40: banks of dust in it, so that it reads as fog and not as a shadow: wide, low, flat shapes in three close tones, soft at the ends, in one image
   that repeats and drifts slowly. The part in view is put on a small canvas (BANK.k pixels a world unit), cut by a mask of the haze (HAZE.mk: none in
   view, full where nobody was), laid over the haze itself there, and that one picture is stretched over the field: the screen is covered once. */
const BANK = { k: 0.5, w: 1400, h: 376, tones: ['#dcb594', '#cfa17f', '#c09070'], a: [0.62, 0.55, 0.5], sp: 5, img: null, cut: null, q: null };
function bankArt() {
  const B = BANK, R = mulberry(404), o = document.createElement('canvas'), q = o.getContext('2d'); o.width = B.w * B.k; o.height = B.h * B.k; q.scale(B.k, B.k);
  const bank = (x, y, len, hi, col, al) => { // flat below, two or three long low humps above; its ends thin out
    const n = 3 + Math.floor(R() * 2), top = []; for (let i = 1; i < n; i++) top.push([x - len / 2 + len * (i + R() * 0.4 - 0.2) / n, y - hi * (0.55 + R() * 0.45)]);
    const r = parseInt(col.slice(1, 3), 16), g = parseInt(col.slice(3, 5), 16), b = parseInt(col.slice(5, 7), 16), f = k => `rgba(${r},${g},${b},${al * k})`;
    for (const s of [-B.w, 0, B.w]) { // so that the image repeats without a seam
      const gr = q.createLinearGradient(x + s - len / 2, 0, x + s + len / 2, 0); [[0, 0], [0.12, 0.16], [0.24, 0.6], [0.36, 1], [0.62, 1], [0.76, 0.6], [0.88, 0.16], [1, 0]].forEach(([k, v]) => gr.addColorStop(k, f(v)));
      q.fillStyle = gr; q.beginPath(); q.moveTo(x + s - len / 2, y); let px = x + s - len / 2, py = y;
      for (const [tx, ty] of [...top.map(p => [p[0] + s, p[1]]), [x + s + len / 2, y]]) { const m = (px + tx) / 2; q.bezierCurveTo(m, py, m, ty, tx, ty); px = tx; py = ty; }
      q.quadraticCurveTo(x + s, y + hi * 0.5, x + s - len / 2, y); q.fill();
    }
  };
  for (let r = 0; r < 7; r++) { const k = r / 6, y = 34 + k * (B.h - 62); for (let i = 0; i < 4; i++) { const t = (r + i) % 3; bank((i + 0.25 + R() * 0.5 + (r % 2) * 0.5) * B.w / 4, y + R() * 16 - 8, 330 + R() * 260 + k * 60, 15 + k * 13 + R() * 7, B.tones[t], B.a[t]); } }
  return o;
}
function hazeBanks(c, Z, time) {
  const B = BANK, hw = V.cw / 2 / V.S, x0 = Math.max(Math.floor((cam.x - hw) / 4) * 4 - 4, Math.floor(GB.x0 / 4) * 4), x1 = Math.min(Math.ceil(cam.x + hw) + 4, Math.ceil(GB.x1)), w = x1 - x0, h = Math.ceil(GB.y1 - HORIZON); if (!(w > 0) || w > 4000) return;
  let any = false; for (let i = clamp(Math.floor(x0 / FOG_CELL), 0, FOG_N - 1), e = clamp(Math.floor(x1 / FOG_CELL), 0, FOG_N - 1); i <= e && !any; i++) any = Z.a[i] > 0.02; if (!any) return;
  if (!B.img) B.img = bankArt(); if (!B.cut) { B.cut = document.createElement('canvas'); B.q = B.cut.getContext('2d'); }
  const k = B.k, W = Math.ceil(w * k), H = Math.ceil(h * k); if (B.cut.width !== W || B.cut.height !== H) { B.cut.width = W; B.cut.height = H; }
  const q = B.q; q.setTransform(k, 0, 0, k, -x0 * k, 0); q.globalCompositeOperation = 'copy'; q.imageSmoothingEnabled = true;
  const at = ((time * B.sp) % B.w + B.w) % B.w; let first = true; for (let x = Math.floor((x0 - at) / B.w) * B.w + at; x < x1; x += B.w) { q.drawImage(B.img, x, 0, B.w, B.h); if (first) { q.globalCompositeOperation = 'source-over'; first = false; } }
  q.globalCompositeOperation = 'destination-in'; q.drawImage(Z.mk.v, Z.x0 * FOG_CELL, 0, Z.nx * FOG_CELL, GB.y1 - HORIZON);
  q.globalCompositeOperation = 'destination-over'; q.drawImage(Z.im.v, Z.x0 * FOG_CELL, 0, Z.nx * FOG_CELL, GB.y1 - HORIZON);
  c.drawImage(B.cut, x0, HORIZON, W / k, H / k);
}
function marsHazeMini(c, F, mx, h) { const Z = hazeImg(F); c.imageSmoothingEnabled = true; c.drawImage(Z.mm.v, mx(0), 0, mx(FOG_N * FOG_CELL) - mx(0), h); }
/* Through a haze you can see: what it must not tell. Farm's nodes out of view are drawn as the player last saw them (who held them, a spent Cache),
   on the field, on the minimap and on their card. Kept by the screen, saved beside the match (extra.nk), never read by the SIM. A node the player
   held and lost stands neutral until it is seen again. Spectators and every other map: the nodes themselves. */
const NODEK = new WeakMap(); // game → { node id: [owner, spent] }
function nodeKnown(g) {
  if (!hazeOn(g)) return undefined;
  let K = NODEK.get(g); if (!K) { K = Object.assign({}, g.extra && g.extra.nk); NODEK.set(g, K); }
  const F = viewFog(g), me = myS();
  for (const n of g.nodes) { const k = K[n.id] || (K[n.id] = [null, 0]); if (F.vis[cellOf(n.u, n.v)] === 1) { k[0] = n.owner; k[1] = n.dp7 ? 1 : 0; } else if (k[0] === me && n.owner !== me) k[0] = null; }
  return K;
}
function nodesSeen(g) {
  if (!hazeOn(g) || g.spectate) return g.nodes;
  const K = nodeKnown(g), F = viewFog(g);
  return g.nodes.map(n => F.vis[cellOf(n.u, n.v)] === 1 ? n : Object.assign({}, n, { owner: K[n.id][0], prog: 0, c: [0, 0], dp7: K[n.id][1] ? n.dp7 || 1 : 0, aim7: null }));
}
// What lies on the ground half in view (an enemy's tunnel or crack runs on into the unknown) stops where the player has never been
function hazeClip(c, g, F, f) {
  if (!hazeOn(g)) return f();
  c.save(); c.beginPath();
  for (let i = 0; i < FOG_N; i++) if (F.exp[i] && F.seen[i]) { let j = i; while (j + 1 < FOG_N && F.exp[j + 1] && F.seen[j + 1]) j++; const a = i ? i * FOG_CELL : GB.x0, b = j === FOG_N - 1 ? GB.x1 : (j + 1) * FOG_CELL; c.rect(a, GB.y0 - 400, b - a, GB.y1 - GB.y0 + 800); i = j; }
  c.clip(); try { f(); } finally { c.restore(); }
}
// Enemy creep and power fields are drawn only where the player has been (drawCreep, drawField): with no wall there any more, they thin out over
// `cut` cells toward ground never seen instead of ending in a straight line. The thinned copy is made again only when something changed.
const HAZEC = { cut: 9, cv: {}, sig: {} };
function hazeThin(c, cv, sig, F, kind) {
  const Z = HAZEC, n = F.seen, D = new Uint8Array(FOG_N); let key = sig + '|' + cv.width + '|', p = -1;
  for (let i = 0; i < FOG_N; i++) { D[i] = !n[i] ? 0 : i ? Math.min(Z.cut, D[i - 1] + 1) : Z.cut; if (n[i] !== p) { key += i + ','; p = n[i]; } }
  for (let i = FOG_N - 2; i >= 0; i--) D[i] = Math.min(D[i], D[i + 1] + 1);
  if (Z.sig[kind] !== key || !Z.cv[kind]) {
    const o = Z.cv[kind] || (Z.cv[kind] = document.createElement('canvas')), q = o.getContext('2d'); o.width = cv.width; o.height = cv.height; q.drawImage(cv, 0, 0);
    const X = CRV.w * CRV.k, gr = q.createLinearGradient(-CRV.x0 * CRV.k, 0, (L - CRV.x0) * CRV.k, 0), a = i => { const k = D[i] / Z.cut; return k * k * (3 - 2 * k); };
    for (let i = 0; i < FOG_N; i++) if (!i || i === FOG_N - 1 || D[i] !== D[i - 1] || D[i] !== D[i + 1]) gr.addColorStop(clamp((i + 0.5) * FOG_CELL / L, 0, 1), `rgba(0,0,0,${a(i)})`);
    q.globalCompositeOperation = 'destination-in'; q.fillStyle = gr; q.fillRect(0, 0, X, cv.height); Z.sig[kind] = key;
  }
  c.drawImage(Z.cv[kind], CRV.x0, CRV.y0, CRV.w, CRV.h);
}
