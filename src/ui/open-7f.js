/* ---------- Batch 7f1 (v3.14): the open map's camera, corner minimap, Home button and pings (docs/MAPS.md "7f") ----------
   Only on an open map (MAP.open: Dust Basin, Frontier); lane maps keep their view exactly as before.
   - Two fingers pan: a second finger on the field ends the first one's gesture (no tap, no box) and the two move the camera together
     (P7F). One finger does everything it did (tap, double-tap, the box, a quick drag also pans, as on every map). No zoom of any
     kind: the match intro's wide view is skipped on an open map (introCamera).
   - The corner minimap (#mm7f): the map's terrain, nodes in their owner's colour, units as dots, the camera's view as a rectangle and
     the fog (the top bar's drawMinimap, on a larger canvas); tap or drag it to move the camera there.
   - Home (#bHome7f): the camera back on your base.
   - Pings: an attack on your units off screen marks the minimap (no toast), at most once per B7F.ping s per 160-wide spot;
     buildings, the HQ and nodes keep their alerts (alertTick). */
const open7f = () => !!(game && MAP.open && !game.range);
const P7F = { on: false, pts: new Map(), cx: 0, cy: 0, last: {} };
const mm7f = $('mmc7f'), mm7fx = mm7f.getContext('2d');
function home7f() { // the camera on the middle of your base (the HQ and its pads)
  const B = MAP.bases[myS()], ps = [B.hq, ...B.pads], u = ps.reduce((a, p) => a + p[0], 0) / ps.length, v = ps.reduce((a, p) => a + p[1], 0) / ps.length;
  cam.x = u; cam.vx = 0; cam.y = v * DY - (Y_TOP + Y_BOT) / 2; clampCam();
}
function pan7fC() { let x = 0, y = 0; for (const p of P7F.pts.values()) { x += p.x; y += p.y; } const n = Math.max(1, P7F.pts.size); return [x / n, y / n]; }
function pan7fStart(e) { // a second finger while the first one's gesture is live
  if (!gest || !open7f()) return false;
  clearTimeout(gest.armT); clearTimeout(gest.longT);
  P7F.pts.clear(); P7F.pts.set(gest.id, { x: gest.lx, y: gest.ly });
  try { cv.setPointerCapture(e.pointerId); } catch (_) {}
  P7F.pts.set(e.pointerId, localXY(e)); [P7F.cx, P7F.cy] = pan7fC();
  P7F.on = true; gest = null; cam.vx = 0; camTouched = true;
  return true;
}
function pan7fMove(e) {
  if (!P7F.on || !P7F.pts.has(e.pointerId)) return false;
  P7F.pts.set(e.pointerId, localXY(e));
  const [x, y] = pan7fC(); cam.x -= (x - P7F.cx) / V.S; cam.y -= (y - P7F.cy) / V.S; P7F.cx = x; P7F.cy = y; cam.vx = 0; clampCam();
  return true;
}
function pan7fEnd(e) {
  if (!P7F.on || !P7F.pts.has(e.pointerId)) return false;
  P7F.pts.delete(e.pointerId); if (P7F.pts.size < 2) { P7F.on = false; P7F.pts.clear(); } // the finger left behind does nothing until it lifts
  return true;
}
// v3.19 (batch 8a): while Attack waits for its spot, a tap on an open map's minimap (the corner's or the top bar's) is that spot
function mmAtk8a(el, e) {
  if (!atk7f || !MAP.open || paused || !ctlOn() || !selLive().length) return false;
  const r = el.getBoundingClientRect(), k = (r.width - 8) / (UMAX - UMIN);
  issueAtk(clamp(UMIN + (e.clientX - r.left - 4) / k, 0, L), mmV(e.clientY - r.top, r.height)); TUT.sig.mmAtk = true;
  return true;
}
let mm7fDrag = false;
function mm7fJump(e) {
  const r = mm7f.getBoundingClientRect(), k = (r.width - 8) / (UMAX - UMIN), u = UMIN + (e.clientX - r.left - 4) / k, v = mmV(e.clientY - r.top, r.height);
  camTouched = true; cam.x = u; cam.vx = 0; cam.y = v * DY - (Y_TOP + Y_BOT) / 2; clampCam();
}
mm7f.addEventListener('pointerdown', e => { e.stopPropagation(); if (mmAtk8a(mm7f, e)) return; mm7fDrag = true; try { mm7f.setPointerCapture(e.pointerId); } catch (_) {} mm7fJump(e); });
mm7f.addEventListener('pointermove', e => { if (mm7fDrag) mm7fJump(e); });
mm7f.addEventListener('pointerup', () => { mm7fDrag = false; });
for (const t of ['pointercancel', 'lostpointercapture']) mm7f.addEventListener(t, () => { mm7fDrag = false; });
$('bHome7f').addEventListener('click', () => { camTouched = true; home7f(); });
function draw7fUi() { // each frame: show or hide the corner minimap and draw it
  const on = open7f() && !game.spectate, box = $('mm7f');
  if (box.classList.contains('hide') === on) box.classList.toggle('hide', !on);
  if (!on) return;
  { // v3.16 (b7f2): just right of the army column (#lanes), whatever its width, never over it
    const ln = $('lanes'), op = box.offsetParent, x = ln && ln.offsetWidth ? Math.round(ln.getBoundingClientRect().right - (op ? op.getBoundingClientRect().left : 0)) + 6 : 0, L7 = x ? x + 'px' : '';
    if (box.style.left !== L7) box.style.left = L7;
    box.classList.add('b7f2');
  }
  const r = mm7f.getBoundingClientRect(), w = Math.round(r.width), h = Math.round(r.height); if (w < 2) return;
  if (mm7f.width !== Math.round(w * V.dpr)) { mm7f.width = Math.round(w * V.dpr); mm7f.height = Math.round(h * V.dpr); }
  mm7fx.setTransform(V.dpr, 0, 0, V.dpr, 0, 0); drawMinimap(mm7fx, game, w, h);
}
// Off-screen attacks on your units: a minimap ping (alertTick, every UI refresh)
function ping7f(g) {
  if (!MAP.open) return;
  for (const e of g.ents) {
    if (e.kind !== 'u' || e.side !== myS() || e.hp <= 0 || e.lastHurt === undefined || g.t - e.lastHurt > ALERT.hit) continue;
    const q = P(e.u, e.v), sx = (q.x - cam.x) * V.S + V.cw / 2, sy = (q.y - YB()) * V.S + V.A;
    if (sx >= 0 && sx <= V.cw && sy >= V.ft && sy <= V.fb) continue; // on screen: you can see it
    const k = Math.round(e.u / ALERT.cell) + ':' + Math.round(e.v / ALERT.cell);
    if (P7F.last[k] !== undefined && g.t - P7F.last[k] < B7F.ping) continue;
    P7F.last[k] = g.t; alerts.pings.push({ u: e.u, v: e.v, t: g.t, kind: 'unit' }); if (alerts.pings.length > 8) alerts.pings.shift();
  }
}
// Attack (v3.14 on an open map, v3.19 on every map): the button, then a tap on a spot (ctlFieldTap issues the attack-move); the aim banner says so, and
// Cancel or Attack again leaves it
let atk7f = false;
function atk7fStart() {
  if (!ctlOn() || !selLive().length) return;
  endAim(); atk7f = true;
  $('aimName').textContent = 'Attack'; $('aimTxt').textContent = MAP.open ? ': tap a spot or the minimap' : ': tap a spot; they fight their way there'; $('aim').classList.remove('hide');
  document.body.classList.add('atk8'); // v3.19 (b8a): under the top bar, clear of the field; taps go through it (not through Cancel)
  const b = $('cmdbar').querySelector('[data-c="attack"]'); if (b) b.classList.add('on');
}
function atk7fEnd() {
  if (!atk7f) return; atk7f = false; document.body.classList.remove('atk8');
  if (!aim && !wpt) $('aim').classList.add('hide');
  const b = $('cmdbar').querySelector('[data-c="attack"]'); if (b) b.classList.remove('on');
}
$('aimX').addEventListener('click', atk7fEnd);
