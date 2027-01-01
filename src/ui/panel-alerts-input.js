/* ---------- Building panel: tap a building to upgrade or sell it ---------- */
function openPanel(b) { sel = b; selPad = -1; sellArm = 0; upArm = 0; bpPath = null; $('bp').classList.remove('hide'); refreshPanel(); placeToasts(); }
function openPad(k) {
  sel = null; selPad = k; sellArm = 0; upArm = 0; $('bp').classList.remove('hide');
  if (tab !== 'build') document.querySelector('.tabs [data-tab="build"]').click();
  refreshPanel(); placeToasts();
  if (k === SIG_SLOT) { const c = $('cards').querySelector('.card[data-type="sigA"]'); if (c) $('cards').scrollLeft = Math.max(0, c.offsetLeft - 8); } // v2.43: the signature cards in view
}
function closePanel() { sel = null; selPad = -1; sellArm = 0; upArm = 0; $('bp').classList.add('hide'); placeToasts(); }
function refreshPanel() {
  $('bpPick').classList.add('hide'); $('bp').classList.remove('wide'); // shown again below for a building choosing its path
  $('bp').classList.toggle('shp', !!(selPad < 0 && sel && sel.maxShp)); // v2.36
  if (selPad >= 0) {
    if (selPad >= EXP7 && game && game.ex7) { exPanel7g(); return; } // v3.17 (b7g): an expansion site or pad (src/ui/expansions-7g.js)
    if (!game || (selPad >= FWD_SLOT ? fwdAt(game, selPad) || game.nodes[FWD_PADS[selPad - FWD_SLOT].node].owner !== myS() : selPad === SIG_SLOT ? sigOnPad(game, myS()) : game.sides[myS()].slots[selPad])) { closePanel(); return; }
    if (selPad >= FWD_SLOT) { // v2.65: a forward pad you hold
      const al = FWD_PADS[selPad - FWD_SLOT].allow.map(t => BD(pFac(), t).name).join(' or ');
      setText($('bpName'), 'Forward pad'); setText($('bpPad'), al); setHTML($('bpPips'), '');
      setText($('bpNow'), `Build a ${al} here, out on the lane. You can build while you hold this pad's post.`); setHTML($('bpNext'), '');
      $('bpUp').classList.add('hide'); $('bpSell').classList.add('hide'); $('bpRep').classList.add('hide'); setText($('bpHp'), '');
      return;
    }
    const sp = selPad === SIG_SLOT; // v2.43: the signature pad
    setText($('bpName'), sp ? 'Signature pad' : 'Empty pad'); setText($('bpPad'), sp ? `${BD(pFac(), 'sigA').name} or ${BD(pFac(), 'sigB').name}` : padLabel(null, selPad)); setHTML($('bpPips'), '');
    setText($('bpNow'), sp ? 'Pick one of your two signature buildings (★ cards). One stands here at a time; sell it to build the other.' : 'Pick a building below to build it here.');
    setHTML($('bpNext'), '');
    $('bpUp').classList.add('hide'); $('bpSell').classList.add('hide'); $('bpRep').classList.add('hide'); setText($('bpHp'), '');
    return;
  }
  $('bpUp').classList.remove('hide'); $('bpUp').classList.remove('arm');
  if (!sel) return;
  if (!game || sel.hp <= 0 || !game.ents.includes(sel)) { closePanel(); return; }
  const b = sel, d = bdOf(b), res = game.sides[myS()].res, up = $('bpUp'), sell = $('bpSell');
  if (b.type === 'exp7') { exStrPanel7g(b); return; } // v3.17 (b7g): an expansion structure
  setText($('bpName'), d.name); setText($('bpPad'), padLabel(b));
  if (d.noPad) { // a node bunker (v2.32): nothing to buy; it follows the Depot
    setHTML($('bpPips'), [1, 2, 3].map(i => `<i class="${i <= b.tier ? 'on' : ''}"></i>`).join(''));
    setText($('bpHp'), `${Math.ceil(b.hp)}/${Math.round(b.maxHp)}`);
    setText($('bpNow'), `T${b.tier}: ${d.tiers[b.tier]}`);
    setHTML($('bpNext'), `<span>Free with your ${BD(pFac(), 'sigB').name}: its tier sets this one's; destroyed, it returns in ${BUNKER.rebuild} s while you hold the node</span>`);
    up.classList.add('hide'); sell.classList.add('hide'); $('bpRep').classList.add('hide'); return;
  }
  setHTML($('bpPips'), [1, 2, 3].map(i => `<i class="${i <= b.tier && b.built ? 'on' : ''}"></i>`).join(''));
  setText($('bpHp'), `${Math.ceil(b.hp)}/${Math.round(b.maxHp)}` + (b.maxShp ? ` · ${Math.ceil(b.shp)} sh` : '')); // v2.25: Axiarch shields
  const rep = $('bpRep'), hurt = b.built && b.hp < b.maxHp - 1;
  rep.classList.toggle('hide', !hurt);
  if (hurt) {
    if (b.repair > 0 && repairCost(b) < 1) { rep.disabled = true; setText(rep, 'Repairing…'); }
    else { rep.disabled = false; setText(rep, `Repair ${repairCost(b)}`); }
  }
  sell.classList.toggle('hide', b.type === 'hq');
  if (b.type !== 'hq') {
    const v = sellValue(b), armed = sellArm > performance.now();
    sell.classList.toggle('arm', armed);
    setText(sell, armed ? 'Tap to confirm' : `Sell +${v.c}` + (v.e ? ` / ${v.e}` : ''));
  }
  if (!b.built) {
    setText($('bpNow'), `Under construction, ${Math.round(b.progress * 100)}%`);
    setHTML($('bpNext'), `<span>T1: ${d.tiers[1]}</span>`);
    up.disabled = true; setText(up, 'Building…'); up.classList.remove('poor');
    return;
  }
  if (prodLocked(b.fac, b.type)) { // Axiarch production stays T1 until its paths arrive (v2.25)
    setText($('bpNow'), `T1: ${d.tiers[1]}`); setHTML($('bpNext'), '');
    up.disabled = true; setText(up, d.lockMsg); up.classList.remove('poor'); up.classList.add('soon'); $('bp').classList.add('wide'); return;
  }
  up.classList.remove('soon');
  const T = treeOf(b.fac, b.type), P = T && (b.path || b.upPath) ? T[b.path || b.upPath] : null, pick = T && b.tier === 1 && !b.upgrading, m2l = game.m2 ? p => !m2Up(b, p) : null; // v3.41: campaign mission 2 locks all but a Barracks' Specialists path
  const tierTxt = (t, named) => P && t >= 2 ? (named ? `${P.name}: ` : '') + P.steps[t].short : d.tiers[t];
  $('bp').classList.toggle('wide', !!pick);
  $('bpPick').classList.toggle('hide', !pick);
  setText($('bpNow'), pick ? '' : `T${b.tier}: ${tierTxt(b.tier, true)}` + (b.type === 'hq' ? (b.shielded ? `. ${hqShieldTxt(game.rw)}${`: ${hqHoldersShown(game, b.side)} holding it up`}.` : '. Shield is down!') : ''))
  if (b.tier >= 3) { setHTML($('bpNext'), '<span>Fully upgraded</span>'); up.disabled = true; setText(up, 'Max tier'); up.classList.remove('poor'); return; }
  const nx = d.up[b.tier + 1];
  if (pick) { // the path picker: tap a path, then the Upgrade button confirms it
    for (const el of $('bpPick').children) {
      const k = el.dataset.p, Q = T[k];
      const no = !!m2l && m2l(k); el.classList.toggle('m2lk', no); setHTML(el, m2l ? m2PickHTML(k, Q, no) : `<b>${k} · ${Q.name}</b><em>T2</em>${Q.steps[2].short}<br><em>T3</em>${Q.steps[3].short}`);
      el.classList.toggle('on', bpPath === k);
    }
    setHTML($('bpNext'), ''); if (m2l && m2l('A')) { bpPath = null; up.disabled = true; setText(up, 'Locked'); up.classList.add('poor'); up.classList.remove('arm'); return; }
    const armed = bpPath && upArmed(b);
    up.disabled = false; setText(up, armed ? `Confirm · ${nx.c}/${nx.e}` : bpPath ? `Choose · ${nx.c}/${nx.e}` : 'Pick a path'); up.classList.toggle('poor', !armed && (!bpPath || res.c < nx.c || res.e < nx.e)); up.classList.toggle('arm', !!armed);
    return;
  }
  if (m2l && !b.upgrading) { setHTML($('bpNext'), `<span class="m2lk">Next T${b.tier + 1}: ${tierTxt(b.tier + 1)}<br>${M2LKT}</span>`); up.disabled = true; setText(up, 'Locked'); up.classList.add('poor'); up.classList.remove('arm'); return; }
  setHTML($('bpNext'), `<span>Next T${b.tier + 1}: ${tierTxt(b.tier + 1)}</span>` + costHTML(nx, res) + `<span>${nx.time}s</span>`);
  if (b.upgrading) { up.disabled = true; setText(up, `Upgrading ${Math.round(b.upProg * 100)}%`); up.classList.remove('poor'); }
  else { const armed = upArmed(b); up.disabled = false; setText(up, armed ? 'Tap to confirm' : 'Upgrade'); up.classList.toggle('poor', !armed && (res.c < nx.c || res.e < nx.e)); up.classList.toggle('arm', armed); }
}
// The panel header's second line (v2.35): which pad the building stands on. Pads count 1-8 from the HQ outward (slot order)
function padLabel(b, k) {
  if (!b) return k === SIG_SLOT ? 'Signature pad' : `Pad ${k + 1}`;
  if (b.type === 'hq') return 'HQ pad';
  if (b.slot === SIG_SLOT) return 'Signature pad'; // v2.43
  if (b.slot >= EXP7) return b.type === 'exp7' ? 'Expansion' : 'Expansion pad'; // v3.17 (b7g)
  if (b.slot >= FWD_SLOT) return 'Forward pad'; // v2.65
  if (bdOf(b).noPad) return `${NODE_NAME[b.node] ? NODE_NAME[b.node][0].toUpperCase() + NODE_NAME[b.node].slice(1) : 'Field'} node`;
  return b.slot >= 0 ? `Pad ${b.slot + 1}` : '';
}
// Costly upgrades (v2.35, audit): the top third of a faction's upgrade costs (credits + energy, every role's T2 and T3) take
// a second tap to confirm. Ties are kept whole, so the cut is the highest cost that leaves no more than a third above it.
const UP_BIG = {};
function upBigAt(fac) {
  if (UP_BIG[fac] !== undefined) return UP_BIG[fac];
  const B = BDEFS[fac] || BDEF, all = [];
  for (const t in B) if (B[t].up && !B[t].noPad) for (const k of [2, 3]) if (B[t].up[k]) all.push(B[t].up[k].c + B[t].up[k].e);
  all.sort((a, b) => b - a);
  const n = Math.ceil(all.length / 3); let cut = Infinity;
  for (let i = 0; i < all.length && i < n; i++) if (all.filter(x => x >= all[i]).length <= n) cut = all[i];
  return (UP_BIG[fac] = cut);
}
const upIsBig = b => { const nx = b.tier < 3 && bdOf(b).up && bdOf(b).up[b.tier + 1]; return !!nx && nx.c + nx.e >= upBigAt(b.fac); };
const upArmed = b => upArm > performance.now() && upIsBig(b);
let bpPath = null; // the path picked in the panel, not yet confirmed
for (const el of $('bpPick').children) el.addEventListener('click', () => { if (!sel || paused) return; if (game && game.m2 && !m2Up(sel, el.dataset.p)) { toast(M2LOCK.msg, 'bad'); return; } bpPath = bpPath === el.dataset.p ? null : el.dataset.p; upArm = 0; refreshPanel(); });
$('bpX').addEventListener('click', closePanel);
$('bpUp').addEventListener('click', () => {
  if (exUp7g()) return; // v3.17 (b7g): claim a site, or use an expansion as the Relay
  if (!sel || !game || paused) return;
  const T = treeOf(sel.fac, sel.type);
  if (T && sel.tier === 1 && !bpPath) { toast('Pick a path first: tap A or B', 'bad'); shake($('bp')); return; }
  if (upIsBig(sel) && !sel.upgrading && sel.built && !(upArm > performance.now())) { // a costly upgrade: the first tap arms it (v2.35)
    const nx = bdOf(sel).up[sel.tier + 1], res = game.sides[myS()].res;
    if (res.c >= nx.c && res.e >= nx.e && game.countdown <= 0) { upArm = performance.now() + 2500; refreshPanel(); return; }
  }
  upArm = 0;
  const r = tryUpgrade(game, myS(), sel, T && sel.tier === 1 ? bpPath : undefined);
  if (r.ok) bpPath = null;
  if (r.ok) toast(r.msg, 'ok'); else { toast(r.msg, 'bad'); shake($('bp')); }
  refreshUI(true);
});
$('bpRep').addEventListener('click', () => {
  if (!sel || !game || paused) return;
  const r = tryRepair(game, myS(), sel);
  if (r.ok) toast(r.msg, 'ok'); else { toast(r.msg, 'bad'); shake($('bp')); }
  refreshUI(true);
});
$('bpSell').addEventListener('click', () => {
  if (!sel || !game || paused) return;
  if (game.countdown > 0) { toast(WAIT_GO.msg, 'bad'); shake($('bp')); return; }
  if (sellArm < performance.now()) { sellArm = performance.now() + 2500; refreshPanel(); return; }
  const r = trySell(game, myS(), sel);
  toast(r.msg, r.ok ? 'ok' : 'bad');
  if (r.ok) closePanel();
  refreshUI(true);
});

/* ---------- Alerts (v2.53, Phase 0 item 6) ----------
   The UI watches the match (never the SIM's rules) for three kinds of trouble on the player's side: the HQ under attack,
   any other building under attack (hit in the last ALERT.hit game seconds), and a field node contested (one it owns or is
   capturing, with enemy ground units it can see on it). Each kind shows at most once every ALERT.gap game seconds per
   location: per node, the HQ, or a strip of the base ALERT.cell wide for buildings. An alert is a toast that can be tapped
   and a ping on the minimap for ALERT.ping s; tapping either moves the camera there. */
const ALERT = { gap: 10, hit: 0.6, cell: 160, ping: 5, show: 3.5 };
const alerts = { g: null, last: {}, pings: [] };
function camJump(u, v) { camTouched = true; cam.x = u; cam.vx = 0; if (v !== undefined && CAMY.max > CAMY.min) cam.y = v * DY - (Y_TOP + Y_BOT) / 2; clampCam(); } // v2.65: and to its depth on a deep map
function alertRaise(kind, key, u, v, msg) {
  const g = game, k = kind + ':' + key;
  if (alerts.last[k] !== undefined && g.t - alerts.last[k] < ALERT.gap) return false;
  alerts.last[k] = g.t;
  alerts.pings.push({ u, v, t: g.t, kind }); if (alerts.pings.length > 8) alerts.pings.shift();
  const box = $('alerts');
  while (box.children.length > 2) box.firstChild.remove();
  const el = document.createElement('div');
  el.className = `t alrt ${kind === 'node' ? 'warn' : 'bad'}`; el.textContent = msg + ' ›'; el.dataset.u = Math.round(u); el.setAttribute('role', 'button');
  el.addEventListener('pointerdown', ev => { ev.stopPropagation(); camJump(u, v); el.remove(); placeToasts(); });
  box.appendChild(el); placeToasts();
  setTimeout(() => el.classList.add('out'), ALERT.show * 1000);
  setTimeout(() => { el.remove(); placeToasts(); }, ALERT.show * 1000 + 350);
  sndPlay(kind === 'node' ? 'ping' : 'alarm');
  return true;
}
function alertTick() {
  const g = game; if (!g || g.over || g.countdown > 0 || g.spectate) return;
  if (alerts.g !== g) { alerts.g = g; alerts.last = {}; alerts.pings = []; P7F.last = {}; /* v3.14 */ $('alerts').textContent = ''; } // a new or resumed match starts clean
  $('alerts').classList.toggle('thru', !!(aim || wpt)); // aiming: taps go through to the field
  for (const b of g.ents) {
    if (b.kind !== 'b' || b.side !== myS() || b.hp <= 0 || b.lastHit === undefined || g.t - b.lastHit > ALERT.hit) continue;
    if (b.type === 'hq') alertRaise('hq', 0, b.u, b.v, 'Your HQ is under attack');
    else alertRaise('bld', Math.round(b.u / ALERT.cell), b.u, b.v, `${logBName(g, myS(), b.type)} under attack`);
  }
  ping7f(g); // v3.14 (b7f): an off-screen attack on your units on an open map: a minimap ping (src/ui/open-7f.js)
  { const pm = powMul(g); if (pm < 1) { const hq = g.sides[myS()].hq; alertRaise('power', Math.round(pm * 100), hq.u, hq.v, `Power failing: base guns at ${Math.round(pm * 100)}%`); } } // v2.69 (b): once per step
  for (const n of g.nodes) {
    if (n.owner !== myS() && !(n.c && n.c[myS()] > 0)) continue; // ours, or ours being taken
    if (g.ents.some(e => e.kind === 'u' && e.side === foeS() && e.hp > 0 && !UDEF[e.type].air && !UDEF[e.type].noCap && Math.abs(e.u - n.u) <= NODE_R && visibleTo(g, myS(), e)))
      alertRaise('node', n.id, n.u, n.v, `The ${nodeLabel(n.id)} is contested`);
  }
}
function handleEvents() {
  for (const e of game.events) {
    if (e.type === 'built' && e.side === myS()) { toast(`${e.name} is ready`, 'ok'); sndPlay('built'); }
    else if (e.type === 'upgraded' && e.side === myS()) { toast(game.m2 ? 'Heavies unlocked.' : `${e.name} reached T${e.tier}`, 'ok'); sndPlay('upgrade'); }
    else if (e.type === 'alert') continue; // v2.53: alertTick shows these, per building strip and with a camera jump
    else if (e.type === 'over') sndPlay(e.winner === myS() ? 'victory' : 'defeat'); // a draw sounds like a defeat
    else if (e.type === 'destroyed' && e.side === foeS() && !e.seen && !e.hq) continue; // happened out of sight
    else if (e.type === 'destroyed') toast(e.side === myS() ? `${e.name} destroyed` : `Enemy ${e.seen ? e.name : 'HQ'} destroyed`, e.side === myS() ? 'bad' : 'ok'); // an unseen enemy HQ isn't named (v2.17: the name would tell its faction)
    else if (e.type === 'spotted' && e.side === myS()) { toast('Enemy units spotted', 'warn'); sndPlay('ping'); }
    else if (e.type === 'beaconDown' && (e.side === myS() || e.seen)) toast(e.side === myS() ? `Phase Beacon bubble collapsed: back in ${sig9c(NEW9C, 'beacon', 'down', BEACON.down)} s` : 'Enemy field bubble collapsed', e.side === myS() ? 'warn' : 'ok'); // v2.34
    else if (e.type === 'overdrive' && e.side === myS()) toast(`Overdrive: production +${Math.round(YARD.od * 100)}% for ${YARD.odDur} s`, 'ok'); // v2.32
    else if (e.type === 'warpSnap' && e.side === myS()) { toast('Warp point lost with the field: back beside your base', 'warn'); /* v2.96 (b6f) */ refreshWarpCard(); } // v2.26
    else if (e.type === 'relic') { toast(e.side === myS() ? `Relic taken: +${e.c} credits` : 'The enemy took a relic', e.side === myS() ? 'ok' : 'warn'); if (e.side === myS()) sndPlay('node'); } // v2.71
    else if (e.type === 'node' && e.t7) { if (e.side === myS() && !e.lost) sndPlay('node'); nodeToast7(e); } // v3.07 (b7a)
    else if (e.type === 'cache7') { toast(e.side === myS() ? `Supply Cache: +${e.c} credits, +${e.e} energy` : 'The enemy emptied a Supply Cache', e.side === myS() ? 'ok' : 'warn'); if (e.side === myS()) sndPlay('node'); } // v3.07 (b7a)
    else if (e.type === 'node') { if (e.side === myS() && !e.lost) sndPlay('node'); toast(e.lost ? (e.side === myS() ? 'You lost a field node' : 'Enemy lost a field node') : (e.side === myS() ? `Field node captured: +${NODE_INC.c} credits, +${NODE_INC.e} energy per second` : 'Enemy captured a field node'), (e.side === myS()) === !e.lost ? 'ok' : 'warn'); }
    else if (e.type === 'm2push') { sndPlay('m2pipe'); toast('The pipe rings three times', 'warn'); } // v3.36: the rebels' push
    else if (e.type === 'go') { showGo(); if (game.n7) toast(layoutLine7(game), ''); } // v3.07 (b7a): the match's node layout
    else if (e.type === 'extWarn') { sndPlay('siren'); toast('The Extinction Event starts in 30 seconds: finish it or lose your base', 'bad'); }
    else if (e.type === 'extStart') sndPlay('rumble');
    else if (e.type === 'ev7b') ev7bUi(e); // v3.08 (b7b): the map's event: a banner and a cue (src/ui/events-7b.js)
    else if (e.type === 'ev7bNode') ev7bNodeUi(e);
    else if (e.type === 'ex7') ex7Ui(e);
    else if (e.type === 'fer7') fer7Ui(e); // v3.18 (b7h): a Feral pack's bounty (src/ui/ferals-7h.js) // v3.17 (b7g): expansions
    else if (e.type === 'ev7cAnn' || e.type === 'ev7cPile' || e.type === 'ev7cClear') ev7cUi(e); // v3.10 (b7c): rockslides
    else if (e.type === 'ev7dTide') ev7dUi(e); // v3.11 (b7d): the tide
    else if (e.type === 'ev7eAnn' || e.type === 'ev7eTide' || e.type === 'ev7eBreak' || e.type === 'ev7eCollapse') ev7eUi(e); // v3.13 (b7e): The Citadel's walls; high tide 10 s ahead
    else if (e.type === 'shieldDown' && e.side === foeS() && !e.seen) continue;
    else if (e.type === 'shieldDown') toast(e.side === foeS() ? 'Enemy HQ shield is down. Finish it!' : 'Your HQ shield is down', e.side === foeS() ? 'ok' : 'bad');
  }
  game.events.length = 0;
}

/* ---------- Touch: drag left/right to scroll, tap a building or pad ---------- */
let gest = null;
/* v3.38: no lost event may lock the field. Everything a finger holds (gest, the two-finger pan P7F, the two minimap drags) is let go by gestOff:
   - a primary pointerdown while something is still held: that finger is gone, its pointerup never came (iOS); the new one starts fresh;
   - the last finger off the screen (touchend, touchcancel), or a lone touchstart while an older finger is still held;
   - the canvas lost the pointer (lostpointercapture), the page is hidden, a menu, the Codex or the Campaign page opens or goes, a match starts or is loaded.
   And an error inside a tap can't keep it either: endPtr lets go first, then acts. */
let downN = 0, downId = null; // how many fingers have gone down on the field, and the last one
function gestOff() {
  if (gest) { clearTimeout(gest.armT); clearTimeout(gest.longT); gest = null; }
  P7F.on = false; P7F.pts.clear(); mmDrag = false; mm7fDrag = false; cam.vx = 0;
}
const gestHeld = () => !!(gest || P7F.on || mmDrag || mm7fDrag);
function touchGone(e) { // after the pointer events of the same touch, whichever order the browser sends them in
  if (e.touches.length || !gestHeld()) return;
  const n = downN, G = gest; setTimeout(() => { if (n === downN && G === gest && gestHeld()) gestOff(); }, 0);
}
for (const t of ['touchend', 'touchcancel']) window.addEventListener(t, touchGone, { capture: true, passive: true });
window.addEventListener('touchstart', e => { if (e.touches.length === 1 && (P7F.on || (gest && gest.id !== downId))) gestOff(); }, { capture: true, passive: true });
for (const t of ['pagehide', 'pageshow']) window.addEventListener(t, gestOff);
document.addEventListener('visibilitychange', gestOff);
const toWorld = (x, y) => ({ x: (x - V.cw / 2) / V.S + cam.x, y: (y - V.A) / V.S + YB() });
function localXY(e) { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
function inDiamond(wx, wy, cx, cy, h) { return Math.abs(wx - cx) / (2 * h * IX) + Math.abs(wy - cy) / (2 * h * IY) <= 1; }
function fwdTap(x, y) { // v2.65: a free forward pad: yours to build on while you hold its post (true: the tap was on one)
  const w = toWorld(x, y);
  for (let k = 0; k < FWD_PADS.length; k++) {
    const F = FWD_PADS[k], q = P(F.at[0], F.at[1]);
    if (!inDiamond(w.x, w.y, q.x, q.y, PAD_H + 4) || fwdAt(game, FWD_SLOT + k)) continue;
    if (game.nodes[F.node].owner === myS()) { openPad(FWD_SLOT + k); return true; }
    toast('Capture this forward pad first: stand ground troops on its post', ''); closePanel(); return true;
  }
  return false;
}
function handleTap(x, y) {
  if (!game) return;
  hideInfo();
  if (game.spectate) return; // a spectator only watches (drag still moves the camera)
  if (game.range) { trTap(x, y); return; } // v2.81: the Test Range places, inspects, and (Control blue myself) commands
  if (wpt) { wptTap(x, y); return; }
  if (aim) { aimTap(x, y); return; }
  if (ctlOn() && !SELN.size) { const h = unitHit(x, y, myUnits()); if (h && h.d > CT.edge && thingTap(x, y)) return; } // batch 9d: a unit's tap area is bigger now; its outer edge gives way to a building, pad, node or site right under the finger
  if (ctlFieldTap(x, y)) return; // v2.74: a unit selects it; with units selected, the ground is where they go
  if (!thingTap(x, y)) closePanel();
}
function thingTap(x, y) { // what stands on the field under a tap: a node, a forward pad, an expansion site, a building, a free pad (true: one was)
  if (game.n7 && nodeTap7(x, y)) return true; // v3.07 (b7a): a typed node's info card (src/ui/nodes-7a.js)
  if (FWD_PADS.length && fwdTap(x, y)) return true; // v2.66: a forward pad under the tap
  if (game.ex7 && exTap7g(x, y)) return true; // v3.17 (b7g): an expansion site or one of its free pads
  const w = toWorld(x, y), hits = [];
  for (const b of game.ents) {
    if (b.kind !== 'b' || b.side !== myS()) continue;
    const d = BDEF[b.type], p = P(b.u, b.v), hw = 2 * d.half * IX * BS + 6;
    const y0 = p.y - (d.half + d.h) * BS - 12, y1 = p.y + d.half * BS + 6;
    if (Math.abs(w.x - p.x) <= hw && w.y >= y0 && w.y <= y1) hits.push(b);
  }
  hits.sort((a, b) => b.v - a.v || a.id - b.id); // front first (v2.92: ties by id, not by place in the entity list, which batch 6b shuffles each tick)
  if (hits.length) {
    // tapping the same spot again steps to the building behind
    let pick = hits[0];
    if (tapCycle && Math.hypot(x - tapCycle.x, y - tapCycle.y) < 24 && sel && hits.includes(sel)) pick = hits[(hits.indexOf(sel) + 1) % hits.length];
    tapCycle = { x, y };
    openPanel(pick);
    if (hits.length > 1 && pick === hits[0]) toast('Tap again to select the building behind', '');
    return true;
  }
  tapCycle = null;
  for (let k = 0; k < SLOT_COUNT; k++) {
    const p = slotPos(myS(), k), q = P(p.u, p.v);
    if (!game.sides[myS()].slots[k] && inDiamond(w.x, w.y, q.x, q.y, PAD_H + 4)) { openPad(k); return true; }
  }
  if (sigPadOn() && SIG.on && !game.m2 && BD(pFac(), 'sigA') && !sigOnPad(game, myS())) { const p = slotPos(myS(), SIG_SLOT), q = P(p.u, p.v); if (inDiamond(w.x, w.y, q.x, q.y, PAD_H + 4)) { openPad(SIG_SLOT); return true; } } // v2.43
  return fwdTap(x, y);
}
cv.addEventListener('pointerdown', e => {
  downN++; downId = e.pointerId;
  if (e.isPrimary && gestHeld()) gestOff(); // v3.38: the finger before this one is gone
  if (P7F.on) return; // v3.14 (b7f): two fingers already panning
  if (gest) { pan7fStart(e); return; } // one finger at a time (v3.14, b7f: on an open map a second finger pans with the first, src/ui/open-7f.js)
  try { cv.setPointerCapture(e.pointerId); } catch (_) {}
  const p = localXY(e);
  cam.vx = 0;
  gest = { id: e.pointerId, lx: p.x, ly: p.y, sx: p.x, sy: p.y, t0: performance.now(), t: performance.now(), moved: 0 };
  if (beam7f2Aim() && !paused) gest.beam = true; // v3.16 (b7f2): aiming the Beam: a drag aims it instead of moving the camera
  // v2.74: hold still a moment, then drag: a box (v2.78; it was a lasso). A quick drag still scrolls
  if (ctlOn() && !paused && !aim && !wpt) { const G = gest; G.armT = setTimeout(() => { if (gest === G && G.moved < CT.still) { G.box = true; cam.vx = 0; } }, CT.lassoMs);
    const h = !game.range || game.sides[myS()].manual ? unitHit(p.x, p.y, myUnits()) : null; // v3.19 (b8a): press and hold one of your units: every unit of its type on the map
    if (h) { G.unit = h.e.type; G.longT = setTimeout(() => { if (gest !== G || G.moved >= CT.still || !ctlOn() || paused) return; G.box = false; G.lp = true; G.lpS = [...SELN]; selTypeAll(G.unit); }, CT.longMs); } }
});
cv.addEventListener('pointermove', e => {
  if (pan7fMove(e)) return; // v3.14 (b7f): a two-finger pan
  if (!gest || e.pointerId !== gest.id) return;
  const p = localXY(e);
  if (gest.lp) { // v3.19 (b8a): its long press is done; dragged well away after all: it is the box, with the selection from before
    if (Math.hypot(p.x - gest.sx, p.y - gest.sy) < CT.longOut) return;
    gest.lp = false; gest.box = true; gest.moved = CT.longOut; SELN.clear(); for (const i of gest.lpS) SELN.add(i); refreshCtl();
  }
  if (gest.beam) { gest.lx = p.x; gest.ly = p.y; gest.moved = Math.max(gest.moved, Math.hypot(p.x - gest.sx, p.y - gest.sy)); if (beam7f2Aim()) beamDrag7f2(gest, p.x, p.y); return; } // v3.16 (b7f2)
  const dx = p.x - gest.lx, dy = p.y - gest.ly, now = performance.now(), dtm = Math.max(8, now - gest.t);
  if (gest.box) { gest.lx = p.x; gest.ly = p.y; gest.moved = Math.max(gest.moved, Math.hypot(p.x - gest.sx, p.y - gest.sy)); return; } // v2.78: drawing a box, not scrolling
  gest.lx = p.x; gest.ly = p.y; gest.t = now;
  if (CAMY.max > CAMY.min) cam.y -= dy / V.S; // v2.65: a deep map pans up and down too
  gest.moved = Math.max(gest.moved, Math.hypot(p.x - gest.sx, p.y - gest.sy));
  if (Math.abs(dx) > 0) camTouched = true;
  cam.x -= dx / V.S; clampCam();
  cam.vx = lerp(cam.vx, -dx / V.S / (dtm / 1000), 0.5);
});
function endPtr(e) {
  if (pan7fEnd(e)) return; // v3.14 (b7f)
  if (!gest || e.pointerId !== gest.id) return;
  const p = localXY(e), G = gest;
  clearTimeout(G.armT); clearTimeout(G.longT);
  gest = null; // v3.38: let go first: an error in what follows left it set, and the field dead
  if (G.lp) return; // v3.19 (b8a)
  if (G.box && e.type === 'pointerup') { // v2.78: a box drawn (a hold without dragging is still a tap)
    if (Math.max(Math.abs(p.x - G.sx), Math.abs(p.y - G.sy)) >= CT.lassoMin) boxSelect(G.sx, G.sy, p.x, p.y);
    else if (G.moved < 10 && performance.now() - G.t0 < 800) handleTap(p.x, p.y);
    return;
  }
  if (e.type === 'pointerup' && G.moved < 10 && (G.beam || performance.now() - G.t0 < 500)) { cam.vx = 0; handleTap(p.x, p.y); }
}
cv.addEventListener('pointerup', endPtr);
cv.addEventListener('pointercancel', endPtr);
cv.addEventListener('lostpointercapture', e => { if (!pan7fEnd(e) && gest && gest.id === e.pointerId) gestOff(); }); // v3.38: comes after pointerup, when nothing is held any more; alone, the finger is gone
// Overview map in the top bar: tap or drag to jump
let mmDrag = false;
function mmJump(e) { camTouched = true; TUT.sig.mm = true; const r = mm.getBoundingClientRect(), k = (r.width - 8) / (UMAX - UMIN); cam.x = UMIN + (e.clientX - r.left - 4) / k; cam.vx = 0; if (CAMY.max > CAMY.min) cam.y = mmV(e.clientY - r.top, r.height) * DY - (Y_TOP + Y_BOT) / 2; // v2.65: and its depth
  if (e.type === 'pointerdown' && game) { const p = alerts.pings.filter(p => game.t - p.t < ALERT.ping).sort((a, b) => Math.abs(a.u - cam.x) - Math.abs(b.u - cam.x))[0]; if (p && Math.abs(p.u - cam.x) * k <= 12) cam.x = p.u; } // v2.53: a tap on an alert's ping lands on it
  clampCam(); }
mm.addEventListener('pointerdown', e => {
  if (mmAtk8a(mm, e)) return; // v3.19 (b8a): Attack, then a tap on the minimap (open maps)
  mmDrag = true; try { mm.setPointerCapture(e.pointerId); } catch (_) {} mmJump(e); });
mm.addEventListener('pointermove', e => { if (mmDrag) mmJump(e); });
mm.addEventListener('pointerup', () => { mmDrag = false; });
for (const t of ['pointercancel', 'lostpointercapture']) mm.addEventListener(t, () => { mmDrag = false; });
cv.addEventListener('wheel', e => { e.preventDefault(); camTouched = true; cam.x += (e.deltaX || e.deltaY) / V.S; clampCam(); }, { passive: false });
document.addEventListener('gesturestart', e => e.preventDefault());

/* ---------- Buttons ---------- */
for (const b of document.querySelectorAll('.tabs button')) b.addEventListener('click', () => {
  tab = b.dataset.tab;
  for (const x of document.querySelectorAll('.tabs button')) x.classList.toggle('on', x === b);
  buildCards();
});
$('bSpeed').addEventListener('click', () => { speed = game && game.spectate ? (speed >= 4 ? 1 : speed * 2) : speed >= 3 ? 1 : speed + 1; $('bSpeed').textContent = speed + '×'; }); // spectating (v2.38): 1×, 2×, 4×
$('bPause').addEventListener('click', () => { if (running && game && !game.over) pauseGame(); });
document.addEventListener('visibilitychange', () => { if (document.hidden && running && !paused && game && !game.over) pauseGame(); else if (document.hidden) saveGame(); });
window.addEventListener('pagehide', saveGame);

