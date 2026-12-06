/* ---------- Batch 7c (v3.10): Rift Canyon's look and its rockslides on the field and the minimap ----------
   Flat, crisp shapes only (no glow, blur, halos, gradients or filters): the canyon walls as tall flat cliffs (a lit top, a dark
   face toward the viewer, hard strata lines), the Floor as a flat darker band with a hard edge, the passages as dark slots with a
   chevron at each mouth; rockfall markers as a flat disc that fills as the rock nears with a dashed ring, the rock itself as a
   solid falling block; rubble piles as stacks of flat-shaded angular boulders with a health bar once hit; a spot announced for a
   slide as a hatched circle with a dashed ring; a unit clearing rubble as a short solid tracer. Everyone sees the event (the world,
   not a unit): no fog check. */
const RK7 = { top: '#7a6553', face: '#3d3129', line: '#2a211b', edge: '#a38a72', floor: '#2b231d', floorEdge: '#4a3c31', rock: ['#8b735f', '#6f5a49', '#56463a'], mark: '#d97706', markFill: 'rgba(217,119,6,0.26)', ann: '#f59e0b' };
// The canyon (drawGround on Rift Canyon, cached with the ground): the Floor band, then the walls as flat cliffs, then the passages
function drawCanyon7c(c) {
  const fl = MAP.lanes[FLOOR7C], C = MAP.canyon;
  c.lineCap = 'round'; c.lineJoin = 'round';
  c.strokeStyle = RK7.floorEdge; c.lineWidth = (fl.width + 30) * DY; c.beginPath(); fl.path.forEach(([x, y], i) => { const [px, py] = gp(x, y); i ? c.lineTo(px, py) : c.moveTo(px, py); }); c.stroke();
  c.strokeStyle = RK7.floor; c.lineWidth = (fl.width + 20) * DY; c.stroke();
  c.lineCap = 'butt'; c.lineJoin = 'miter';
  for (const b of MAP.blockers) cliff7c(c, b.poly);
  for (const Q of C.pass) { // a dark slot through the wall, chevrons at both mouths
    const qw = Q.w || 24, [x0, y0] = gp(Q.x - qw / 2, Q.y0 - 2), [, y1] = gp(Q.x, Q.y1 + 2); // v3.11 (b7d): Rift Canyon v2's passages are two abreast (Q.w 40)
    c.fillStyle = '#1a1411'; c.fillRect(x0, y0, qw, y1 - y0);
    c.strokeStyle = RK7.edge; c.lineWidth = 2;
    for (const [y, s] of [[y0 - 4, -1], [y1 + 4, 1]]) { c.beginPath(); c.moveTo(Q.x - 8, y + s * 4); c.lineTo(Q.x, y); c.lineTo(Q.x + 8, y + s * 4); c.stroke(); }
  }
}
// One wall as a flat cliff: shadow, the faces toward the viewer, a flat top with strata lines
function cliff7c(c, poly) {
  const H = 30, top = poly.map(([x, y]) => gp(x, y, H)), base = poly.map(([x, y]) => gp(x, y));
  const cx = poly.reduce((s, p) => s + p[0], 0) / poly.length, cy = poly.reduce((s, p) => s + p[1], 0) / poly.length;
  c.fillStyle = 'rgba(0,0,0,0.35)'; c.beginPath(); base.forEach(([x, y], i) => i ? c.lineTo(x + 8, y + 6) : c.moveTo(x + 8, y + 6)); c.closePath(); c.fill();
  for (let i = 0; i < poly.length; i++) {
    const j = (i + 1) % poly.length, mxp = (poly[i][0] + poly[j][0]) / 2, myp = (poly[i][1] + poly[j][1]) / 2, nx = -(poly[j][1] - poly[i][1]), ny = poly[j][0] - poly[i][0];
    if (((nx * (mxp - cx) + ny * (myp - cy)) > 0 ? ny : -ny) <= 0) continue;
    c.fillStyle = RK7.face; c.beginPath(); c.moveTo(base[i][0], base[i][1]); c.lineTo(base[j][0], base[j][1]); c.lineTo(top[j][0], top[j][1]); c.lineTo(top[i][0], top[i][1]); c.closePath(); c.fill();
    c.strokeStyle = RK7.line; c.lineWidth = 1; c.beginPath(); for (const f of [0.35, 0.7]) { c.moveTo(base[i][0], base[i][1] - H * f); c.lineTo(base[j][0], base[j][1] - H * f); } c.stroke();
  }
  c.fillStyle = RK7.top; c.beginPath(); top.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fill();
  c.strokeStyle = RK7.edge; c.lineWidth = 1.5; c.stroke();
  const R = mulberry(poly.length * 131 + Math.round(poly[0][0])), xs = poly.map(p => p[0]), ys = poly.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const inP = (x, y) => { let k = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) k = !k; } return k; };
  c.strokeStyle = RK7.line; c.lineWidth = 1; c.beginPath();
  for (let n = 0; n < 50; n++) { const x = x0 + R() * (x1 - x0), y = y0 + R() * (y1 - y0); if (!inP(x, y) || !inP(x + 18, y)) continue; const [px, py] = gp(x, y, H); c.moveTo(px, py); c.lineTo(px + 6 + R() * 12, py); }
  c.stroke();
}
// A rubble pile: flat-shaded angular boulders (seeded by its spot), a health bar once it has been hit
function pile7c(c, p, time) {
  const R = mulberry(p.k.charCodeAt(0) * 31 + (p.k.charCodeAt(1) || 7) * 7 + p.i), n = p.big ? 14 : 9, y = p.v * DY;
  c.fillStyle = 'rgba(0,0,0,0.35)'; c.beginPath(); c.ellipse(p.u + 4, y + 4, p.r, p.r * DY, 0, 0, 7); c.fill();
  c.fillStyle = RK7.rock[2]; c.beginPath(); c.ellipse(p.u, y, p.r, p.r * DY, 0, 0, 7); c.fill();
  const shake = p.hT && time !== undefined && p.hT > (time - 0.12) ? 1 : 0;
  const rocks = []; for (let i = 0; i < n; i++) { const a = R() * Math.PI * 2, d = Math.sqrt(R()) * p.r * 0.75; rocks.push({ x: p.u + Math.cos(a) * d, y: y + Math.sin(a) * d * DY, s: (p.big ? 14 : 11) + R() * 9, k: R() }); }
  rocks.sort((a, b) => a.y - b.y);
  for (const r of rocks) {
    const h = r.s * (0.8 + 0.5 * (1 - Math.abs(r.y - y) / (p.r * DY + 1))), x = r.x + (shake ? (R() - 0.5) * 2 : 0);
    c.fillStyle = RK7.rock[1]; c.beginPath(); c.moveTo(x - r.s, r.y); c.lineTo(x - r.s * 0.6, r.y - h); c.lineTo(x + r.s * 0.4, r.y - h * 1.1); c.lineTo(x + r.s, r.y - h * 0.2); c.lineTo(x + r.s * 0.7, r.y + r.s * 0.2); c.closePath(); c.fill();
    c.fillStyle = RK7.rock[0]; c.beginPath(); c.moveTo(x - r.s * 0.6, r.y - h); c.lineTo(x + r.s * 0.4, r.y - h * 1.1); c.lineTo(x + r.s * 0.2, r.y - h * 0.4); c.lineTo(x - r.s * 0.5, r.y - h * 0.5); c.closePath(); c.fill();
    c.strokeStyle = RK7.line; c.lineWidth = 1; c.beginPath(); c.moveTo(x - r.s, r.y); c.lineTo(x - r.s * 0.6, r.y - h); c.lineTo(x + r.s * 0.4, r.y - h * 1.1); c.lineTo(x + r.s, r.y - h * 0.2); c.stroke();
  }
  if (p.hp < p.max) { const w = p.big ? 60 : 44, bx = p.u - w / 2, by = y - p.r * DY - 34; c.fillStyle = '#111'; c.fillRect(bx - 1, by - 1, w + 2, 6); c.fillStyle = '#c8a27a'; c.fillRect(bx, by, w * p.hp / p.max, 4); }
}
// The event on the field (drawHaz7b on a rockslide map): announced spots, piles, markers, falling rocks, clearing tracers
function drawRock7c(c, g, time) {
  const X = g.x7b, t = te7b(g);
  c.save();
  for (const a of X.ann) for (const k of a.ks) { // a slide announced: a hatched circle, a dashed ring
    const S = spot7c(k); if (!S) continue; const r = B7C.pile.r[S.kind], y = S.v * DY;
    c.save(); c.beginPath(); c.ellipse(S.u, y, r, r * DY, 0, 0, 7); c.clip();
    c.strokeStyle = 'rgba(245,158,11,0.45)'; c.lineWidth = 2; c.beginPath(); for (let x = S.u - r - 100; x < S.u + r; x += 12) { c.moveTo(x, y + 100); c.lineTo(x + 100, y - 100); } c.stroke(); c.restore();
    c.strokeStyle = RK7.ann; c.lineWidth = 2.5; c.setLineDash([9, 6]); c.lineDashOffset = -time * 20; c.beginPath(); c.ellipse(S.u, y, r, r * DY, 0, 0, 7); c.stroke(); c.setLineDash([]); c.lineDashOffset = 0;
  }
  for (const p of X.rb) pile7c(c, p, time);
  for (const m of X.mt) {
    const k = clamp(1 - (m.t - t) / m.w, 0, 1), ry = m.r * DY;
    c.fillStyle = RK7.markFill; c.beginPath(); c.ellipse(m.u, m.v * DY, m.r * k, ry * k, 0, 0, 7); c.fill();
    c.strokeStyle = RK7.mark; c.lineWidth = 2; c.setLineDash([8, 6]); c.lineDashOffset = -time * 30; c.beginPath(); c.ellipse(m.u, m.v * DY, m.r, ry, 0, 0, 7); c.stroke(); c.setLineDash([]); c.lineDashOffset = 0;
    if (k > 0.7) { const f = (k - 0.7) / 0.3, x = m.u, y = m.v * DY - 300 * (1 - f); c.fillStyle = RK7.rock[1]; c.strokeStyle = RK7.line; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x - 9, y); c.lineTo(x - 4, y - 10); c.lineTo(x + 7, y - 8); c.lineTo(x + 9, y + 2); c.lineTo(x, y + 7); c.closePath(); c.fill(); c.stroke(); }
  }
  c.strokeStyle = '#e7d3b8'; c.lineWidth = 1.5; c.beginPath();
  for (const e of g.ents) { if (e.kind !== 'u' || !(e.rbF > g.t - 0.12) || !(e.rb7 || (e.po && e.po.o === 'clear'))) continue; const p = X.rb.find(q => q.i === (e.rb7 || e.po.id)); if (!p) continue; const a = Math.atan2(e.v - p.v, e.u - p.u); c.moveTo(e.u, e.v * DY - 8); c.lineTo(p.u + Math.cos(a) * p.r * 0.6, (p.v + Math.sin(a) * p.r * 0.6) * DY - 10); }
  c.stroke();
  c.restore();
}
// The minimap: passages, piles (squares), announced spots (rings), rockfall markers (dots)
function drawMinimap7c(c, g, mx, my) {
  const X = g.x7b;
  c.fillStyle = '#c8a27a'; for (const Q of MAP.canyon.pass) c.fillRect(mx(Q.x) - 1, my(Q.y0), 2, Math.max(2, my(Q.y1) - my(Q.y0)));
  c.strokeStyle = RK7.ann; c.lineWidth = 1.2; for (const a of X.ann) for (const k of a.ks) { const S = spot7c(k); if (S) { c.beginPath(); c.arc(mx(S.u), my(S.v), 3.5, 0, 7); c.stroke(); } }
  for (const p of X.rb) { const s = p.big ? 5 : 4; c.fillStyle = '#8b735f'; c.fillRect(mx(p.u) - s / 2, my(p.v) - s / 2, s, s); c.strokeStyle = '#1a1411'; c.lineWidth = 1; c.strokeRect(mx(p.u) - s / 2, my(p.v) - s / 2, s, s); }
  c.fillStyle = RK7.mark; for (const m of X.mt) { c.beginPath(); c.arc(mx(m.u), my(m.v), 1.8, 0, 7); c.fill(); }
}
