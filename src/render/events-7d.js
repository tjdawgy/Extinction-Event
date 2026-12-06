/* ---------- Batch 7d (v3.11): Shattered Isles' look and the rising sea on the field and the minimap ----------
   Flat, crisp shapes only (no glow, blur, halos, gradients or filters): the sea as one flat colour with short crisp wave strokes; a
   small island as flat rings by height (a sandy low edge, grass toward its higher middle) with a dark outline; a home island as a
   low flat plateau with a short face toward the viewer; the bridges as plank decks with dark rails; a cliff island as a tall flat
   column of rock (a dark face with strata lines, a lit top) so it reads at once as out of reach. The water over the land as flat
   shallow and deep fills with a crisp edge, and where it is heading (a rise or a fall under way, else the next tide) as a dashed
   ripple line. Everyone sees the sea (the world, not a unit): no fog check. */
const IS7 = { sea: '#16364f', wave: '#285a7a', sand: '#8c7f5a', grass: '#56703f', top: '#6d8a4b', line: '#26331f', home: '#4c6640', face: '#3a3226', deck: '#7a5a3a', rail: '#3b2a1c', plank: '#5e4329', cface: '#4a4038', ctop: '#7c705f', cedge: '#a99a83', cline: '#2f2822', cgrass: '#5f744a', H: 26 };
const CLIFF7D = { h: IS7.H };
// The causeway's water-facing stretch per lane (outside the home islands), sampled once per map: [[x, y], ...] per lane
let CW7D = null;
function cwPath7d() {
  if (CW7D && CW7D.m === MAP) return CW7D.p;
  const I = MAP.isles, out = [];
  for (const ln of MAP.lanes) {
    const pts = []; for (let x = I.x0; x <= I.x1; x += 10) { const y = laneY(ln, x); if (!I.home.some(H => ((x - H.c[0]) / H.rx) ** 2 + ((y - H.c[1]) / H.ry) ** 2 <= 0.92)) pts.push([x, y]); }
    out.push(pts);
  }
  CW7D = { m: MAP, p: out }; return out;
}
const ell7d = (c, x, y, rx, ry) => { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); };
function strip7d(c, pts, w) { c.beginPath(); pts.forEach(([x, y], i) => { const [px, py] = gp(x, y); i ? c.lineTo(px, py) : c.moveTo(px, py); }); c.lineWidth = w; c.stroke(); }
// The ground (drawGround on an islands map, cached with the ground): sea, bridges, islands, cliffs
function drawIsles7d(c) {
  const I = MAP.isles, R = mulberry(77);
  c.fillStyle = IS7.sea; c.fillRect(GB.x0, GB.y0, GB.x1 - GB.x0, GB.y1 - GB.y0);
  c.strokeStyle = IS7.wave; c.lineWidth = 1.5; c.beginPath();
  for (let i = 0; i < 420; i++) { const u = R() * MAP.size.w, v = (R() - 0.5) * MAP.size.h, [x, y] = gp(u, v), l = 6 + R() * 10; if (isleAt(MAP, u, v)) continue; c.moveTo(x - l, y); c.lineTo(x + l, y); }
  c.stroke();
  // bridges: a plank deck with rails over the water
  c.lineCap = 'butt'; c.lineJoin = 'round';
  for (const pts of cwPath7d()) { if (pts.length < 2) continue; c.strokeStyle = IS7.rail; strip7d(c, pts, (I.cw + 8) * DY); c.strokeStyle = IS7.deck; strip7d(c, pts, (I.cw - 4) * DY); }
  c.strokeStyle = IS7.plank; c.lineWidth = 1; c.beginPath();
  for (const pts of cwPath7d()) for (let i = 1; i < pts.length; i += 2) { const [x, y] = gp(pts[i][0], pts[i][1]); c.moveTo(x, y - I.cw * DY * 0.42); c.lineTo(x, y + I.cw * DY * 0.42); }
  c.stroke();
  // home islands: a low plateau
  for (const H of I.home) {
    const [x, y] = gp(H.c[0], H.c[1]);
    c.fillStyle = IS7.face; ell7d(c, x, y + 7, H.rx, H.ry * DY); c.fill();
    c.fillStyle = IS7.sand; ell7d(c, x, y, H.rx, H.ry * DY); c.fill();
    c.fillStyle = IS7.home; ell7d(c, x, y, H.rx - 12, (H.ry - 12) * DY); c.fill();
    c.strokeStyle = IS7.line; c.lineWidth = 1.5; ell7d(c, x, y, H.rx, H.ry * DY); c.stroke();
  }
  // small islands: rings by height (low sandy edge, grass toward the middle)
  for (const S of I.small) {
    const [x, y] = gp(S.c[0], S.c[1]);
    c.fillStyle = IS7.sand; ell7d(c, x, y, S.R, S.R * DY); c.fill();
    c.fillStyle = IS7.grass; ell7d(c, x, y, S.R * 0.78, S.R * 0.78 * DY); c.fill();
    c.fillStyle = IS7.top; ell7d(c, x, y, S.R * 0.45, S.R * 0.45 * DY); c.fill();
    c.strokeStyle = IS7.line; c.lineWidth = 1.5; ell7d(c, x, y, S.R, S.R * DY); c.stroke();
  }
  // the causeway across the islands: a worn track
  c.strokeStyle = 'rgba(122,96,62,0.55)'; c.lineCap = 'round';
  for (const ln of MAP.lanes) strip7d(c, ln.path.filter(p => p[0] >= I.x0 && p[0] <= I.x1), I.cw * 0.7 * DY);
  c.lineCap = 'butt';
  // tufts on the land (seeded, crisp strokes)
  c.strokeStyle = '#7f9b5a'; c.lineWidth = 1; c.beginPath();
  for (let i = 0; i < 900; i++) { const u = R() * MAP.size.w, v = (R() - 0.5) * MAP.size.h; if (isleAt(MAP, u, v) !== 1 || height7d(u, v) < 2) continue; const [x, y] = gp(u, v); c.moveTo(x, y); c.lineTo(x - 1.5, y - 4); c.moveTo(x, y); c.lineTo(x + 1.3, y - 3.4); }
  c.stroke();
  for (const C of I.cliff) cliff7d(c, C);
}
// A cliff island: a tall column of rock, the face toward the viewer with strata lines, a lit top with a grass patch
function cliff7d(c, C) {
  const H = IS7.H, [x, y] = gp(C.c[0], C.c[1]), ry = C.R * DY;
  c.fillStyle = 'rgba(0,0,0,0.3)'; ell7d(c, x + 8, y + 6, C.R, ry); c.fill();
  c.fillStyle = IS7.cface; ell7d(c, x, y, C.R, ry); c.fill(); c.fillRect(x - C.R, y - H, C.R * 2, H);
  c.strokeStyle = IS7.cline; c.lineWidth = 1;
  for (const f of [0.3, 0.6]) { c.beginPath(); c.ellipse(x, y - H * f, C.R, ry, 0, 0.05, Math.PI - 0.05); c.stroke(); }
  c.beginPath(); for (let a = 0.35; a < Math.PI; a += 0.5) { const px = x + Math.cos(a) * C.R, py = y + Math.sin(a) * ry; c.moveTo(px, py); c.lineTo(px, py - H); } c.stroke();
  c.fillStyle = IS7.ctop; ell7d(c, x, y - H, C.R, ry); c.fill();
  c.fillStyle = IS7.cgrass; ell7d(c, x - C.R * 0.1, y - H - ry * 0.1, C.R * 0.62, ry * 0.62); c.fill();
  c.strokeStyle = IS7.cedge; c.lineWidth = 2; ell7d(c, x, y - H, C.R, ry); c.stroke();
}
// The radius share q (0..1) of a small island where its height equals level Lv: 1 dry to the edge, 0 under water to the middle
const q7d = (S, Lv) => Lv <= S.he ? 1 : Lv >= S.hc ? 0 : Math.sqrt(1 - (Lv - S.he) / (S.hc - S.he));
function ring7d(c, S, q, col) { // the water from q × R out to the island's edge
  if (q >= 1) return;
  const x = S.c[0], y = S.c[1] * DY;
  c.beginPath(); c.ellipse(x, y, S.R, S.R * DY, 0, 0, 7); if (q > 0) c.ellipse(x, y, S.R * q, S.R * q * DY, 0, 7, 0, true);
  c.fillStyle = col; c.fill('evenodd');
}
// The rising sea on the field (drawHaz7b on a sea map): water over the islands' low ground and the bridges, the ripple line
function drawSea7d(c, g, time) {
  const X = g.x7b, I = MAP.isles, D = B7D.sea.deep, Lv = X.L; if (!I) return;
  c.save(); c.lineJoin = 'round';
  if (Lv > 0) {
    for (const S of I.small) {
      ring7d(c, S, q7d(S, Lv), HZ7.shallow.fill);
      ring7d(c, S, q7d(S, Lv - D), HZ7.deep.fill);
      const q = q7d(S, Lv); if (q < 1) { c.strokeStyle = HZ7.shallow.edge; c.lineWidth = 1.5; ell7d(c, S.c[0], S.c[1] * DY, S.R * Math.max(q, 0.02), S.R * Math.max(q, 0.02) * DY); c.stroke(); }
    }
    MAP.lanes.forEach((ln, k) => { // a lane's bridges under water: the whole causeway between the home islands
      const dp = Lv - I.h[k]; if (dp <= 0) return;
      const pts = cwPath7d()[k].map(([x, y]) => [x, y]);
      c.lineCap = 'butt'; c.strokeStyle = dp > D ? HZ7.deep.fill : HZ7.shallow.fill; strip7d(c, pts, I.cw * DY); c.lineCap = 'butt';
      if (dp > D) { c.strokeStyle = HZ7.deep.top; c.lineWidth = 2; c.beginPath(); const p2 = cwPath7d()[k]; for (let i = 0; i < p2.length; i += 7) { const xx = p2[i][0] + ((time * 16) % 40) - 20, y = laneY(ln, xx) * DY; c.moveTo(xx - 6, y); c.lineTo(xx + 6, y); } c.stroke(); }
    });
  }
  // where the water is heading: a dashed ripple line on each island (and on a lane's bridges when they are about to go under or come up)
  const Lt = X.Lt;
  if (Math.abs(Lt - Lv) > 0.02) {
    c.strokeStyle = '#9fd0f5'; c.lineWidth = 2; c.setLineDash([7, 5]); c.lineDashOffset = -time * 12;
    for (const S of I.small) { const q = q7d(S, Lt), q0 = q7d(S, Lv); if (q < 1 && Math.abs(q - q0) > 0.01) { ell7d(c, S.c[0], S.c[1] * DY, S.R * Math.max(q, 0.03), S.R * Math.max(q, 0.03) * DY); c.stroke(); } }
    MAP.lanes.forEach((ln, k) => {
      if ((Lt > I.h[k]) === (Lv > I.h[k]) && (Lt > I.h[k] + D) === (Lv > I.h[k] + D)) return;
      for (const sg of [-1, 1]) { c.beginPath(); cwPath7d()[k].forEach(([x, y], i) => { const yy = (y + sg * I.cw / 2) * DY; i ? c.lineTo(x, yy) : c.moveTo(x, yy); }); c.stroke(); }
    });
    c.setLineDash([]); c.lineDashOffset = 0;
  }
  c.restore();
}
// The minimap's islands (drawMinimap, an islands map): homes and small islands as flat shapes, cliffs dark with a light ring
function drawMinimapIsles7d(c, mx, my) {
  const I = MAP.isles, k = mx(1) - mx(0), ky = Math.abs(my(100) - my(0)) / 100;
  c.fillStyle = 'rgba(30,70,100,0.45)'; c.fillRect(mx(0), my(-MAP.size.h / 2), mx(MAP.size.w) - mx(0), my(MAP.size.h / 2) - my(-MAP.size.h / 2));
  c.fillStyle = 'rgba(120,150,95,0.6)';
  for (const H of I.home) { c.beginPath(); c.ellipse(mx(H.c[0]), my(H.c[1]), H.rx * k, H.ry * ky, 0, 0, 7); c.fill(); }
  for (const S of I.small) { c.beginPath(); c.ellipse(mx(S.c[0]), my(S.c[1]), Math.max(1.5, S.R * k), Math.max(1.5, S.R * ky), 0, 0, 7); c.fill(); }
  for (const C of I.cliff) { c.fillStyle = '#5a4e42'; c.beginPath(); c.ellipse(mx(C.c[0]), my(C.c[1]), Math.max(2, C.R * k), Math.max(2, C.R * ky), 0, 0, 7); c.fill(); c.strokeStyle = '#c7b79c'; c.lineWidth = 1; c.stroke(); }
}
// The minimap's sea (drawMinimap7b): flooded island ground as blue, a closed lane's bridges deep blue, the tide's countdown pill
function drawMinimap7d(c, g, w, h, mx, my) {
  const X = g.x7b, I = MAP.isles, k = mx(1) - mx(0), ky = Math.abs(my(100) - my(0)) / 100;
  if (X.L > 0) {
    for (const S of I.small) { const q = q7d(S, X.L - B7D.sea.deep); if (q < 1) { c.fillStyle = '#1d4ed8'; c.beginPath(); c.ellipse(mx(S.c[0]), my(S.c[1]), Math.max(1.5, S.R * k), Math.max(1.5, S.R * ky), 0, 0, 7); if (q > 0) c.ellipse(mx(S.c[0]), my(S.c[1]), S.R * k * q, S.R * ky * q, 0, 7, 0, true); c.fill('evenodd'); } }
    MAP.lanes.forEach((ln, j) => { if (X.L - I.h[j] > B7D.sea.deep) { c.strokeStyle = '#1d4ed8'; c.lineWidth = 2.5; c.beginPath(); cwPath7d()[j].forEach(([x, y], i) => i ? c.lineTo(mx(x), my(y)) : c.moveTo(mx(x), my(y))); c.stroke(); } });
  }
  const T = EV7B.T[MAP.id]; if (g.over || !T || te7b(g) < T.warn) return;
  const td = tide7d(T, te7b(g)), hi = `▲ ${fmtTime(Math.ceil(td.toHi))}`, lo = `▼ ${fmtTime(Math.ceil(td.toLo))}`, soon = rwB7e(g) && !td.hi && td.toHi <= B7E.ahead, txt = soon ? `HIGH TIDE IN ${fmtTime(Math.ceil(td.toHi))}` : td.pre ? `SEA ${fmtTime(Math.ceil(td.toLo))}` : td.hi ? `HIGH · ${lo} ${hi}` : `LOW · ${hi} ${lo}`; // v3.11: the next high (▲) and low (▼) tide; v3.13 (b7e): the high tide named 10 s ahead
  c.font = '800 9px -apple-system,system-ui,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  const tw = c.measureText(txt).width + 10; c.fillStyle = soon ? '#b45309' : td.hi ? '#1e3a8a' : '#0f3a52'; rr(c, w / 2 - tw / 2, h - 13.5, tw, 12, 5); c.fill();
  c.fillStyle = soon ? '#fff7ed' : '#dbeafe'; c.fillText(txt, w / 2, h - 7.5); c.textBaseline = 'alphabetic';
}
