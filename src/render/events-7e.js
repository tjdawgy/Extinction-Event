/* ---------- Batch 7e (v3.13): The Citadel on the field and the minimap ----------
   Flat, crisp shapes only (no glow, blur, halos, gradients or filters): the fortress floor as a flat paved square, each standing wall
   section as a raised block (a lit top, a darker face toward the viewer, hard block lines), each gate a dark opening with a chevron
   on both sides, a breach a gap with flat broken stones, the fallen walls a low line of flat rubble; a wall section announced for the
   Stage 2 breach as a hatched block with a dashed outline. Everyone sees the fortress (it is the world, not a unit): no fog check. */
const CT7 = { floor: '#2c2a33', floorLine: '#3a3743', top: '#8a8494', face: '#4a4552', line: '#2c2832', edge: '#c3bccd', gate: '#14121a', rub: ['#77707f', '#5d5766', '#4a4552'], ann: '#f59e0b' };
const WALL7E_H = 26;
function block7e(c, a, b, d, e, H) { // a raised block over the ground rectangle [a, b] to [d, e]
  const [x0, yt] = gp(a, b, H), [x1, yb] = gp(d, e, H), [, ybase] = gp(d, e);
  c.fillStyle = 'rgba(0,0,0,0.3)'; c.fillRect(x0 + 5, yt + H + 3, x1 - x0, yb - yt + 2);
  c.fillStyle = CT7.face; c.fillRect(x0, yb, x1 - x0, ybase - yb);
  c.fillStyle = CT7.top; c.fillRect(x0, yt, x1 - x0, yb - yt);
  c.strokeStyle = CT7.line; c.lineWidth = 1; c.beginPath();
  for (let x = x0 + 14; x < x1 - 4; x += 14) { c.moveTo(x, yb); c.lineTo(x, ybase); }
  c.moveTo(x0, yb + (ybase - yb) / 2); c.lineTo(x1, yb + (ybase - yb) / 2); c.stroke();
  c.strokeStyle = CT7.edge; c.lineWidth = 1.2; c.strokeRect(x0, yt, x1 - x0, yb - yt);
}
function rubble7e(c, a, b, d, e, seed) { // flat broken stones over a ground rectangle
  const R = mulberry(seed), n = Math.max(3, Math.round((d - a + e - b) / 12));
  for (let i = 0; i < n; i++) {
    const u = a + R() * (d - a), v = b + R() * (e - b), s = 4 + R() * 5, [x, y] = gp(u, v);
    c.fillStyle = CT7.rub[i % 3]; c.beginPath(); c.moveTo(x - s, y + s * 0.3); c.lineTo(x - s * 0.3, y - s * 0.6); c.lineTo(x + s, y - s * 0.2); c.lineTo(x + s * 0.5, y + s * 0.5); c.closePath(); c.fill();
    c.strokeStyle = CT7.line; c.lineWidth = 1; c.stroke();
  }
}
// The fortress (drawn each frame on the ground layer, before units)
function drawCitadel7e(c, g, time) {
  const F = MAP.citadel; if (!F) return;
  const X = g && g.x7e, [cx, cy] = F.c, x0 = cx - F.hx, x1 = cx + F.hx, y0 = cy - F.hy, y1 = cy + F.hy;
  c.save();
  { const [a, b] = gp(x0, y0), [d, e] = gp(x1, y1); c.fillStyle = CT7.floor; c.fillRect(a, b, d - a, e - b); c.strokeStyle = CT7.floorLine; c.lineWidth = 1; c.beginPath(); for (let x = x0 + 34; x < x1; x += 34) { const [p] = gp(x, 0); c.moveTo(p, b); c.lineTo(p, e); } for (let y = y0 + 34; y < y1; y += 34) { const [, q] = gp(0, y); c.moveTo(a, q); c.lineTo(d, q); } c.stroke(); }
  // breaches and the fallen walls: rubble where the wall stood
  if (X && X.col) for (const w of walls7e(MAP)) { const [a, b, d, e] = w.r; rubble7e(c, a, b, d, e, Math.round(a * 7 + b)); }
  else if (X) for (const id of X.br) { const r = brk7e(MAP, id); if (r) rubble7e(c, r[0], r[1], r[2], r[3], Math.round(r[0] * 3 + r[1])); }
  // the gates: a dark opening and a chevron on both sides (while the walls stand)
  if (!(X && X.col)) for (const gx of [x0 + F.t / 2, x1 - F.t / 2]) {
    const [a, b] = gp(gx - F.t / 2, cy - F.gate), [d, e] = gp(gx + F.t / 2, cy + F.gate);
    c.fillStyle = CT7.gate; c.fillRect(a, b, d - a, e - b);
    c.strokeStyle = CT7.edge; c.lineWidth = 2;
    for (const s of [-1, 1]) { const [px, py] = gp(gx + s * (F.t / 2 + 10), cy); c.beginPath(); c.moveTo(px - s * 5, py - 7); c.lineTo(px + s * 2, py); c.lineTo(px - s * 5, py + 7); c.stroke(); }
  }
  // the walls standing, back (north) to front (south)
  const up = wallsUp7e(g).slice().sort((p, q) => p[3] - q[3]);
  for (const [a, b, d, e] of up) block7e(c, a, b, d, e, WALL7E_H);
  // the wall announced for the Stage 2 breach: hatched, with a dashed outline, until it breaks
  if (X && X.a2 && !X.col && X.br.length < 2) for (const id of brkIds7e(X.bk)) {
    if (X.br.includes(id)) continue;
    const r = brk7e(MAP, id), [a, b] = gp(r[0], r[1], WALL7E_H), [d, e] = gp(r[2], r[3]);
    c.save(); c.beginPath(); c.rect(a, b, d - a, e - b); c.clip();
    c.strokeStyle = 'rgba(245,158,11,0.75)'; c.lineWidth = 2; c.beginPath(); for (let x = a - 60; x < d + 10; x += 9) { c.moveTo(x, e); c.lineTo(x + (e - b), b); } c.stroke(); c.restore();
    c.strokeStyle = CT7.ann; c.lineWidth = 2; c.setLineDash([6, 4]); c.lineDashOffset = -time * 20; c.strokeRect(a, b, d - a, e - b); c.setLineDash([]); c.lineDashOffset = 0;
  }
  if (X && X.a3 && !X.col) { const [a, b] = gp(x0, y0, WALL7E_H), [d, e] = gp(x1, y1); c.strokeStyle = CT7.ann; c.lineWidth = 2; c.setLineDash([8, 6]); c.lineDashOffset = -time * 20; c.strokeRect(a - 4, b - 4, d - a + 8, e - b + 8); c.setLineDash([]); c.lineDashOffset = 0; }
  c.restore();
}
// The minimap: the walls standing as light lines (a breach a gap), the fallen walls dotted
function drawMinimap7e(c, g, mx, my) {
  const F = MAP.citadel; if (!F) return;
  const X = g && g.x7e;
  if (X && X.col) { c.strokeStyle = 'rgba(200,190,215,0.5)'; c.lineWidth = 1; c.setLineDash([2, 2]); c.strokeRect(mx(F.c[0] - F.hx), my(F.c[1] - F.hy), mx(F.c[0] + F.hx) - mx(F.c[0] - F.hx), my(F.c[1] + F.hy) - my(F.c[1] - F.hy)); c.setLineDash([]); return; }
  c.fillStyle = '#d6cfe2';
  for (const [a, b, d, e] of wallsUp7e(g)) c.fillRect(mx(a), my(b), Math.max(1.5, mx(d) - mx(a)), Math.max(1.5, my(e) - my(b)));
}
