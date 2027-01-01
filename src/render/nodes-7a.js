/* ---------- Batch 7a (v3.07): node types drawn (b7a; nothing here runs without n.t7) ----------
   Each typed node: its own prop on the ground, and a badge above it with the type's icon in its holder's colour, so the type reads
   at a glance; the Gun's and Spring's reach as a faint ring while held; Last Fist drop pods on their way (a marker that closes on the
   landing spot, then the pod's streak). The capture ring is drawNodeZone's, as before. */
const ICON7 = { // the icon paths, in a 16-px box centred on 0
  ref(c) { c.beginPath(); c.moveTo(0, -6); c.lineTo(4.5, 0); c.lineTo(0, 6); c.lineTo(-4.5, 0); c.closePath(); c.fill(); },
  tower(c) { c.beginPath(); c.ellipse(0, 0, 6.5, 3.8, 0, 0, 7); c.fill(); c.fillStyle = '#10131c'; c.beginPath(); c.arc(0, 0, 2.2, 0, 7); c.fill(); },
  forge(c) { c.fillRect(-6, -1, 12, 3.4); c.fillRect(-3, 2.4, 6, 3.6); c.fillRect(-1.2, -6.5, 2.4, 5.5); c.fillRect(-4.5, -7, 9, 2.4); },
  relay(c) { for (const y of [-5, 0]) { c.beginPath(); c.moveTo(-5.5, y); c.lineTo(0, y + 4.5); c.lineTo(5.5, y); c.lineTo(5.5, y + 2.2); c.lineTo(0, y + 6.7); c.lineTo(-5.5, y + 2.2); c.closePath(); c.fill(); } },
  spring(c) { c.beginPath(); c.moveTo(0, -6.5); c.bezierCurveTo(4, -1, 5, 1, 5, 2.4); c.arc(0, 2.4, 5, 0, Math.PI); c.bezierCurveTo(-5, 1, -4, -1, 0, -6.5); c.fill(); },
  gun(c) { c.lineWidth = 2; c.beginPath(); c.arc(0, 0, 4.6, 0, 7); c.stroke(); c.beginPath(); c.moveTo(0, -7); c.lineTo(0, 7); c.moveTo(-7, 0); c.lineTo(7, 0); c.stroke(); },
  cache(c) { c.fillRect(-6, -5, 12, 10); c.fillStyle = '#10131c'; c.fillRect(-6, -1, 12, 1.6); c.fillRect(-0.8, -5, 1.6, 10); },
  vault(c) { c.beginPath(); c.moveTo(-6.5, -2); c.lineTo(0, -7); c.lineTo(6.5, -2); c.closePath(); c.fill(); c.fillRect(-6, -1, 12, 1.8); for (const x of [-4.6, -1, 2.6]) c.fillRect(x, 1.2, 2, 3.6); c.fillRect(-6.5, 5, 13, 1.8); }, // v3.13 (b7e): the Vault, a treasury
};
// The badge: a dark disc, the icon in the holder's colour (neutral: pale), the Cache greyed once depleted
function badge7(c, t, x, y, owner, dim, s = 1) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = 'rgba(12,15,24,0.82)'; c.beginPath(); c.arc(0, 0, 9.5, 0, 7); c.fill();
  c.strokeStyle = owner === null || owner === undefined ? 'rgba(221,210,255,0.8)' : teamMark(owner); c.lineWidth = 1.4; c.stroke();
  const col = dim ? '#6b6f7c' : owner === null || owner === undefined ? '#e6defc' : TEAM[owner].light || TEAM[owner].main;
  c.fillStyle = col; c.strokeStyle = col; ICON7[t](c);
  c.restore();
}
// The prop on the ground (types other than the Refinery, which keeps its crystal, and map watchtowers, which keep their mast)
function drawNode7(c, n, time) {
  const w = P(n.u, n.v), rgb = n.owner === null ? '210,195,255' : TEAM[n.owner].glow, main = n.owner === null ? '#ddd2ff' : TEAM[n.owner].main, t = n.t7;
  c.save(); c.translate(w.x, w.y); c.scale(BS, BS);
  if (t === 'tower') { c.restore(); drawTower(c, n, time); }
  else if (t === 'forge') {
    box(c, 0, 0, 20, 16, 0, 16, MAT.dark); box(c, 8, -4, 4, 4, 16, 18, MAT.metal);
    const [x, y] = pt(-4, 0, 16); glow(c, x, y, 5, n.owner === null ? '255,170,80' : rgb, 0.45 + 0.25 * Math.sin(time * 5 + n.u));
    c.fillStyle = main; const [ax, ay] = pt(-4, 0, 17); c.fillRect(ax - 6, ay - 2, 12, 3);
    c.restore();
  } else if (t === 'relay') {
    box(c, 0, 0, 16, 16, 0, 4, MAT.dark);
    for (const k of [-1, 1]) cyl(c, k * 9, 0, 2.5, 3, 34, M.h, M.m, '#9aa7ba');
    const z = 30 + Math.sin(time * 2.4 + n.u) * 3, [x, y] = pt(0, 0, z);
    c.strokeStyle = main; c.lineWidth = 2.2; c.beginPath(); c.ellipse(x, y, 11, 4.5, 0, 0, 7); c.stroke();
    glow(c, x, y, 4, rgb, 0.4);
    c.restore();
  } else if (t === 'spring') {
    const [x, y] = pt(0, 0, 1);
    c.fillStyle = 'rgba(40,52,70,0.95)'; c.beginPath(); c.ellipse(x, y, 20, 8.5, 0, 0, 7); c.fill();
    c.fillStyle = n.owner === null ? 'rgba(120,220,200,0.55)' : `rgba(${rgb},0.55)`; c.beginPath(); c.ellipse(x, y, 16, 6.5, 0, 0, 7); c.fill();
    const k = (time * 0.6 + n.u * 0.01) % 1; c.strokeStyle = `rgba(230,255,250,${0.5 * (1 - k)})`; c.lineWidth = 1; c.beginPath(); c.ellipse(x, y, 4 + 11 * k, 1.8 + 4.6 * k, 0, 0, 7); c.stroke();
    c.restore();
  } else if (t === 'gun') {
    box(c, 0, 0, 22, 22, 0, 8, MAT.dark); cyl(c, 0, 0, 9, 7, 18, M.h, M.m, '#9aa7ba');
    const [x, y] = pt(0, 0, 22), A = n.aim7 && n.owner !== null ? Math.atan2((n.aim7[1] - n.v) * DY, n.aim7[0] - n.u) : (n.u < MAP.size.w / 2 ? 0 : Math.PI);
    c.strokeStyle = M.d; c.lineWidth = 5; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(A) * 24, y + Math.sin(A) * 24); c.stroke();
    c.strokeStyle = main; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(A) * 10, y + Math.sin(A) * 10); c.stroke();
    c.fillStyle = main; c.beginPath(); c.arc(x, y, 4, 0, 7); c.fill();
    c.restore();
  } else if (t === 'cache') {
    const dim = !!n.dp7, A = dim ? MAT.dark : MAT.metal;
    box(c, -7, 0, 12, 12, 0, 11, A); box(c, 7, -3, 11, 11, 0, 9, A); box(c, 0, 2, 10, 10, 11, 9, A);
    if (!dim) { const [x, y] = pt(0, 2, 22); glow(c, x, y, 4, '255,214,110', 0.4 + 0.25 * Math.sin(time * 3 + n.u)); }
    c.restore();
  } else if (t === 'vault') { // v3.13 (b7e): the Vault: a stone treasury, its door and trim in the holder's colour
    box(c, 0, 0, 30, 22, 0, 5, MAT.dark); box(c, 0, 0, 24, 16, 5, 14, MAT.metal); box(c, 0, 0, 28, 20, 19, 4, MAT.dark);
    c.fillStyle = main; const [dx, dy] = pt(0, 8, 12); c.fillRect(dx - 4, dy - 6, 8, 10); const [tx, ty] = pt(0, 10, 22); c.fillRect(tx - 13, ty - 1, 26, 2);
    c.fillStyle = '#ffd36e'; const [gx, gy] = pt(0, 0, 25); c.beginPath(); c.moveTo(gx - 5, gy); c.lineTo(gx, gy - 6); c.lineTo(gx + 5, gy); c.closePath(); c.fill();
    c.restore();
  } else c.restore();
}
// Over every typed node: its badge (drawn after the units, so it stays readable)
function drawBadges7(c, g, ns = g.nodes) {
  if (!g.n7) return;
  for (const n of ns) { if (!n.t7) continue; const w = P(n.u, n.v, n.type === 'watchtower' || n.t7 === 'tower' ? 84 : 62); badge7(c, n.t7, w.x, w.y, n.owner, !!n.dp7, 0.9); }
}
// The Gun's and the Spring's reach while held; drop pods on their way
function drawZones7(c, g, time, lit, ns = g.nodes) {
  if (!g.n7) return;
  for (const n of ns) {
    if (n.owner === null || (n.t7 !== 'gun' && n.t7 !== 'spring')) continue;
    const r = n.t7 === 'gun' ? gunR7(g) : N7.spring.r, w = P(n.u, n.v); // v3.16 (b7f2): The Citadel's shorter reach (gunR7)
    c.setLineDash([4, 6]); c.strokeStyle = n.t7 === 'gun' ? `rgba(${TEAM[n.owner].glow},0.28)` : 'rgba(120,255,200,0.28)'; c.lineWidth = 1.2;
    c.beginPath(); c.ellipse(w.x, w.y, r, r * DY, 0, 0, 7); c.stroke(); c.setLineDash([]);
  }
  for (const p of g.pods7 || []) {
    if (p.side !== myS() && !g.spectate && !lit(p.u, p.v)) continue;
    const k = clamp((g.t - p.t0) / (p.at - p.t0), 0, 1), w = P(p.u, p.v), R = 22 - 12 * k;
    c.strokeStyle = TEAM[p.side].main; c.lineWidth = 1.6; c.beginPath(); c.ellipse(w.x, w.y, R, R * DY, 0, 0, 7); c.stroke();
    c.beginPath(); c.moveTo(w.x - R - 4, w.y); c.lineTo(w.x - R + 3, w.y); c.moveTo(w.x + R - 3, w.y); c.lineTo(w.x + R + 4, w.y); c.stroke();
    if (k > 0.8) { const f = (k - 0.8) / 0.2, y = w.y - 160 * (1 - f); c.strokeStyle = 'rgba(255,220,160,0.8)'; c.lineWidth = 3; c.beginPath(); c.moveTo(w.x, y - 30); c.lineTo(w.x, y); c.stroke(); c.fillStyle = M.l; c.fillRect(w.x - 3, y - 6, 6, 8); }
  }
}
// The minimap: a typed node's mark (the Refinery keeps the diamond)
function mmNode7(c, n, x, y, r) {
  c.save(); c.strokeStyle = c.fillStyle; c.translate(x, y); c.scale(r / 6.5, r / 6.5); c.lineWidth = 1.5; ICON7[n.dp7 ? 'cache' : n.t7](c); c.restore();
}
