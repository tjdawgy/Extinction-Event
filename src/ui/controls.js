/* ---------- Army controls (v2.74, docs/CONTROLS.md): select units, then command them ----------
   Select: tap a unit (more taps add), double-tap a unit (every unit of its type on screen; v2.78), press and hold a unit (every unit
   of its type on the whole map; v3.19), hold a moment then drag
   a rectangle box (v2.78; it replaced the lasso), All (the whole army), a lane's name (every unit in that lane; v2.76: one tap, and no active lane or base flags any more).
   Only your own units, never enemies or relic guards. Command: tap the ground (Move: there, without stopping to fight; v3.19), tap an enemy you can
   see (attack it, then stay; v2.77), or the command bar's Attack (then a tap on a spot, on every map: an attack-move there; on an open
   map the minimap takes that tap too; v3.19, batch 8a: the lane picker is gone), Hold, Retreat. The command bar takes the bottom panel's place while anything is selected; the selection clears
   after an order or with the tag's ×. Control groups (v2.79): three slots at the right end of the bottom panel; hold one to
   save the selection into it, tap it to select the group, double-tap it to jump the camera there; each shows its count.
   The SIM side is directControl / command / setGroup (src/sim/control.js). */
const SELN = new Set(); // the selected units' ids
const CT = { hitPx: 30, /* batch 9d: 26 before; units are drawn 9% smaller, so a tap reaches further */ edge: 22, dbl: 350, lassoMs: 260, longMs: 550, longOut: 24, lassoMin: 14, lineSel: 22, still: 8, baseOut: 140, onBld: 12 }; // onBld: a tap on an enemy building targets it unless one of yours is this close under the tap
let ctlMark = null, ctlLoop = null; // ctlLoop: the last box, fading out; ctlMark: where the last move order went (or its target)
const ctlOn = () => !!(game && running && !game.over && !game.spectate && game.sides[myS()].direct && (!game.range || game.sides[myS()].manual)); // v2.81: in the Test Range only with Control blue myself
const laneName = k => MAP.lanes[k].id[0].toUpperCase() + MAP.lanes[k].id.slice(1);
const myUnits = () => game.ents.filter(e => e.kind === 'u' && e.side === myS() && e.hp > 0 && e.gone !== 3).sort((a, b) => a.id - b.id); // v2.83: not units inside a tunnel; v2.92: by id (batch 6b shuffles the entity list each tick; it was in id order before)
function selLive() { // the selected units still alive (the dead drop out of the selection)
  const out = myUnits().filter(e => SELN.has(e.id));
  if (out.length !== SELN.size) { SELN.clear(); for (const e of out) SELN.add(e.id); }
  return out;
}
// A unit's body on screen (its middle, aircraft at their height) and its feet
const uScreen = e => { const w = P(e.u, e.v), h = visH(e.type) * US; return { x: (w.x - cam.x) * V.S + V.cw / 2, y: (w.y - zVis(e) - h * 0.45 - YB()) * V.S + V.A, fy: (w.y - YB()) * V.S + V.A }; };
function unitHit(x, y, list) { // the nearest unit of list under a tap: within CT.hitPx of its body or its feet (generous for a thumb), and how far
  let best = null, bd = CT.hitPx;
  for (const e of list) {
    const p = uScreen(e), d = Math.min(Math.hypot(x - p.x, y - p.y), Math.hypot(x - p.x, y - p.fy));
    if (d < bd) { bd = d; best = e; }
  }
  return best ? { e: best, d: bd } : null;
}
const unitAt = (x, y) => { const h = unitHit(x, y, myUnits()); return h ? h.e : null; }; // the nearest of your units under a tap
// v2.77: the nearest enemy unit or relic guard you can see under a tap
const foeUnitHit = (x, y) => unitHit(x, y, game.ents.concat(game.guards || []).filter(e => e.kind === 'u' && e.side !== myS() && e.hp > 0 && visibleTo(game, myS(), e)));
function foeBldAt(x, y) { // an enemy building you can see under a tap (its body, as a tap on your own finds it)
  const w = toWorld(x, y);
  return game.ents.find(b => { if (b.kind !== 'b' || b.side === myS() || b.hp <= 0 || !visibleTo(game, myS(), b)) return false; const d = bdOf(b), p = P(b.u, b.v), hw = 2 * d.half * IX * BS + 6; return Math.abs(w.x - p.x) <= hw && w.y >= p.y - (d.half + d.h) * BS - 12 && w.y <= p.y + d.half * BS + 6; });
}
// v3.19 (b8a): Attack tapped on an enemy building only remembered in the fog (its picture can stand above the horizon, where there is no
// ground to tap): the attack-move goes to that building's spot
function foeGhostAt(x, y) {
  const w = toWorld(x, y), F = game.fog[myS()]; if (!F || game.range) return null;
  return Object.values(F.ghosts).find(b => { if (b.side === myS()) return false; const d = bdOf(b), p = P(b.u, b.v), hw = 2 * d.half * IX * BS + 6; return Math.abs(w.x - p.x) <= hw && w.y >= p.y - (d.half + d.h) * BS - 12 && w.y <= p.y + d.half * BS + 6; }) || null;
}
function selSet(list, add) { if (!add) SELN.clear(); for (const e of list) SELN.add(e.id); if (SELN.size) { closePanel(); hideInfo(); endAim(); } refreshCtl(); }
const selAll = () => selSet(myUnits());
const selType = t => { const F = fieldView(); selSet(myUnits().filter(e => e.type === t && onScreen(e, F)), true); }; // v2.78: only those on screen (added to the selection)
// v2.76: the lane a unit is in, from where it stands (the lane's centre line nearest it); in the base (up to CT.baseOut
// beyond the base rally point, where the lanes meet) it is in none, and counts toward All only
const unitLane = e => { if (!MAP_LANED || dirOf(myS()) * (e.u - ctlBase(myS()).u) <= CT.baseOut) return null; return laneAt(e.u, e.v); };
const selTypeAll = t => { const us = myUnits().filter(e => e.type === t); selSet(us); TUT.sig.selLong = true; toast(`All ${us.length} ${us.length === 1 ? UDEF[t].name : PLURAL[t] || UDEF[t].name} on the map selected`, 'ok'); }; // v3.19 (b8a): press and hold a unit
const selLane = k => selSet(myUnits().filter(e => unitLane(e) === k), true);
function selClear() { SELN.clear(); refreshCtl(); }
// An order for the selection; it clears afterwards
// v2.98 (b6h): the Ruinmaw rally: every Larva Pit and Evolution Chamber of yours rallies its new units to it (or back to base)
const rally6Bld = () => game.ents.filter(b => b.kind === 'b' && b.side === myS() && b.hp > 0 && (b.type === 'barracks' || b.type === 'factory') && facOf(b.fac) === 'bloomhost');
const rally6On = R => rally6Bld().some(b => b.rm6 === R.id);
function rally6Issue() {
  const R = selLive()[0]; if (!R) return;
  const on = !rally6On(R), bs = rally6Bld();
  if (!bs.length) { toast('No Larva Pit or Evolution Chamber to rally', 'bad'); return; }
  for (const b of bs) setRally6h(game, myS(), b.id, on ? R.id : 0);
  toast(on ? `New units from ${bs.length} building${bs.length === 1 ? '' : 's'} tunnel to the Ruinmaw` : 'New units gather at the base again', 'ok'); refreshCtl();
}
// v3.19 (b8a): Attack at a spot. A match from before b8a (a save): the old Attack, down the lane at that spot (Classic: down the field)
function issueAtk(u, v) {
  atk7fEnd();
  if (MAP.open || rwB8a(game)) issue('attack', u, v); else issue('attack', MAP_LANED ? laneAt(u, v) : undefined);
}
function issue(o, u, v) {
  if (!ctlOn()) return;
  if (o === 'rally6') { rally6Issue(); return; }
  const ids = selLive().map(e => e.id);
  const r = command(game, myS(), ids, o, u, v);
  const nt = r.ok && (o === 'go' || o === 'attack') && v != null ? laneNote7b(u, v) : ''; // v3.19: into a lane that is closed or closing (the picker used to say so)
  toast(r.msg + (nt ? ` (${nt})` : ''), r.ok ? (o === 'attack' || nt ? 'warn' : 'ok') : 'bad');
  if (!r.ok) { shake($('cmdbar')); return; }
  if (o === 'go' || (o === 'attack' && v != null)) ctlMark = { u, v, t: performance.now(), atk: o === 'attack' }; // v3.14: an attack-move's spot (red)
  TUT.sig[o] = true; // the tutorial waits for these
  if (o === 'target') ctlMark = { id: u, t: performance.now() };
  SELN.clear(); refreshCtl(); refreshUI(true);
}
// A tap on the battlefield (true: the controls took it). A unit: select it (a second tap within CT.dbl on the same type
// selects every unit of that type). With units selected: an enemy you can see is their target (v2.77; an enemy unit nearer
// the tap than any of yours, or an enemy building with none of yours right under the tap); the ground is where they go.
// With nothing selected: an enemy or the ground does nothing.
let ctlTap = { t: 0, type: null, x: 0, y: 0 };
function ctlFieldTap(x, y) {
  if (!ctlOn()) return false;
  const live = SELN.size && selLive().length;
  if (!live && foeBldAt(x, y)) return false; // a tap on an enemy building selects nothing (not the units fighting beside it)
  const mine = unitHit(x, y, live ? myUnits().filter(e => e.type !== 'mite') : myUnits()) /* v3.00 (b6jfix, A2): with units selected, a tap never lands on your Mites (it targets the enemy or moves the selection) */, foe = live ? foeUnitHit(x, y) : null, now = performance.now();
  if (foe && (!mine || foe.d < mine.d)) { ctlTap.t = 0; issue('target', foe.e.id); return true; }
  if (live && (!mine || mine.d > CT.onBld)) { const b = foeBldAt(x, y); if (b) { ctlTap.t = 0; issue('target', b.id); return true; } }
  if (live && (!mine || mine.d > CT.onBld) && game.x7b && game.x7b.rb) { const w = toWorld(x, y), p = pileAt7c(game, w.x, w.y / DY, 10); if (p) { ctlTap.t = 0; issue('clear', p.i); return true; } } // v3.10 (b7c): a tap on rubble: clear it
  if (atk7f && live && rwB8a(game)) { const b = foeGhostAt(x, y); if (b) { ctlTap.t = 0; issueAtk(b.u, b.v); return true; } }
  if (atk7f && live) { const w = toWorld(x, y); issueAtk(clamp(w.x, 0, L), w.y / DY); return true; } // v3.14 (b7f): the spot Attack goes to (v3.19, b8a: on every map); a tap on an enemy targets it (above)
  if (game.m2 && !mine && m2Tap(x, y, live)) { ctlTap.t = 0; return true; } // v3.39: campaign mission 2: the barn and the watch posts (src/ui/mission2.js)
  const e = mine && mine.e;
  if (e) {
    if (ctlTap.type === e.type && now - ctlTap.t < CT.dbl && Math.hypot(x - ctlTap.x, y - ctlTap.y) < 44) { selType(e.type); ctlTap.t = 0; TUT.sig.selType = true; }
    else { selSet([e], true); ctlTap = { t: now, type: e.type, x, y }; }
    return true;
  }
  ctlTap.t = 0;
  if (live) { const w = toWorld(x, y); issue('go', clamp(w.x, 0, L), w.y / DY); return true; }
  return false;
}
// v2.78: the rectangle box (replacing v2.74's lasso): press and hold until the ring fills, then drag; the box runs from the
// corner where the finger went down to where it is now. The units whose body or feet are inside it are selected (added).
function boxSelect(x0, y0, x1, y1) {
  const l = Math.min(x0, x1), r = Math.max(x0, x1), t = Math.min(y0, y1), b = Math.max(y0, y1);
  ctlLoop = { box: [l, t, r, b], t: performance.now() };
  const inB = (x, y) => x >= l && x <= r && y >= t && y <= b;
  const got = myUnits().filter(e => { const p = uScreen(e); return inB(p.x, p.y) || inB(p.x, p.fy); });
  if (!got.length) { toast('No units of yours inside the box', ''); return; }
  selSet(got, true); TUT.sig.box = true;
}
// v2.78: what of the battlefield is on screen (canvas coordinates): right of the army column, below the top bar, above the
// bottom panel
function fieldView() {
  const r = cv.getBoundingClientRect(), q = id => { const el = $(id); return el && el.getClientRects().length ? el.getBoundingClientRect() : null; };
  const ln = q('lanes'), hd = q('hud'), pn = q('panel');
  return { l: (ln ? ln.right : 0) - r.left, r: r.width, t: (hd ? hd.bottom : 0) - r.top, b: (pn ? pn.top : r.height) - r.top };
}
const onScreen = (e, F) => { const p = uScreen(e); return p.x >= F.l && p.x <= F.r && ((p.y >= F.t && p.y <= F.b) || (p.fy >= F.t && p.fy <= F.b)); };
// The left column: All, then one entry per lane (north on top). A tap on a lane selects its units (v2.76: one tap)
function buildLanes() {
  const box = $('lanes'); box.innerHTML = '';
  const n = MAP_LANED ? MAP.lanes.length : 0;
  box.className = `n${n}`;
  const mk = (k, name, aria) => {
    const b = document.createElement('button'); b.dataset.k = k; b.setAttribute('aria-label', aria);
    b.innerHTML = `<b>${name}</b><i>0</i>`;
    b.addEventListener('animationend', () => b.classList.remove('shake'));
    box.appendChild(b); return b;
  };
  mk('all', 'All', 'Select your whole army').addEventListener('click', () => { if (!ctlOn() || paused) return; if (!myUnits().length) { toast('No units yet: train some in the Train tab', 'bad'); return; } selAll(); });
  for (let k = 0; k < n; k++) mk(k, laneName(k), `${laneName(k)} lane: select its units`).addEventListener('click', () => {
    if (!ctlOn() || paused) return;
    if (myUnits().some(e => unitLane(e) === k)) { selLane(k); TUT.sig.selLane = true; } else toast(`No units in the ${MAP.lanes[k].id} lane`, '');
  });
  refreshCtl();
}
function refreshCtl() {
  const box = $('lanes'), bar = $('cmdbar'), on = ctlOn();
  box.classList.toggle('hide', !on); V.lpad = game && !game.spectate && game.sides[myS()].direct && (!game.range || game.sides[myS()].manual) ? 52 : 0; // the column's width: the camera can scroll the field's left edge clear of it
  refreshGroups(on);
  if (!on || !selLive().length) atk7fEnd(); // v3.14 (b7f): nothing selected: no Attack spot to pick
  if (!on) { bar.classList.add('hide'); document.body.classList.remove('selecting'); return; }
  const us = myUnits(), n = MAP_LANED ? MAP.lanes.length : 0, cnt = new Array(n).fill(0);
  for (const e of us) { const k = n ? unitLane(e) : null; if (k != null) cnt[k]++; }
  for (const b of box.children) {
    const k = b.dataset.k === 'all' ? -1 : +b.dataset.k;
    setHTML(b.querySelector('i'), String(k < 0 ? us.length : cnt[k]));
  }
  const sl = selLive(), m = sl.length;
  bar.classList.toggle('hide', !m); document.body.classList.toggle('selecting', !!m);
  if (m) setHTML($('selN'), String(m));
  const rb = bar.querySelector('[data-c="rally6"]'), rm = (m === 1 && sl[0].type === 'ruinmaw') && ruinGate(sl[0]) ? sl[0] : null; // v2.98 (b6h): one surfaced Ruinmaw selected: Rally (production tunnels to it)
  if (rb) { rb.classList.toggle('hide', !rm); if (rm) setHTML(rb, rally6On(rm) ? 'Rally off' : 'Rally'); }
  const tb = bar.querySelector('[data-c="tunnel"]'); tb.classList.toggle('hide', !(m && sl.some(tunnelOk) && ((tunnelGate(game, myS())) || (game.n7 && tunnelRelay7(game, myS()))))); // v3.07 (b7a): or a held Relay // v2.83: Tunnel, while a Ruinmaw of yours is surfaced and Bloomhost ground units are selected
}
for (const b of document.querySelectorAll('#cmdbar [data-c]')) b.addEventListener('click', () => { if (paused) return; if (b.dataset.c === 'attack') { if (atk7f) atk7fEnd(); else atk7fStart(); } else { atk7fEnd(); issue(b.dataset.c); } }); // v3.14 (b7f), every map since v3.19 (b8a): Attack, then a tap on a spot (src/ui/open-7f.js)
$('selX').addEventListener('click', selClear);
$('cmdbar').addEventListener('animationend', () => $('cmdbar').classList.remove('shake'));
// Drawn over the battlefield in screen space: the hold ring before a box, the box being drawn, and where a move went
function drawCtlOverlay(c) {
  if (!game || !ctlOn()) return;
  c.setTransform(V.dpr, 0, 0, V.dpr, 0, 0);
  const now = performance.now();
  if (gest && gest.armT && !gest.box && gest.moved < CT.still) { // a ring fills under the finger: hold on to start a box
    const k = clamp((now - gest.t0 - 60) / (CT.lassoMs - 60), 0, 1);
    if (k > 0) { c.strokeStyle = 'rgba(127,227,255,0.9)'; c.lineWidth = 3; c.beginPath(); c.arc(gest.sx, gest.sy, 22, -Math.PI / 2, -Math.PI / 2 + k * Math.PI * 2); c.stroke(); }
  }
  if (gest && gest.box && gest.unit && gest.moved < CT.still) { // v3.19 (b8a): still holding a unit: a second ring; full, every unit of its type is selected
    const k = clamp((now - gest.t0 - CT.lassoMs) / (CT.longMs - CT.lassoMs), 0, 1);
    c.lineWidth = 3; c.strokeStyle = 'rgba(127,227,255,0.35)'; c.beginPath(); c.arc(gest.sx, gest.sy, 22, 0, 7); c.stroke();
    c.strokeStyle = 'rgba(255,211,77,0.95)'; c.beginPath(); c.arc(gest.sx, gest.sy, 22, -Math.PI / 2, -Math.PI / 2 + k * Math.PI * 2); c.stroke();
  }
  const bx = gest && gest.box && !(gest.unit && gest.moved < CT.still) ? { b: [Math.min(gest.sx, gest.lx), Math.min(gest.sy, gest.ly), Math.max(gest.sx, gest.lx), Math.max(gest.sy, gest.ly)], a: 1 } : ctlLoop && now - ctlLoop.t < 600 ? { b: ctlLoop.box, a: 1 - (now - ctlLoop.t) / 600 } : null;
  if (bx) { // the box being drawn, then fading for a moment once let go
    const [l, t, r, b] = bx.b; c.globalAlpha = bx.a;
    c.fillStyle = 'rgba(127,227,255,0.12)'; c.fillRect(l, t, r - l, b - t);
    c.setLineDash([7, 5]); c.strokeStyle = 'rgba(127,227,255,0.95)'; c.lineWidth = 2; c.strokeRect(l + 0.5, t + 0.5, r - l, b - t); c.setLineDash([]);
    c.fillStyle = 'rgba(127,227,255,0.95)'; for (const [x, y] of [[l, t], [r, t], [l, b], [r, b]]) c.fillRect(x - 3, y - 3, 6, 6);
    if (gest && gest.box) { const n = myUnits().filter(e => { const p = uScreen(e); return (p.x >= l && p.x <= r) && ((p.y >= t && p.y <= b) || (p.fy >= t && p.fy <= b)); }).length; if (n) { c.font = '700 12px system-ui,sans-serif'; c.fillText(`${n}`, r + 6, b + 4); } } // how many it would take
    c.globalAlpha = 1;
  }
  if (ctlMark && ctlMark.id && now - ctlMark.t < 900) { // v2.77: a target: a red reticle closing on it
    const T = game.ents.concat(game.guards || []).find(e => e.id === ctlMark.id);
    if (T) { const w = P(T.u, T.v), x = (w.x - cam.x) * V.S + V.cw / 2, y = (w.y - YB()) * V.S + V.A, k = (now - ctlMark.t) / 900, r = ((T.kind === 'b' ? T.half * 1.6 : 14) + 18 * (1 - k)) * Math.max(0.7, V.S);
      c.globalAlpha = 1 - k * 0.7;
      for (const [col, lw] of [['#fff', 5], ['#ff5a5a', 2.4]]) { // batch 9f: edged in white, clear of Oath red
        c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.ellipse(x, y, r, r * 0.5, 0, 0, 7); c.stroke();
        for (const a of [0, 1, 2, 3]) { const ax = Math.cos(a * Math.PI / 2), ay = Math.sin(a * Math.PI / 2) * 0.5; c.beginPath(); c.moveTo(x + ax * (r - 7), y + ay * (r - 7)); c.lineTo(x + ax * (r + 5), y + ay * (r + 5)); c.stroke(); }
      }
      c.globalAlpha = 1; }
  }
  if (ctlMark && !ctlMark.id && now - ctlMark.t < 900) {
    const w = P(ctlMark.u, ctlMark.v), x = (w.x - cam.x) * V.S + V.cw / 2, y = (w.y - YB()) * V.S + V.A, k = (now - ctlMark.t) / 900, r = (10 + 16 * k) * Math.max(0.7, V.S);
    c.globalAlpha = 1 - k; c.beginPath(); c.ellipse(x, y, r, r * 0.45, 0, 0, 7); if (ctlMark.atk) { c.strokeStyle = '#fff'; c.lineWidth = 4.6; c.stroke(); } /* batch 9f */ c.strokeStyle = ctlMark.atk ? '#ff6b6b' : '#7fe3ff'; c.lineWidth = 2.2; c.stroke(); c.globalAlpha = 1;
  }
}
// v2.79: control groups. Hold a slot (GRP.holdMs) to save the selection into it (a bar fills, then the slot flashes and a
// toast confirms); tap it to select its units (replacing the selection); a second tap within CT.dbl jumps the camera to them.
// The dead drop out; nothing is added on its own (side.groups, saved with the match).
const GRP = { holdMs: 450 };
let grpTap = { t: 0, k: -1 }, grpHold = null;
function grpSave(k, b) {
  const ids = selLive().map(e => e.id);
  if (!ids.length) { toast('Select units first, then hold a slot to save them as a group', ''); return; }
  const r = setGroup(game, myS(), k, ids); toast(r.msg, r.ok ? 'ok' : 'bad'); if (!r.ok) return;
  b.classList.remove('saved'); void b.offsetWidth; b.classList.add('saved'); sndPlay('built');
  TUT.sig.grpSave = true; refreshCtl();
}
function grpTapped(k) {
  const us = groupUnits(game, myS(), k);
  if (!us.length) { toast(`Group ${k + 1} is empty: select units, then hold the slot to save them`, ''); grpTap.t = 0; refreshCtl(); return; }
  const now = performance.now();
  if (grpTap.k === k && now - grpTap.t < CT.dbl) { // the second tap: jump to them (the first already selected them)
    grpTap.t = 0; camJump(us.reduce((a, e) => a + e.u, 0) / us.length, us.reduce((a, e) => a + e.v, 0) / us.length); TUT.sig.grpJump = true; return;
  }
  grpTap = { t: now, k };
  selSet(us, false); TUT.sig.grpSel = true;
}
for (const b of document.querySelectorAll('#grps button')) {
  const k = +b.dataset.g;
  b.addEventListener('pointerdown', ev => {
    if (!ctlOn() || paused) return;
    try { b.setPointerCapture(ev.pointerId); } catch (_) {}
    const G = grpHold = { k, done: false };
    b.classList.add('holding');
    G.tm = setTimeout(() => { if (grpHold !== G) return; G.done = true; b.classList.remove('holding'); grpSave(k, b); }, GRP.holdMs);
  });
  const end = ev => {
    if (!grpHold || grpHold.k !== k) return;
    const G = grpHold; grpHold = null; clearTimeout(G.tm); b.classList.remove('holding');
    if (ev.type === 'pointerup' && !G.done && ctlOn() && !paused) grpTapped(k);
  };
  b.addEventListener('pointerup', end); b.addEventListener('pointercancel', end);
  b.addEventListener('contextmenu', ev => ev.preventDefault());
}
function refreshGroups(on) {
  const box = $('grps'), S = game && game.sides[myS()]; box.classList.toggle('hide', !on || !S.groups); $('panel').classList.toggle('grp', !!(on && S.groups));
  if (!on || !S.groups) return;
  for (const b of box.children) { const n = groupUnits(game, myS(), +b.dataset.g).length; setHTML(b.querySelector('i'), n ? String(n) : '–'); b.classList.toggle('empty', !n); }
}
// A new or resumed match: under direct control, nothing selected, the column for its map
function ctlStart() { gestOff(); atk7fEnd(); SELN.clear(); grpTap = { t: 0, k: -1 }; ctlMark = null; ctlLoop = null; if (game && !game.spectate) directControl(game, myS()); buildLanes(); }
