/* ---------- Batch 7b (v3.08): the map's extinction event on the field and the minimap ----------
   Flat, crisp shapes only (no glow, blur, halos or filters): lava and water as flat bands over their lanes with a crisp
   edge, the band where the lava will be in a few seconds as a hatched strip, the water's next edge as a dashed ripple line, meteor
   markers as a flat disc that fills as the impact nears with a dashed ring, the falling meteor as a solid streak and dot. Everyone
   sees the event (it is the world, not a unit): no fog check. Dormant nodes are drawn dimmed with a grey ring. */
const HZ7 = {
  lava: { fill: '#c2410c', edge: '#7c2d12', top: '#f97316' },
  deep: { fill: '#1e4f8c', edge: '#0f2e57', top: '#3b82c4' },
  shallow: { fill: 'rgba(80,150,210,0.42)', edge: '#4f8fc4' },
};
// The ground a zone covers on lane k, from x a to x b: a flat polygon along the lane's band (sampled every 20 px)
function bandPath7b(c, k, a, b) {
  const ln = MAP.lanes[k], hw = ln.width / 2 + EV7B.band, n = Math.max(2, Math.ceil((b - a) / 20)), top = [], bot = [];
  for (let i = 0; i <= n; i++) { const x = a + (b - a) * i / n, y = laneY(ln, x); top.push([x, (y - hw) * DY]); bot.push([x, (y + hw) * DY]); }
  c.beginPath(); top.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); for (let i = bot.length - 1; i >= 0; i--) c.lineTo(bot[i][0], bot[i][1]); c.closePath();
}
function drawHaz7b(c, g, time) {
  const X = g.x7b; if (!X || g.noStorm) return;
  if (X.m === 'meteor') return drawMeteors7b(c, g, time);
  if (X.m === 'rock') return drawRock7c(c, g, time); // v3.10 (b7c): rockslides (src/render/events-7c.js)
  if (X.m === 'sea') return drawSea7d(c, g, time); // v3.11 (b7d): the rising sea (src/render/events-7d.js)
  if (X.m === 'fl7g') return drawFlood7g(c, g, time); // v3.17 (b7g): the Frontier flood (src/render/expansions-7g.js)
  const mid = X.mid;
  c.save(); c.lineJoin = 'round';
  for (const Z of X.z) { // shallow first (wider), then deep or lava
    if (Z.s > Z.d) { bandPath7b(c, Z.k, mid - Z.s, mid + Z.s); c.fillStyle = HZ7.shallow.fill; c.fill(); c.strokeStyle = HZ7.shallow.edge; c.lineWidth = 1.5; c.stroke(); }
    if (Z.d > 0) {
      const H = X.m === 'lava' ? HZ7.lava : HZ7.deep;
      bandPath7b(c, Z.k, mid - Z.d, mid + Z.d); c.fillStyle = H.fill; c.fill(); c.strokeStyle = H.edge; c.lineWidth = 2; c.stroke();
      // flat crisp crests: short strokes drifting along the band (lava cracks, water waves)
      const ln = MAP.lanes[Z.k], hw = ln.width / 2; c.strokeStyle = H.top; c.lineWidth = 2;
      c.beginPath();
      for (let x = mid - Z.d + 14; x < mid + Z.d - 14; x += 46) for (let r = -1; r <= 1; r++) {
        const xx = x + ((time * (X.m === 'lava' ? 9 : 16) + r * 17) % 46), y = (laneY(ln, xx) + r * hw * 0.55) * DY;
        if (xx > mid + Z.d - 10) continue; c.moveTo(xx - 7, y); c.lineTo(xx + 7, y);
      }
      c.stroke();
    }
  }
  // what comes next: lava where it will be a few seconds from now (a hatched strip), the water's next edge (a dashed ripple line)
  for (const A of X.za) {
    const Z = X.z.find(z => z.k === A.k) || { s: 0, d: 0 };
    if (X.m === 'lava' && A.d > Z.d + 1) for (const sg of [-1, 1]) {
      const a = sg < 0 ? mid - A.d : mid + Z.d, b = sg < 0 ? mid - Z.d : mid + A.d;
      c.save(); bandPath7b(c, A.k, a, b); c.clip(); c.fillStyle = 'rgba(234,88,12,0.28)'; c.fillRect(a, -2000, b - a, 4000);
      c.strokeStyle = '#ea580c'; c.lineWidth = 2; c.beginPath(); for (let x = a - 400; x < b + 40; x += 14) { c.moveTo(x, 1000); c.lineTo(x + 400, -1000); } c.stroke(); c.restore();
    }
    const wet = Math.max(A.s, A.d), now = Math.max(Z.s, Z.d);
    if (X.m === 'flood' && wet > now + 1) {
      const ln = MAP.lanes[A.k], hw = ln.width / 2 + EV7B.band; c.strokeStyle = '#9fd0f5'; c.lineWidth = 2; c.setLineDash([7, 5]); c.lineDashOffset = -time * 12;
      for (const x of [mid - wet, mid + wet]) { const y = laneY(ln, x); c.beginPath(); for (let i = 0; i <= 8; i++) { const yy = y - hw + 2 * hw * i / 8, xx = x + Math.sin(i * 1.3 + time * 3) * 4; i ? c.lineTo(xx, yy * DY) : c.moveTo(xx, yy * DY); } c.stroke(); }
      c.setLineDash([]); c.lineDashOffset = 0;
    }
  }
  c.restore();
}
// Classic: each meteor's marker (fills as the impact nears), the meteor falling for the last moments
function drawMeteors7b(c, g, time) {
  const X = g.x7b, t = te7b(g);
  for (const m of X.mt) {
    const k = clamp(1 - (m.t - t) / m.w, 0, 1), ry = m.r * DY;
    c.fillStyle = marsOn() ? 'rgba(70,10,6,0.5)' : m.big ? 'rgba(220,38,38,0.30)' : 'rgba(239,68,68,0.24)'; c.beginPath(); c.ellipse(m.u, m.v * DY, m.r * k, ry * k, 0, 0, 7); c.fill();
    if (marsOn()) { marsMeteor(c, m, k, ry, time); continue; } // v3.35: dark and bone on the red ground (src/render/mars.js)
    c.strokeStyle = m.big ? '#dc2626' : '#f87171'; c.lineWidth = m.big ? 3 : 2; c.setLineDash([8, 6]); c.lineDashOffset = -time * 30;
    c.beginPath(); c.ellipse(m.u, m.v * DY, m.r, ry, 0, 0, 7); c.stroke(); c.setLineDash([]); c.lineDashOffset = 0;
    c.strokeStyle = '#fecaca'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(m.u - 6, m.v * DY); c.lineTo(m.u + 6, m.v * DY); c.moveTo(m.u, m.v * DY - 4); c.lineTo(m.u, m.v * DY + 4); c.stroke();
    if (k > 0.72) { // the fall: a solid streak and the rock
      const f = (k - 0.72) / 0.28, x = m.u - 160 * (1 - f), y = m.v * DY - 420 * (1 - f), s = m.big ? 2 : 1;
      c.strokeStyle = '#fb923c'; c.lineWidth = 5 * s; c.beginPath(); c.moveTo(x + 50, y - 130); c.lineTo(x, y); c.stroke();
      c.fillStyle = '#fde68a'; c.strokeStyle = '#78350f'; c.lineWidth = 1.5; c.beginPath(); c.arc(x, y, 6 * s, 0, 7); c.fill(); c.stroke();
    }
  }
}
// A dormant node: dimmed by its caller (drawNode), a grey ring on the ground here
function drawDormant7b(c, g) {
  c.save(); c.strokeStyle = '#9ca3af'; c.lineWidth = 2; c.setLineDash([5, 4]);
  for (const n of g.nodes) if (n.dm7) { const r = (n.r || NODE_R) * 0.8; c.beginPath(); c.ellipse(n.u, (n.v || 0) * DY, r, r * DY, 0, 0, 7); c.stroke(); }
  c.restore();
}
// The minimap: the hazards as flat strips, meteor markers as dots, the countdown to the next stage inside the frame
function drawMinimap7b(c, g, w, h, mx, my) {
  const X = g.x7b; if (!X || g.noStorm) return;
  const deep = mmDeep();
  if (X.m === 'fl7g') drawMinimap7g(c, g, mx, deep ? my : (v => my(v * 0.5))); // v3.17 (b7g): the Frontier flood (src/render/expansions-7g.js)
  else for (const Z of X.z) {
    const ln = MAP.lanes[Z.k], lw = Math.max(3, ln.width / mmDepth() * (h / 2 - 4));
    for (const [hw, col] of [[Z.s, 'rgba(96,165,250,0.75)'], [Z.d, X.m === 'lava' ? '#f97316' : '#1d4ed8']]) {
      if (!(hw > 0)) continue;
      c.strokeStyle = col; c.lineWidth = lw; c.beginPath();
      const a = X.mid - hw, b = X.mid + hw, n = 8; for (let i = 0; i <= n; i++) { const x = a + (b - a) * i / n, y = deep ? my(laneY(ln, x)) : h / 2; i ? c.lineTo(mx(x), y) : c.moveTo(mx(x), y); } c.stroke();
    }
  }
  if (X.m === 'rock') drawMinimap7c(c, g, mx, deep ? my : (v => my(v * 0.5))); // v3.10 (b7c)
  if (X.m === 'sea') drawMinimap7d(c, g, w, h, mx, my); // v3.11 (b7d): flooded ground, a closed lane, the tide's countdown
  if (X.m === 'meteor') for (const m of X.mt) { c.fillStyle = m.big ? '#dc2626' : '#f87171'; c.beginPath(); c.arc(mx(m.u), deep ? my(m.v) : my(m.v * 0.5), m.big ? 3.5 : 2, 0, 7); c.fill(); }
  if (g.over) return;
  const N = next7b(g), T = EV7B.T[MAP.id]; if (!N || !T || te7b(g) < T.warn - 120) return;
  c.font = '800 9.5px -apple-system,system-ui,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  const tm = fmtTime(Math.ceil(N.left)), nm = N.name.toUpperCase();
  const txt = [`${nm} ${tm}`, `${nm.replace('STAGE ', 'S')} ${tm}`, tm].find(s => c.measureText(s).width + 10 <= w - 6) || tm;
  const tw = c.measureText(txt).width + 10, hot = X.st >= 1;
  c.fillStyle = hot ? (X.st >= 4 ? '#991b1b' : '#7c2d12') : 'rgba(40,6,6,0.82)'; rr(c, w / 2 - tw / 2, 1.5, tw, 12, 5); c.fill();
  c.fillStyle = hot ? '#fff' : '#ff8a7a'; c.fillText(txt, w / 2, 8); c.textBaseline = 'alphabetic';
}
