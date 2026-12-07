/* ---------- Batch 7g (v3.17): the expansion structures (src/sim/rework-7g.js, BDEF*.exp7), the sites and the Frontier flood ----------
   Flat, crisp shapes in each faction's 5d building language (no glow, blur or soft shadows):
   - Last Fist Outpost: a prefab command block on a gunmetal plinth, a landing pad for drop pods (it is a pod Relay), a comms mast;
   - Bloomhost Hive Bud: a young carapace mound on its creep bed, a tunnel orifice in front (it is a tunnel exit), sacs and spines;
   - Axiarch Power Anchor: a tall team obelisk over an obsidian plinth, three floating shards and a ring (its shield field).
   A structure shut down (b.off7 never set on the structure itself; the buildings on its pads) is drawn dark with a broken-link mark. */
function outpostBody7g(c, T, tier) {
  const F = tf5(T);
  fr5(c, 0, 0, 30, 30, 27, 27, 0, 5, G5);
  pad5(c, 12, 12, 11, 5);
  ib5(c, -8, -8, 13, 13, 5, 16, F); fr5(c, -8, -8, 14, 14, 11, 11, 21, 3, G5, 0.6);
  slit5(c, T, fL5(-8, -8, 13, -6, 6, 13, 15.5));
  haz5(c, fR5(-8, -8, 13, -10, 10, 6, 9), 6);
  barrier5(c, T, 18, -14, 5, 3); barrier5(c, T, -18, 16, 3, 5);
  mast5(c, -14, -14, 24, 22); lampH5(c, -2, -14, 22);
}
function outpostLive7g(c, T, t, b) {
  const [x, y] = pt(-14, -14, 47), k = blink(t, b ? b.id : 0);
  c.fillStyle = `rgba(${T.glow},${0.45 + 0.5 * k})`; c.beginPath(); c.arc(x, y, 1.8, 0, 7); c.fill();
  const [px, py] = pt(12, 12, 6), q = (t * 0.5) % 1; // the pad's ring: a pod lands here
  c.strokeStyle = `rgba(242,194,58,${0.7 * (1 - q)})`; c.lineWidth = 0.9; c.beginPath(); c.ellipse(px, py, 13.5 * (0.4 + 0.6 * q), 8.3 * (0.4 + 0.6 * q), 0, 0, 7); c.stroke();
}
function budBody7g(c, T, tier) {
  bbed5(c, 26, T, 1);
  bm5(c, T, 0, -2, 24, 0, 12, false);
  bm5(c, T, -2, -4, 17, 6, 22, true); bseams5(c, -2, -4, 17, 6, 22, 2);
  for (const [u, v, h, l] of [[-14, -10, 18, -3], [8, -16, 15, 3], [-18, 6, 12, -4]]) bsp5(c, u, v, 8, h, 2.2, l);
  bsac5(c, T, 10, 6, 6, 4.5, 0.55); bsac5(c, T, -10, 12, 4, 3.6, 0.5);
  const [x, y] = pt(12, 16, 1); c.fillStyle = SW_DARK; c.beginPath(); c.ellipse(x, y, 8, 4.6, 0, 0, 7); c.fill(); outline(c, 0.7); // the tunnel orifice
  c.strokeStyle = SW_BONE; c.lineWidth = 0.9; for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; c.beginPath(); c.moveTo(x + Math.cos(a) * 8, y + Math.sin(a) * 4.6); c.lineTo(x + Math.cos(a) * 5.5, y + Math.sin(a) * 3.2); c.stroke(); }
}
function budLive7g(c, T, t, b) {
  const [x, y] = pt(12, 16, 1), k = 0.5 + 0.5 * Math.sin(t * 2.2 + (b ? b.id : 0));
  c.fillStyle = `rgba(${T.glow},${0.35 + 0.4 * k})`; c.beginPath(); c.ellipse(x, y + 0.3, 4.6 * (0.6 + 0.4 * k), 2.6 * (0.6 + 0.4 * k), 0, 0, 7); c.fill();
}
function anchorBody7g(c, T, tier) {
  aplinth5(c, T, 28, 1);
  as5(c, T, 0, 0, 14, 14, 6, 5, false, 12, 12);
  aob5(c, T, 0, 0, 6, 14, 40, true); aline5(c, T, [[[0, 0, 11], [0, 0, 14]]]);
  for (const [u, v] of [[-20, 4], [16, -14], [10, 20]]) { aob5(c, T, u, v, 3, 10, 14, false); aline5(c, T, [[[u, v, 5], [u, v, 10]]]); }
}
function anchorLive7g(c, T, t, b) {
  const q = (t * 0.35 + (b ? b.id * 0.13 : 0)) % 1, [x, y] = pt(0, 0, 8), r = 22 + q * 14; // the field's ring going out
  c.strokeStyle = `rgba(${T.glow},${0.6 * (1 - q)})`; c.lineWidth = 1; c.beginPath(); c.ellipse(x, y, r * 1.2247, r * 0.7071, 0, 0, 7); c.stroke();
  const [cx, cy] = pt(-4, 4, 34); c.fillStyle = `rgba(${T.glow},${0.6 + 0.3 * Math.sin(t * 2.5)})`; poly(c, [[cx, cy - 4], [cx + 2.4, cy], [cx, cy + 4], [cx - 2.4, cy]]); c.fill();
}
BART.exp7 = [outpostBody7g, outpostLive7g]; BART_BH.exp7 = [budBody7g, budLive7g]; BART_AX.exp7 = [anchorBody7g, anchorLive7g];
for (const [D, A] of [[DRAW_B, BART], [DRAW_B_BH, BART_BH], [DRAW_B_AX, BART_AX]]) D.exp7 = (c, T, t, b, tier) => { A.exp7[0](c, T, tier); A.exp7[1](c, T, t, b, tier); };

/* ---- a building shut down (its expansion's structure gone, or not finished): dark, with a broken-link mark (drawBuilding) ---- */
function drawOff7g(c, d, time, id) {
  c.fillStyle = 'rgba(6,8,12,0.5)'; c.beginPath(); c.ellipse(0, -d.h * 0.45, d.half * 1.5, d.h * 0.6 + d.half * 0.4, 0, 0, 7); c.fill();
  const y = -d.h * 0.35, a = 0.7 + 0.3 * Math.sin(time * 4 + id);
  c.save(); c.translate(d.half * 1.35, 0);
  c.fillStyle = 'rgba(12,8,8,0.82)'; c.beginPath(); c.arc(0, y, 12, 0, 7); c.fill();
  c.strokeStyle = `rgba(240,90,70,${a})`; c.lineWidth = 2; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-6, y + 3); c.lineTo(-2, y - 1); c.moveTo(2, y + 1); c.lineTo(6, y - 3); c.moveTo(-1.5, y - 5); c.lineTo(1.5, y + 5); c.stroke(); c.lineCap = 'butt';
  c.restore();
}

/* ---- the sites on the ground (drawn with the nodes): a flat ring with four pad marks; claimed: the owner's colour; the claim
   building up: a ring filling ---- */
function drawSites7g(c, g, time, selPad) {
  if (!g.ex7 || !MAP.sites) return;
  const me = myS(), F = g.fog && g.fog[me], R = B7G.ex.r;
  for (let i = 0; i < MAP.sites.length; i++) {
    const S = MAP.sites[i], [su, sv] = S.at, w = P(su, sv), st = exB7g(g, i);
    const known = st && (st.side === me || visibleTo(g, me, st) || (F && F.ghosts && F.ghosts[st.id]));
    const col = known ? TEAM[st.side].glow : S.kind === 'safe' ? '200,215,170' : '240,200,120';
    c.strokeStyle = `rgba(${col},${selPad === EXP7 + i * 5 ? 0.95 : 0.7})`; c.lineWidth = 2; c.setLineDash(S.kind === 'safe' ? [] : [10, 7]);
    c.beginPath(); c.ellipse(w.x, w.y, R, R * DY, 0, 0, 7); c.stroke(); c.setLineDash([]);
    for (let k = 1; k <= 4; k++) { // the four pads (a flat square each; a pad with a building on it shows the building)
      const slot = EXP7 + i * 5 + k, ps = exPos7(slot), q = P(ps.u, ps.v), h = PAD_H * 0.8;
      if (g.ents.some(e => e.kind === 'b' && e.slot === slot && e.hp > 0 && (e.side === me || visibleTo(g, me, e)))) continue;
      const P4 = [pt(-h, -h), pt(h, -h), pt(h, h), pt(-h, h)].map(([a, b]) => [q.x + a, q.y + b]);
      poly(c, P4); c.fillStyle = 'rgba(26,30,44,0.45)'; c.fill();
      c.strokeStyle = selPad === slot ? 'rgba(255,211,77,0.95)' : `rgba(${col},0.55)`; c.lineWidth = 1.4; c.stroke();
    }
    if (!st) { // an empty site: a flag in the middle
      c.fillStyle = `rgba(${col},0.9)`; c.fillRect(w.x - 1, w.y - 26, 2, 24);
      c.beginPath(); c.moveTo(w.x + 1, w.y - 26); c.lineTo(w.x + 15, w.y - 21); c.lineTo(w.x + 1, w.y - 16); c.closePath(); c.fill();
    }
  }
}

/* ---- the Frontier flood (EV7B.T.frontier, kind 'fl7g'): its levels as flat polygons; shallow light, deep dark; the next stage's
   ground a dashed outline (the ripple line) 10 s before it fills ---- */
function drawFlood7g(c, g, time) {
  const E = g.x7b; if (!E || !MAP.flood || !(EV7B.T[MAP.id] && EV7B.T[MAP.id].kind === 'fl7g')) return;
  const z = E.z[0] || { s: 0, d: 0 }, A = E.za[0] || { s: 0, d: 0 }; // now, and 10 s ahead (update7b)
  for (const L of MAP.flood) {
    const bit = 1 << L.lvl, deep = z.d & bit, sh = z.s & bit, next = (A.d & bit && !deep) || (A.s & bit && !sh && !deep);
    if (!deep && !sh && !next) continue;
    c.beginPath(); L.poly.forEach((p, j) => { const q = P(p[0], p[1]); j ? c.lineTo(q.x, q.y) : c.moveTo(q.x, q.y); }); c.closePath();
    if (deep) { c.fillStyle = 'rgba(28,62,104,0.62)'; c.fill(); }
    else if (sh) { c.fillStyle = 'rgba(70,130,180,0.36)'; c.fill(); }
    if (next) { c.strokeStyle = `rgba(150,205,255,${0.6 + 0.3 * Math.sin(time * 5)})`; c.lineWidth = 2; c.setLineDash([9, 7]); c.lineDashOffset = -time * 20; c.stroke(); c.setLineDash([]); c.lineDashOffset = 0; }
    else { c.strokeStyle = deep ? 'rgba(120,170,220,0.55)' : 'rgba(170,210,240,0.5)'; c.lineWidth = 1.2; c.stroke(); }
  }
}
// the minimap: shallow and deep water as flat polygons (drawMinimap7b)
function drawMinimap7g(c, g, mx, my) {
  const z = g.x7b.z[0]; if (!z || !MAP.flood) return;
  for (const L of MAP.flood) {
    const bit = 1 << L.lvl, deep = z.d & bit; if (!deep && !(z.s & bit)) continue;
    c.fillStyle = deep ? '#1d4ed8' : 'rgba(96,165,250,0.75)';
    c.beginPath(); L.poly.forEach((p, j) => j ? c.lineTo(mx(p[0]), my(p[1])) : c.moveTo(mx(p[0]), my(p[1]))); c.closePath(); c.fill();
  }
}
