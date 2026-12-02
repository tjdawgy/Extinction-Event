/* ---------- Match intro: both bases in view, then GET READY 3-2-1, GO ---------- */
const INTRO_T = 1.5; // seconds of the wide view before the 3-second count; the world is frozen for all of it
let camTouched = false, cdShown = '', goTimer = null;
// k = 0: zoomed out to show both bases; k = 1: normal view of the home base
function introCamera(k) {
  const e = k * k * (3 - 2 * k), fit = Math.min(1, V.cw / ((L - 2 * HQ_U + 420) * V.S0)); // both full pad diamonds
  applyZoom(lerp(fit, 1, e));
  if (!camTouched) { cam.x = lerp(L / 2, homeX(), e); cam.vx = 0; clampCam(); }
}
function setCountdown(label, big, cls) {
  const el = $('cd'), key = label + '|' + big + '|' + cls;
  if (cdShown === key) return;
  cdShown = key;
  el.className = cls; el.querySelector('small').textContent = label;
  const b = el.querySelector('b'), was = b.textContent;
  b.textContent = big;
  if (big && big !== was) { b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); }
}
function updateIntro() {
  if (!game || game.countdown <= 0) { if (V.zoom !== 1) applyZoom(1); return; }
  const cd = game.countdown;
  introCamera(clamp((2.2 - cd) / 1.4, 0, 1));
  if (cd > COUNTDOWN) setCountdown(`DESTROY THE ${teamName(foeS()).toUpperCase()} HQ`, '', '');
  else setCountdown('GET READY', String(Math.ceil(cd)), '');
}
function showGo() {
  clearTimeout(goTimer);
  setCountdown('', 'GO!', 'go');
  goTimer = setTimeout(hideCountdown, 800);
}
function hideCountdown() { clearTimeout(goTimer); goTimer = null; cdShown = ''; $('cd').className = 'hide'; }

// Toasts sit centered under the top bar, or left of the building panel while it shows (v2.15.1)
function placeToasts() {
  const box = $('toasts'), bp = $('bp');
  const r = bp.classList.contains('hide') || getComputedStyle(bp).visibility === 'hidden' ? null : bp.getBoundingClientRect();
  const l = $('hud').getBoundingClientRect().left;
  const al = $('alerts'), a = al && al.children.length ? al.getBoundingClientRect() : null; // v2.53: beside the alert column while alerts show
  const x0 = a ? a.right + 8 : l, x1 = r ? r.left - 8 : a ? innerWidth - l - 66 : 0; // 66: clear of the ability buttons
  box.classList.toggle('side', !!(r || a));
  box.style.left = r || a ? `${x0}px` : ''; box.style.width = r || a ? `${Math.max(120, x1 - x0)}px` : '';
}
function toast(msg, kind = '') {
  const box = $('toasts');
  placeToasts();
  while (box.children.length > 2) box.firstChild.remove();
  const el = document.createElement('div');
  el.className = 't ' + kind; el.textContent = msg; box.appendChild(el);
  setTimeout(() => el.classList.add('out'), 1700);
  setTimeout(() => el.remove(), 2050);
}

/* ---------- Production badges (v3.04) ----------
   A small badge in the top-left corner of each Build card (and on its info card) says what the building gives: credits,
   energy or army size (the top bar's icons), the kind of unit it trains (infantry, vehicles, aircraft), a defence gun, or
   a signature building (gold star). prodKind reads it from the building's data, never its name: a signature role, a gun,
   its income, its army size, or the group (UGROUPS) of the first-tier units its role trains for that faction. The new
   icons are flat SVG shapes in a 16-unit box, one colour each. UI only. */
const PROD_SVG = {
  inf: '<circle cx="7" cy="3.6" r="2.4"/><path d="M5 2.6a2.4 2.2 0 0 1 4.6-.4H11v1.3H4.7z"/><path d="M3.6 15V9.4C3.6 7.6 4.8 6.8 7 6.8s3.4.8 3.4 2.6V15H8.2v-3.6H5.8V15z"/><path d="M9.6 9.6l4.6-5.4.9.8-4.6 5.4z"/>',
  arm: '<rect x="1" y="10" width="14" height="4.4" rx="2.2"/><path d="M2.4 9.2l1.4-2.2h8.4l1.4 2.2z"/><path d="M5 6.6a3 2.6 0 0 1 6 0z"/><rect x="9.4" y="4.6" width="6.2" height="1.5" rx=".7"/><g fill="#0b1426"><circle cx="3.6" cy="12.2" r=".9"/><circle cx="6.6" cy="12.2" r=".9"/><circle cx="9.4" cy="12.2" r=".9"/><circle cx="12.4" cy="12.2" r=".9"/></g>',
  air: '<path d="M8 .6c.8 0 1.2 1 1.2 2.4v3.4l6.2 3.8v1.8L9.2 10v2.8l2 1.6V16L8 15l-3.2 1v-1.6l2-1.6V10L.6 12V10.2l6.2-3.8V3C6.8 1.6 7.2.6 8 .6z"/>',
  def: '<path d="M2 15l1.4-5h9.2l1.4 5z"/><path d="M4.2 9.4a3.8 3.6 0 0 1 7.6 0z"/><path d="M9.4 6.4l4.6-4 1 1.1-4.4 4.1z"/>',
  sig: '<path d="M8 .8l2.1 4.6 5 .5-3.8 3.4 1.1 5L8 11.7l-4.4 2.6 1.1-5L.9 5.9l5-.5z"/>',
};
const PROD_COL = { inf: '#8fd8ff', arm: '#8fd8ff', air: '#8fd8ff', def: '#ff9a5c', sig: '#ffcf6a' };
const PROD_NAME = { c: 'Produces credits', e: 'Produces energy', p: 'Raises army size', inf: 'Trains infantry', arm: 'Builds vehicles', air: 'Builds aircraft', def: 'Defence', sig: 'Signature building' };
function prodKind(fac, type) { // what a faction's building of this role gives (null: nothing to show)
  const d = BD(fac, type); if (!d || type === 'hq') return null;
  if (d.sig) return 'sig';
  if (d.gun) return 'def';
  const inc = d.inc && d.inc[1];
  if (inc && inc.c > 0) return 'c';
  if (inc && inc.e > 0) return 'e';
  if (d.pop && d.pop[1] > 0) return 'p';
  const made = Object.keys(UDEF).filter(t => UDEF[t].from === type && !UDEF[t].noTrain && facOf(UDEF[t].fac || DEFAULT_FACTION) === facOf(fac) && GROUP_OF[t]);
  const t1 = made.filter(t => UDEF[t].tier === 1), pool = t1.length ? t1 : made, n = {};
  for (const t of pool) { const k = GROUP_OF[t] === 'sup' ? 'air' : GROUP_OF[t]; n[k] = (n[k] || 0) + 1; }
  const best = Object.keys(n).sort((a, b) => n[b] - n[a])[0];
  return best || null;
}
const prodIco = k => PROD_SVG[k] ? `<svg viewBox="0 0 16 16" fill="${PROD_COL[k]}" aria-hidden="true">${PROD_SVG[k]}</svg>` : `<i class="ico ${k}"></i>`;
const prodBadge = (fac, type) => { const k = prodKind(fac, type); return k ? `<span class="pb pb-${k}" title="${PROD_NAME[k]}" aria-label="${PROD_NAME[k]}">${prodIco(k)}</span>` : ''; };
function drawIcon(cvs, kind, type, fac) {
  const dpr = Math.min(2, window.devicePixelRatio || 1), W = 56, H = 32;
  cvs.width = W * dpr; cvs.height = H * dpr;
  const c = cvs.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0);
  setTeams(game && game.tc); // v2.93: in this match's colours (the cards are built before its first frame)
  if (kind === 'b') {
    const d = BDEF[type], s = Math.min(54 / (d.half * 3.6), 31 / (d.half * 2 + d.h + 4));
    c.translate(W / 2, H - 1 - d.half * s); c.scale(s, s); drawBOf(fac)[type](c, TEAM[myS()], 1.2, null, 1);
  } else fitUnitIcon(c, type, W, H, TEAM[myS()]);
}
// v3.00 (batch 6j, A4; drawing only): a unit's card picture keeps its old scale and place unless its art would cross the card's
// edge (the top or sides; a ground unit may stand on the bottom edge): then it shrinks to fit and is centred. artBB measures the
// art's drawn extent about its origin once per type (alpha over 24 on a scratch canvas at 2×).
const ART_BB = {};
function artBB(type) {
  if (ART_BB[type] !== undefined) return ART_BB[type];
  const SW = 640, SH = 480, Z = 2, sc = document.createElement('canvas'); sc.width = SW; sc.height = SH;
  const c = sc.getContext('2d'); c.translate(SW / 2, SH / 2); c.scale(Z, Z);
  try { DRAW_U[type](c, TEAM[0], { anim: 0, moving: false, recoil: 0 }); } catch (e) { return (ART_BB[type] = null); }
  const px = c.getImageData(0, 0, SW, SH).data; let x0 = SW, y0 = SH, x1 = -1, y1 = -1;
  for (let y = 0; y < SH; y++) for (let x = 0; x < SW; x++) if (px[(y * SW + x) * 4 + 3] > 24) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  return (ART_BB[type] = x1 < 0 ? null : { x0: (x0 - SW / 2) / Z, x1: (x1 + 1 - SW / 2) / Z, y0: (y0 - SH / 2) / Z, y1: (y1 + 1 - SH / 2) / Z });
}
function fitUnitIcon(c, type, W, H, T) {
  const d = UDEF[type], b = artBB(type), pad = 1;
  let s = d.air ? 1.1 : Math.min(1.45, 28 / (visH(type) + 4)), ox = W / 2 - (type === 'artillery' || type === 'titan' ? 3 : 0), oy = d.air ? H / 2 : H - 2;
  if (b && (ox + b.x0 * s < pad || ox + b.x1 * s > W - pad || oy + b.y0 * s < pad || (d.air && oy + b.y1 * s > H - pad))) {
    s = Math.min(s, (W - 2 * pad) / (b.x1 - b.x0), (H - 2 * pad) / (b.y1 - b.y0));
    ox = W / 2 - (b.x0 + b.x1) / 2 * s; oy = d.air ? H / 2 - (b.y0 + b.y1) / 2 * s : Math.max(pad - b.y0 * s, Math.min(H - 2, H - pad - b.y1 * s));
  }
  c.translate(ox, oy); c.scale(s, s); DRAW_U[type](c, T, { anim: 0, moving: false, recoil: 0 });
}

/* ---------- Hold a card for details ---------- */
// v2.45: tips that quote a number read it from the data when read (getters), so they never disagree with the stats
const UNIT_TIPS = {
  rifle: ['Infantry swarms, and aircraft in numbers', 'Snipers, Tanks, Artillery, Turrets'],
  heavy: ['Tanks, Titans and aircraft', 'Snipers, Tanks'],
  get sniper() { const u = UDEF.sniper; if (REWORK.b4a) return [`Infantry in a line: the round goes through its target and hits up to ${u.pierce?.n} more behind it, weaker each time, and every infantry unit it hits is pinned for ${txN(PIN.dur)} s (it can't move, but still shoots)`, 'Tanks, Gunships, Gorebores; infantry spread out instead of lined up']; return [`Infantry, best in a line: the round goes through its target and hits up to ${u.pierce?.n} more behind it, weaker each time`, 'Tanks, Gunships; units spread out']; }, // v2.37
  tank: ['Infantry, vehicles and buildings', 'Heavies, Gunships'],
  get artillery() { const u = UDEF.artillery, rw = REWORK.b2a; return [`Clumps, dug-in units and buildings from ${txN(u.range)} range: every shot is a salvo of ${u.salvo?.n} shells that blankets the area (minimum range ${txN(u.minRange)})${rw && REWORK.artDeploy ? `; it deploys in ${txN(ART.deploy)} s before firing and packs up in ${txN(ART.pack)} s before moving` : ''}${rw && REWORK.artTelegraph ? `; each shell's landing spot is marked on the ground for at least ${txN(ART.fly)} s` : ''}`, rw ? 'Flanks, catching it on the move, Gorebores, Gunships; units that keep moving step out of its markers' : 'Anything that gets close, Gunships; a lone fast unit (the shells land wide)']; }, // v2.37; v2.82: deploy and telegraphed shells
  get titan() { const u = UDEF.titan; if (REWORK.b2b) return [`Holding ground with infantry: Last Fist infantry within ${txN(TITAN.coverR)} of it take ${txP(TITAN.cover)} less damage from ranged attacks (several Titans don't add up); next to an enemy building it plants (${txN(TITAN.plant)} s, rooted until it unplants in ${txN(TITAN.unplant)} s) and hits buildings within ${txN(TITAN.breach)} ${txX(TITAN.bmul)} as hard; its cannon reaches ${txN(TITAN.range)}`, 'Heavies, Gunships; killing or scattering its infantry, and hitting it while it is planted']; return [`Buildings and everything on the ground once planted: siege lock takes ${txN(u.siege?.plant)} s, then +${txN(u.siege?.reach)} range and +${txP((u.siege?.bmul) - 1)} against buildings; it can't move until it unplants (${txN(u.siege?.unplant)} s)`, 'Heavies, Gunships; fast units that arrive while it plants or unplants']; }, // v2.37
  get aircraft() { if (REWORK.b4a) return [`Vehicles and Artillery: a salvo of ${SALVO.n} missiles ${txN(SALVO.gap)} s apart (${txN(SALVO.dmg)} each), then ${txN(SALVO.reload)} s to reload; range ${txN(rwShow(null, 'aircraft').range)}, ground and air`, 'Interceptors, Heavies, Turrets; strike while it reloads']; return ['Vehicles and Artillery', 'Interceptors, Heavies, Turrets']; }, // v2.86: salvos (batch 4a)
  get interceptor() { return [REWORK.b4b ? 'Aircraft only, Wraithwings included (it tracks them through their hops); escorts your Leviathans and Gunships' : 'Aircraft only; escorts your Leviathans and Gunships', 'Heavies, Marines, Turrets']; }, // v2.87
  get leviathan() { const u = UDEF.leviathan; if (REWORK.b4b) { const d = rwShow(null, 'leviathan'); return [`Buildings and slow groups: with a target within ${txN(LEV.reach)} it flies a bombing run straight across it, dropping ${d.carpet.n} bombs ${txN(d.carpet.gap)} apart along its path (${txN(d.dmg)} each), carries on ${txN(LEV.over)} beyond and turns (${txN(LEV.turn)} s, no bombs) for the next pass`, 'Interceptors, Heavies, Hydras, Turrets; anything fast that dodges its line; it can\'t hit aircraft and needs Interceptor escorts']; } return [`Buildings in a row: it carpet-bombs a line of ${u.carpet?.n} bombs along its path; it can't hit aircraft`, 'Interceptors, Heavies, Hydras, Turrets; a single hardened target']; }, // v2.37
  get medic() { const u = UDEF.medic; return [`No weapon: heals your infantry nearby (${txP(u.heal)} of HP per second)`, 'Anything that hits air']; },
  get drone() { const u = UDEF.drone; return [`No weapon: sees ${txN(SIGHT.drone)} far, spots for Artillery (at most ${u.max})`, 'Anything that hits air']; },
  flame: ['Massed infantry at close range, anyone on a node', 'Tanks, Artillery, Heavies, Titans'],
  get hydra() { return [REWORK.b4a ? 'Aircraft first (it tracks Wraithwings through their hops), then infantry swarms; slowly chips buildings' : 'Aircraft first, then infantry swarms; slowly chips buildings', 'Tanks, Titans, Artillery']; }, // v2.87
  get skitterling() { const u = UDEF.skitterling; if (REWORK.b5b) return [`Lone units, ranged units and nodes, in numbers: one order hatches a brood of ${BROOD.n} (${broodCost({ rw: REWORK })} credits, ${txN(BROOD.time)} s, ${BROOD.hp} health each); it bites harder when several attack one target (up to +${txP(u.swarm.max)}), runs up to +${txP(SURGE.max)} faster with the swarm around it and attacks ${txP(KFRENZY.rate - 1)} faster for ${txN(KFRENZY.dur)} s after a kill nearby. ${txN(u.pop)} supply each, at most ${u.max} alive`, "Splash damage: Tanks, Flame Tanks, Worldbreaker lines, Shardstorm chains; walls and barriers; Turrets; it can't hit aircraft"]; return [`Lone ranged units and nodes; hits harder when several bite the same target (up to +${txP(u.swarm.max)}). ${txN(u.pop)} supply each, at most ${u.max} alive`, "Splash damage, Flame Tanks, Turrets; it can't hit aircraft"]; }, // v2.37; v2.88: broods, surge, frenzy (batch 5b)
  get mite() { const u = UDEF.mite; return [`Swarming lone units and buildings for free: a clutch every ${txN(MOUND.every)} s from the Brood Mound; at T3 a killed Mite bursts into acid`, "Anything at all: very little HP; it can't hit aircraft or capture nodes"]; },
  get bulwark() { const u = UDEF.bulwark; if (REWORK.b3b) return [`Holding the line on its creep: braces when hit (${txP(u.brace.cut)} less damage for ${txN(u.brace.dur)} s, every ${txN(u.brace.cd)} s); on its own creep it regenerates ${txN(BULK.fight)} health a second even in combat and ${txN(BULK.calm)}× the usual creep regeneration out of it`, 'Heavies, Tanks; drawing it off its creep, being surrounded']; return [`Soaking up fire at the front; braces when hit (${txP(u.brace.cut)} less damage for ${txN(u.brace.dur)} s, every ${txN(u.brace.cd)} s)`, 'Heavies, Tanks; being surrounded']; },
  razorwing: ['Exposed ground units and aircraft; dives from the air', 'Anything that hits air, Turrets'],
  get leaper() { const u = UDEF.leaper; if (REWORK.b3a) return [`Vehicles, walkers and big ground units: it leaps up to ${txN(u.leap.range)} (every ${txN(u.leap.cd)} s) and latches on, eating ${txN(latchDps({ rw: REWORK }))} health a second and slowing its host ${txP(LATCH.slow)} (up to ${txN(LATCH.max)} on one host; the slow doesn't add up). If the host dies, each Leaper on it hatches ${txN(LATCH.hatch)} Skitterlings for ${txN(LATCH.life)} s (at most ${txN(LATCH.hatchMax)})`, 'Shoot it off its host (it can be hit, splash too), Flame Tanks, focused fire']; return [`Snipers, Artillery and other ranged units: it leaps up to ${txN(u.leap.range)} onto them (every ${txN(u.leap.cd)} s)`, 'Splash, Flame Tanks, focused fire']; },
  get ravager() { const u = UDEF.ravager; if (REWORK.b3a) return [`Long fights: every ground unit that dies leaves remains for ${txN(RAV.life)} s; within ${txN(RAV.r)} of them, out of combat or under ${txP(RAV.low)} health, it devours them over ${txN(RAV.eat)} s: ${txP(RAV.heal)} of its health back and +${txP(RAV.dmg)} damage and +${txP(RAV.hp)} health, up to ${txN(RAV.max)} times`, 'Kill it early, before it feeds; Tanks, Turrets']; return [`Light armor (its maul does ${txX(DMG[u.weapon].light)}); every kill sends it into a ${txN(u.bloodfrenzy?.dur)} s frenzy (faster attacks and movement), refreshed by the next kill`, 'Tanks, Turrets, focused fire']; }, // v2.37
  get spitter() { if (REWORK.b5b) return [`Aircraft first, then ground: volleys of ${QUILL.n} acid quills ${txN(QUILL.gap)} s apart (${txN(QUILL.dmg)} each, ${txX(QUILL.air)} against aircraft), a volley every ${txN(QUILL.cycle)} s, range ${txN(QUILL.range)}; its acid makes targets take more damage (corrosion)`, 'Anything that reaches it, splash, barriers that block its quills']; return ['Aircraft and ground from range; its acid makes targets take more damage (corrosion)', 'Anything that reaches it, splash']; }, // v2.88: volleys (batch 5b)
  get bilecaster() { const u = UDEF.bilecaster; if (REWORK.b4a) return [`Packed fights and chokes: every ${txN(BILE.cd)} s it lobs a glob (range ${txN(BILE.range)}, ${txN(BILE.dmg)} damage within ${txN(BILE.splash)}) that leaves an acid pool (radius ${txN(BILE.r)}, ${txN(BILE.life)} s): enemies in it take ${txN(BILE.dps)} a second and ${txP(BILE.corr)} more damage, while inside and for ${txN(BILE.after)} s after; up to ${txN(BILE.max)} pools each`, "Stepping out of the pools, spreading out, units that outrange it; it can't hit aircraft"]; return [`Marking targets from ${txN(u.range)} range: a single bile dart whose corrosion lasts ${txN(u.corrode.dur)} s (+${txP(u.corrode.amt)} damage taken)`, "Swarms (one target at a time), anything that reaches it; it can't hit aircraft"]; }, // v2.37
  get bilelobber() { const u = UDEF.bilelobber; return [`Softening an army from ${txN(u.range)} range: its splash corrodes everything it hits for ${txN(u.corrode?.dur)} s (minimum range ${txN(u.minRange)})`, 'Anything that gets close, aircraft; weak against buildings on its own']; }, // v2.37
  get gorebore() { return [`Artillery, Snipers and other ranged backlines: it burrows (speed ${txN(BORE.speed)}, can't be hit) and erupts under them for ${txN(BORE.dmg)} damage around it (radius ${txN(BORE.r)}), then fights up close; it can burrow again ${txN(BORE.cd)} s after each eruption`, `Watching for its dirt trail, guards beside the backline, focus fire while it is up (${txN(BORE.expose)} s exposed after each eruption); it can't hit aircraft`]; }, // v2.82
  get ruinmaw() { if (!REWORK.b2b) return ['Buildings above all; every hit leaves a short acid pool', 'Fast attackers, aircraft, Heavies']; return [`Getting your army behind the enemy: it tunnels unseen (speed ${txN(RUIN.speed)}, can't be hit) and surfaces where you send it; surfaced it is a gate: Bloomhost ground units you send into the Tunnel (at your Hive) come out of its mouth ${txN(RUIN.transit)} s later, one every ${txN(RUIN.every)} s. It bites units beside it for ${txN(RUIN.bite)} and chews a building beside it for ${txN(RUIN.chew)} every ${txN(RUIN.chewCd)} s`, 'Watching for its trail, killing it fast once it surfaces (everyone inside its tunnel dies with it); Heavies, aircraft']; }, // v2.83
  get thornback() { const u = UDEF.thornback; return [`The front line; anyone who hits it up close takes ${txP(u.thorns.frac)} of the damage back`, 'Ranged focus, Tanks, aircraft']; },
  get dreadthorn() { if (REWORK.b3b) return [`Packed lines: with enemies ${txN(TRAMPLE.min)}-${txN(TRAMPLE.max)} away it charges (speed ${txN(TRAMPLE.speed)}, up to ${txN(TRAMPLE.len)}, every ${txN(TRAMPLE.cd)} s), dealing ${txN(TRAMPLE.dmg)} to every ground unit in its path and knocking it ${txN(TRAMPLE.knock)} aside; buildings and ridges stop it; then it is dazed for ${txN(TRAMPLE.daze)} s. Tap an enemy within ${txN(TRAMPLE.max)} to aim the next charge`, 'Spread out; punish the daze with focused fire, Tanks, aircraft']; const u = UDEF.dreadthorn; return [`Packed infantry: a hit of ${txN(u.burst.trigger)}+ releases a spine burst around it (every ${txN(u.burst.cd)} s)`, 'Ranged focus, Tanks, aircraft']; },
  get shardling() { if (REWORK.b3b) return [`Duels: every ${txN(PARRY.cd)} s it parries the next hit completely (splash too) and, if the attacker is in melee with it, strikes back for ${txN(PARRY.mul)}× its damage at once`, 'Ranged fire and splash from outside its reach; small hits to spend the parry first']; return ['Lone ranged units and nodes: fast light blades, ground and buildings', 'Focus fire, splash, Flame Tanks; it can\'t hit aircraft']; }, // v2.85: the parry (batch 3b)
  get bastion() { if (REWORK.b3b) return [`Ranged fire: a curved shield wall ${txN(BAR.off)} in front of it, ${txN(BAR.half * 2)} wide, takes every enemy shot that would pass through (${txN(barHp({ rw: REWORK }))} health, back ${txN(BAR.regen)} a second after ${txN(BAR.calm)} s unhit; broken, it is down ${txN(BAR.down)} s); its pulse reaches ${txN(rwShow(null, 'bastion').range)}`, 'Melee, lobbed shells (Artillery) that arc over, flanking around the wall']; const u = UDEF.bastion; return [`Holding the front: when hit after its ${txN(u.surge?.cd)} s cooldown its shields surge back (${txP(u.surge?.rate)} per second for ${txN(u.surge?.dur)} s, even under fire)`, 'Burst that breaks through to its health, corrosion; aircraft']; }, // v2.37
  get wraithwing() { const u = UDEF.wraithwing; if (REWORK.b4a) return [`Raids: it teleports in hops of up to ${txN(HOP.len)} every ${txN(HOP.every)} s and fires a bolt (${txN(HOP.dmg)}, range ${txN(HOP.range)}, air, ground and buildings) each time it lands; shots flying at it when it hops miss, and most enemies need ${txN(HOP.reacq)} s to target it again`, 'Dedicated anti-air and defences track it through its hops (Hydras, Interceptors, Turrets, Maws, Null Lances); chaining beams (Shardstorms); guards on the economy']; return [`A fast flyer that phases out for ${txN(u.phase?.dur)} s when hit (it can't be touched or fire), then can't phase again for ${txN(u.phase?.cd)} s`, 'Rapid-fire anti-air: Interceptors, Hydras, Turrets']; }, // v2.37
  get riftstalker() { const u = UDEF.riftstalker; if (REWORK.b3a) return [`Exposed ranged units: it phase-steps onto them (up to ${txN(u.leap.range)}, every ${txN(u.leap.cd)} s) and stays to fight; a kill chain-blinks it to the next ranged unit within ${txN(RS.r)} (up to ${txN(RS.chain)} per strike, no cooldown); breaking its shields, or running out of targets, blinks it straight home`, 'Break its shields fast; something sturdy beside the backline']; return [`Lone ranged units: it phase-steps onto them (up to ${txN(u.leap.range)}, every ${txN(u.leap.cd)} s), strikes once and steps back to where it leapt from`, 'A guarded backline; burst when it lands']; }, // v2.37
  get parallax() { const u = UDEF.parallax; if (REWORK.b3a) return [`Saving expensive units: when an Axiarch ground ally within ${txN(SWAP.r)} drops under ${txP(SWAP.low)} health, it swaps places with it (every ${txN(SWAP.cd)} s, not while itself under ${txP(SWAP.self)}); its blows disrupt (${txP(u.disrupt.amt)} less damage for ${txN(u.disrupt.dur)} s)`, 'Spread damage instead of focusing one unit, or kill it first']; return [`Ranged units: it phase-steps behind them; its blows disrupt (${txP(u.disrupt.amt)} less damage for ${txN(u.disrupt.dur)} s)`, 'Focus fire, heavy frontline units, Turrets']; },
  get lancer() { const u = UDEF.lancer; return [`Tanky single targets and aircraft: every hit on the same target does ${txP(u.focus?.per)} more, up to +${txP(u.focus?.per * u.focus?.max)}`, 'Swarms (it starts over on a new target); melee units that reach it']; }, // v2.37
  get marksman() { if (REWORK.b4a) return [`High-value targets from very long range, after a visible ${txN(UDEF.marksman.charge)} s charge-up: its hit marks the target for ${txN(MARK.dur)} s; every Axiarch unit deals ${txP(MARK.mul)} more damage to it, and those in reach switch to it`, 'Fast attackers, aircraft (it can\'t hit them); pull a marked unit back out of reach']; return ['Infantry from very long range, after a visible charge-up on its target', 'Fast attackers, aircraft (it can\'t hit them); weak against buildings']; }, // v2.86: the mark (batch 4a)
  get riftmortar() { const u = UDEF.riftmortar; return [`Single high-value targets and buildings from ${txN(u.range)} range: a precise, heavy strike with a tight blast (minimum range ${txN(u.minRange)})`, 'Swarms (little splash), anything that gets close, aircraft']; }, // v2.37
  get severance() { return [`Splitting an army: every ${txN(SEVER.cd)} s a slow rift orb (range ${txN(SEVER.range)}) hits every enemy unit within ${txN(SEVER.r)} for ${txN(SEVER.dmg)} and exiles them for ${txN(SEVER.dur)} s (frozen and untouchable; then ${txN(SEVER.imm)} s immune); a weak bolt in between`, 'Units spread out, dodging the slow orb, anything that punishes its long cooldown; it can\'t hurt buildings much or hit aircraft']; }, // v2.82
  get worldbreaker() { const u = UDEF.worldbreaker; if (REWORK.b2b) return [`Lines of units and buildings: every ${txN(WB.cd)} s a crack runs through its target out to ${txN(WB.range)}, hitting everything along it for ${txN(WB.dmg)} (buildings ${txX(WB.bmul)}); every ${txN(WB.ridgeCd)} s it ends in a ridge ${txN(WB.len)} long for ${txN(WB.life)} s that enemy ground units must walk around`, "Spreading out instead of lining up, reaching it from the side, aircraft (it can't hit them); it is slow"]; return [`Armies dug in: every hit leaves a distortion zone where enemy units deal ${txP(DIST.amt)} less damage`, 'Mobile armies that step out, aircraft, Heavies']; }, // v2.37
  get gravemantle() { const u = UDEF.gravemantle; return [`Holding ground: enemy ground units near it are slowed ${txP(u.aura.slow)}; a weak shot at ground units and buildings`, "Ranged focus, aircraft (it can't hit them)"]; },
  get eventide() { const u = UDEF.eventide; return [`Packed ground units: a gravity pulse pulls them in (every ${txN(u.pulse.cd)} s); a weak shot at ground units and buildings`, "Ranged focus, aircraft (it can't hit them)"]; },
  get prismwing() { const u = UDEF.prismwing; return [`Ground units and buildings in numbers: linked Prismwings share ${txP(u.link.share)} of the shield damage each one takes`, "Anything that hits air, splash on the pack; it can't hit aircraft"]; },
  get shardstorm() { const u = UDEF.shardstorm; return [`Swarms of aircraft and infantry: its beam chains to up to ${u.chain.n} more enemies, weaker each jump`, 'Heavy single targets; weak against buildings']; },
  get voidcarrier() { const u = UDEF.voidcarrier; if (REWORK.b4b) return [`Support: it carries a power field (radius ${txN(u.node?.r || 120)}) where Axiarch shields recharge fast and units warp in; a light defensive bolt (${txN(VC.dmg)} every ${txN(VC.cd)} s, range ${txN(VC.range)}, air and ground)`, 'Interceptors, Heavies, Hydras, defences, anything that can reach it: kill it and the field collapses']; return [`Taking the power field forward: it carries a field (radius ${txN(u.node?.r)}) where Axiarch shields recharge fast and units warp in; slow orbs from ${txN(u.range)} range`, "Interceptors, Lancers, Hydras, defences: kill it and the field collapses; it can't hit aircraft"]; }, // v2.37
  get sovereign() { const u = UDEF.sovereign; if (REWORK.b4b) return [`High-value targets from long range: it locks on (a visible line) and charges ${txN(SOV.charge)} s, then a judgement beam for ${txN(SOV.dmg)} (more against buildings) at a ground unit or building up to ${txN(SOV.range)} away`, 'Break its shields during the charge and the shot fails; anti-air, aircraft (it can\'t hit them), spread-out armies']; return [`One building at a time: a visible ${txN(u.charge)} s charge, then a judgement beam for heavy single-target damage`, 'Anti-air during the charge; units and spread-out bases']; }, // v2.37
  get needlewing() { const u = UDEF.needlewing; if (REWORK.b5b) return [`Aircraft and exposed ground units, in a pack: +${txP(u.swarm.per)} damage for each other Needlewing on the target (up to +${txP(u.swarm.max)}); it stings aircraft too`, 'Dedicated anti-air, splash, Shardstorm chains']; return [`Exposed ground units in a pack: +${txP(u.swarm.per)} damage for each other Needlewing on the target (up to +${txP(u.swarm.max)})`, "Anything that hits air, splash; it can't hit aircraft"]; }, // v2.88: hits aircraft (batch 5b)
  get cloudwing() { const u = UDEF.cloudwing; return [`Overwhelming ground targets; while fighting it releases ${u.spawn.n} offspring every ${txN(u.spawn.cd)} s (${txN(u.spawn.life)} s life, at most ${SPAWN.max})`, "Anything that hits air; it can't hit aircraft"]; },
  get broodtyrant() { const u = UDEF.broodtyrant; if (REWORK.b4b) return [`Bases: its glob (range ${txN(TYR.range)}, every ${txN(TYR.cd)} s) does ${txN(TYR.dmg)} to ground units (splash ${txN(TYR.splash)}) or ${txN(TYR.bdmg)} to a building and sticks a pustule on it (up to ${PUS.max}, ${txN(PUS.dps)} damage/s each); a building that falls with pustules bursts into ${PUS.mites} Mites per pustule`, "Paid Repair clears the pustules; Interceptors, Heavies, Hydras, Turrets; it can't hit aircraft"]; return [`Buildings first, then ground units, with heavy globs from ${txN(u.range)} range`, "Interceptors, Heavies, Hydras, Turrets; it can't hit aircraft"]; },
  get worldrender() { const u = UDEF.worldrender; if (REWORK.b4b) return [`Buildings: it lands on one (${txN(LAND.t)} s) and bites it for ${txN(LAND.dmg)} every ${txN(LAND.every)} s, healing ${txP(LAND.frac)} of the damage (at most ${txN(LAND.cap)} HP/s); it takes off when the building falls or it drops below ${txP(LAND.off)} health`, "Landed it is a heavy ground target: Tanks, infantry and every ground gun can hit it (anti-air-only units can't); burst it before it lands"]; return [`Buildings above all, from right above them: it heals for ${txP(u.devour?.frac)} of the damage it does to buildings (at most ${txN(u.devour?.cap)} HP/s)`, "Burst anti-air before it starts feeding; it can't hit aircraft"]; }, // v2.37
};
// v2.98 (batch 6h, REWORK.b6h, the new-game default): the reworked and new Bloomhost ground units' tips (numbers read live)
{
  const T0 = {}; for (const k of ['mite', 'bulwark', 'leaper', 'ravager', 'gorebore', 'dreadthorn', 'ruinmaw', 'spitter']) T0[k] = Object.getOwnPropertyDescriptor(UNIT_TIPS, k).get;
  const P6 = B6H.pounce, pounce = `Pounce: it lunges at an enemy within ${txN(P6.r)} at ${txX(P6.mul)} speed for ${txN(P6.dur)} s, every ${txN(P6.cd)} s (never on a move order or a retreat)`;
  const def = (k, f) => Object.defineProperty(UNIT_TIPS, k, { get: f, enumerable: true, configurable: true });
  def('mite', () => REWORK.b6h ? [`Wearing targets down for free: from the Brood Mound (every ${txN(MOUND.every)} s) and the Queen; its bite corrodes like Spitter acid (+${txP(rw6hUnit({ rw: REWORK }, 'mite').corrode.amt)} damage taken for ${txN(rw6hUnit({ rw: REWORK }, 'mite').corrode.dur)} s); it lives ${txN(B6H.mite.life)} s, at most ${txN(B6H.mite.cap)} per side`, "Splash, anything at all: very little HP; it can't hit aircraft or capture nodes"] : T0.mite());
  def('bulwark', () => REWORK.b6h ? [`Shielding the swarm from area damage: Bloomhost units within ${txN(B6H.ward.r)} of a Chitin Warden take ${txP(B6H.ward.cut)} less from splash, shells, bombs, flames, beams and blasts (a second Warden doesn't add). It braces, regenerates on its creep, and ${pounce.toLowerCase()}`, ...T0.bulwark().slice(1)] : T0.bulwark());
  def('leaper', () => REWORK.b6h ? [`The backline: it leaps up to ${txN(B6H.leaper.range)} over everything in between (every ${txN(B6H.leaper.cd)} s), Artillery and deployed siege first, then ranged units, then big ones; landing stuns enemy ground units within ${txN(B6H.leaper.stunR)} for ${txN(B6H.leaper.stun)} s; latched on any ground unit it eats ${txN(latchDps({ rw: REWORK }))} health a second (${txN(B6H.leaper.small)} on small units) and slows it ${txP(LATCH.slow)}`, ...T0.leaper().slice(1)] : T0.leaper());
  for (const k of ['ravager', 'gorebore', 'dreadthorn']) def(k, () => REWORK.b6h ? [`${T0[k]()[0]}. ${pounce}${k === 'dreadthorn' ? ', only while its charge recovers' : k === 'gorebore' ? ', only while surfaced' : ''}`, ...T0[k]().slice(1)] : T0[k]());
  def('spitter', () => REWORK.b6h ? [`${T0.spitter()[0]}. Trained from the start at the Larva Pit: anti-air from minute one`, ...T0.spitter().slice(1)] : T0.spitter());
  def('ruinmaw', () => REWORK.b6h ? [`Moving your army unseen: surfacing erupts (${txN(B6H.ruin.eDmg)} to enemy ground units within ${txN(B6H.ruin.eR)}, knocked aside). Tunnel: selected Bloomhost ground units on your creep burrow where they stand and come out of its mouth (${txN(B6H.ruin.speed)} a second underground, at least ${txN(B6H.ruin.min)} s; two a second); Rally sends new units there. Every ${txN(B6H.ruin.swCd)} s it swallows an adjacent enemy (not a huge one) for ${txN(B6H.ruin.swDur)} s at ${txN(B6H.ruin.swDps)} a second. It can dive again ${txN(B6H.ruin.dive)} s after surfacing; diving or dying, the units inside come up where they went down`, ...T0.ruinmaw().slice(1)] : T0.ruinmaw());
  def('queen', () => [`Holding a fight: her bile bolt hits air and ground (range ${txN(UDEF.queen.range)}) and corrodes; while an enemy is within ${txN(B6H.queen.near)} she births a Mite every ${txN(B6H.queen.every)} s (up to ${txN(B6H.queen.own)} of hers), which fight around her and stay within ${txN(B6H.queen.leash)}`, 'Divers and anything that reaches her: she is slow and fragile; splash kills her Mites']);
  // v2.99 (batch 6i, REWORK.b6i): the Bloomspire's five (numbers read live)
  const I = B6I;
  def('razor6', () => [`Aircraft and raids: one order is a flock of ${I.razor.n} (${I.razor.cost.c} credits, ${I.razor.cost.e} energy); each bird dives on ground units and aircraft (${txX(DMG.talon6.air)} damage to aircraft) and flies ${txP(I.razor.per)} faster for every other Razorwing near it, up to +${txP(I.razor.max)}`, 'Splash anti-air, Turrets and Maws; one bird alone dies fast']);
  def('gnatcloud', () => [`Clumps and aircraft: it settles over its target and every enemy inside its ${txN(I.gnat.r)} radius (units, aircraft and buildings) takes ${txN(gnat6j(game || { rw: REWORK }, 'dps'))} a second; clouds stack; single-target shots do ${txP(gnat6j(game || { rw: REWORK }, 'cut'))} less to it` /* v3.00: batch 6j's value (gnat6j) */, 'Area damage: splash, flames, blasts, chain beams']);
  def('blightwing', () => [`Behind the army: every ${txN(UDEF.blightwing.cd)} s a spore cone (range ${txN(I.blight.range)}, ${txN(I.blight.deg)}°) does ${txN(I.blight.dmg)} to enemy ground units, aircraft and buildings and blights the units for ${txN(I.blight.dur)} s; a blighted enemy that dies bursts into ${txN(I.blight.mites)} Mites for you (within the cap of ${txN(B6H.mite.cap)})`, 'Fast anti-air that reaches it; it is slow to fire']);
  def('talonmaw', () => [`Small units and vehicles: Snatch (every ${txN(I.talon.sCd)} s) lifts a small ground unit out of the fight and eats it (${txN(I.talon.sDps)} a second; a kill heals it up to ${txP(I.talon.cap)} of its health; ${txP(I.talon.drop)} of its health in damage makes it drop the prey, stunned); Rend (every ${txN(I.talon.rCd)} s) dives on a bigger unit for ${txN(I.talon.rDmg)} and it takes ${txP(I.talon.amp)} more from Bloomhost for ${txN(I.talon.rDur)} s`, 'Focused anti-air; it must close to claw']);
  def('skywyrm', () => [`Sieges and aircraft: its lobbed acid spew (range ${txN(UDEF.skywyrm.range)}, every ${txN(UDEF.skywyrm.cd)} s) does ${txN(UDEF.skywyrm.dmg)} in a ${txN(UDEF.skywyrm.splash)} radius, ${txX(I.wyrm.bmul)} to buildings and Turrets; every ${txN(I.wyrm.tCd)} s a tendril drags an aircraft within ${txN(I.wyrm.tR)} to its jaws for ${txN(I.wyrm.bite)}; its jaws bite anything beside it for ${txN(I.wyrm.jDmg)} a second`, 'Interceptors and massed anti-air; it is slow: escort it']);
  def('broodback', () => [`Leading a push: a weak bite and Pounce; when it dies it bursts into ${txN(B6H.brood.n)} Skitterlings that carry on its order and leaves a Bile Bloom for ${txN(B6H.brood.life)} s (enemies inside take ${txN(B6H.brood.dps)} a second; Bloomhost units inside attack ${txP(B6H.brood.atk - 1)} faster and move ${txP(B6H.brood.move - 1)} faster)`, 'Kill it where its brood is no use: at range, and away from your units']);
}
const pFac = () => game ? game.sides[myS()].faction : DEFAULT_FACTION; // the player's faction (cards, panel and info)
const stat = (label, val) => `<div><small>${label}</small><b>${val}</b></div>`;
function showInfo(kind, type) {
  let name, sub, body;
  if (kind === 'u') {
    const d = rwShow(game && !game.over ? game : null, type), arm = { light: 'Light', heavy: 'Heavy', vehicle: 'Vehicle', air: 'Air' }[d.armor];
    const hits = d.hitsGround === false ? 'Air only' : d.hitsAir ? 'Ground, air' : 'Ground only';
    name = d.name; sub = d.spawned ? `Spawned by the ${BD(d.fac, d.from).name} · free, temporary` : `${BD(d.fac, d.from).name} T${d.tier}`; // v2.33: the Mite
    body = `<div class="istats">${stat('HP', d.hp)}${d.shp ? stat('Shields', d.shp) : ''}${d.weapon ? stat('Damage/s', Math.round(d.dmg / d.cd)) + stat('Range', d.range + (d.minRange ? ` (min ${d.minRange})` : '')) : d.heal ? stat('Heals', `${d.heal * 100}%/s`) + stat('Radius', d.healR) : stat('Sight', SIGHT[type]) + stat('Max', d.max)}${stat('Speed', d.speed)}
      ${stat('Armor', arm)}${stat('Shoots', hits)}${stat('Army size', d.pop)}${d.spawned ? stat('Lifespan', MOUND.life + 's') : stat('Build time', d.time + 's')}</div>
      <div class="irow"><em>Cost</em> ${d.spawned ? 'None: spawned free' : d.brood ? `${d.brood.c} credits for a brood of ${d.brood.n} (${txN(d.brood.c / d.brood.n)} each)` : d.flock6 ? `${B6I.razor.cost.c} credits, ${B6I.razor.cost.e} energy for a flock of ${B6I.razor.n} (${txN(B6I.razor.cost.c / B6I.razor.n)} and ${txN(B6I.razor.cost.e / B6I.razor.n)} each)` : `${d.cost.c} credits${d.cost.e ? `, ${d.cost.e} energy` : ''}`}${d.splash ? ', splash damage' : ''}</div>
      <div class="irow"><em>Strong against</em> ${UNIT_TIPS[type][0]}</div>
      <div class="irow"><em>Weak against</em> ${UNIT_TIPS[type][1]}</div>`;
  } else if (kind === 'a') {
    const A = ABIL[type];
    name = A.name; sub = 'Commander ability';
    body = `<div class="istats">${stat('Credits', A.cost.c)}${stat('Energy', A.cost.e)}${stat('Cooldown', A.cd + 's')}${type === 'beam' ? stat('Strip', `${A.len}×${A.w * 2}`) : stat('Radius', A.r)}</div>
      <div class="irow">${A.tip}</div>
      <div class="irow"><em>Shared cooldown</em> Using any ability locks all three for the used one's cooldown (${(game ? abList(game.sides[myS()]) : ABIL_ORDER).map(k2 => `${ABIL[k2].name} ${ABIL[k2].cd} s`).join(', ')}).</div>
      <div class="irow"><em>Available</em> ${A.first} s after GO${A.req ? `, with ${A.reqTier ? 'your' : 'a'} ${abilReqText(A, pFac())}` : ''}. Tap the button, tap the battlefield, then tap inside the circle to confirm.</div>`;
  } else if (treeOf(pFac(), type)) { // a building with an upgrade tree
    const d = BD(pFac(), type), T = treeOf(pFac(), type);
    name = d.name; sub = (d.req ? `Requires ${BD(pFac(), d.req).name} · ` : '') + 'picks a path at T2';
    body = `<div class="istats">${stat('HP', d.hp)}${stat('Build time', d.time + 's')}${stat('Credits', d.cost.c)}${stat('Energy', d.cost.e)}</div><div class="irow"><em>T1</em> ${d.tiers[1]}</div>` +
      Object.keys(T).map(k => `<div class="irow"><em>Path ${k} · ${T[k].name}</em> T2 (${d.up[2].c}/${d.up[2].e}): ${T[k].steps[2].txt}. T3 (${d.up[3].c}/${d.up[3].e}): ${T[k].steps[3].txt}.</div>`).join('') +
      `<div class="irow">Each ${d.name} picks its own path; a second one can take the other. Selling resets it.</div>`;
  } else if (BD(pFac(), type) && BD(pFac(), type).noPad) { // the node bunker (v2.32)
    const d = BD(pFac(), type), G = d.gun;
    name = d.name; sub = `Free with the ${BD(pFac(), 'sigB').name}`;
    body = `<div class="istats">${stat('HP', d.hp)}${stat('Damage/s', Math.round(G[1].dmg / G[1].cd))}${stat('Range', G[1].range)}${stat('Shoots', 'Ground only')}${stat('Cost', 'None')}${stat('Rebuild', BUNKER.rebuild + 's')}</div>` +
      [1, 2, 3].map(t => `<div class="irow"><em>Depot T${t}</em> ${d.tiers[t]}</div>`).join('') +
      `<div class="irow">One on every field node you hold. Taking a node places it at once; losing the node destroys it. Destroyed while you still hold the node, it returns after ${BUNKER.rebuild} s. Uses no pad and no army size, and gives no Salvage.</div>`;
  } else {
    const d = BD(pFac(), type);
    name = d.name; sub = d.sig ? (sigPadOn() ? 'Signature building · on the signature pad, one of the two at a time' : 'Signature building · one at a time') + (d.req ? ` · requires ${BD(pFac(), d.req).name}` : '') : d.req ? `Requires ${BD(pFac(), d.req).name}` : '';
    body = `<div class="istats">${stat('HP', d.hp)}${d.shp ? stat('Shields', d.shp) : ''}${stat('Build time', d.time + 's')}${stat('Credits', d.cost.c)}${stat('Energy', d.cost.e)}</div>` +
      (prodLocked(pFac(), type) ? `<div class="irow">${d.lockMsg}: it stays at T1 for now.</div>` : '') +
      [1, 2, 3].map(t => `<div class="irow"><em>T${t}${t > 1 ? ` (${d.up[t].c} credits, ${d.up[t].e} energy)` : ''}</em> ${d.tiers[t]}</div>`).join('') +
      (type === 'sigA' && facOf(pFac()) === 'bloomhost' ? `<div class="irow"><em>Mite</em> ${UDEF.mite.hp} HP, ${(UDEF.mite.dmg / UDEF.mite.cd).toFixed(1)} damage/s, speed ${Math.round(UDEF.mite.speed)}, ground and buildings. Free and temporary: ${MOUND.life} s, no army size, never captures nodes, gives no Salvage. At most ${MOUND.max} at a time; the clutch waits while you are at the cap.</div>` : '') +
      (type === 'sigB' && facOf(pFac()) === 'bloomhost' ? `<div class="irow">Strengthens your creep; nothing else about creep changes. Lose the ${d.name} and the creep shrinks back to its normal reach.</div>` : '') +
      (type === 'sigA' && facOf(pFac()) === 'axiarchs' ? `<div class="irow">The bubble is power field like any other: warp in there, and shields recharge faster inside. It never stacks with your other field. Its anchor is your frontmost ground unit (else any unit), checked every second.</div>` : '') +
      (type === 'sigB' && facOf(pFac()) === 'axiarchs' ? `<div class="irow">An echo is left by each of your T2 or T3 units that dies (never temporary or recovered units). Echoes appear first on the Train tab: tap one to warp the unit back for half its cost, no production building needed. Lose the ${d.name} and every echo is lost.</div>` : '') +
      (type === 'sigA' && facOf(pFac()) === 'lastfist' ? `<div class="irow">Upgrades your Salvage: kills near your forces return credits. Lose the ${d.name} and Salvage drops back to ${Math.round(SALVAGE.pct * 100)}% and ${SALVAGE.cap} a minute.</div>` : '') +
      (type === 'sigB' && facOf(pFac()) === 'lastfist' ? `<div class="irow"><em>Node Bunker</em> ${BD(pFac(), 'bunker').hp} HP, ${Math.round(BD(pFac(), 'bunker').gun[1].dmg / BD(pFac(), 'bunker').gun[1].cd)} damage/s, ${BD(pFac(), 'bunker').gun[1].range} range. Free: one per node you hold, back ${BUNKER.rebuild} s after it falls while you hold the node. Lose the ${d.name} and every bunker goes with it.</div>` : '');
  }
  $('infoName').textContent = name; $('infoSub').textContent = sub; $('infoBody').innerHTML = body;
  const ipb = $('infoPb'); if (ipb) { const h = kind === 'b' ? prodBadge(pFac(), type) : ''; ipb.innerHTML = h; ipb.classList.toggle('hide', !h); } // v3.04
  $('info').classList.remove('hide'); document.body.classList.add('info-open');
}
function hideInfo() { $('info').classList.add('hide'); document.body.classList.remove('info-open'); }
$('infoX').addEventListener('click', hideInfo);
let lp = null;

function buildCards() {
  const wrap = $('cards'); wrap.innerHTML = '';
  const list = tab === 'build' ? BUILD_ORDER.filter(t => BD(pFac(), t) && (!BD(pFac(), t).sig || SIG.on)) : UNIT_ORDER.filter(t => !game || unitVisible(game, t)); // v2.32: signature roles only where the faction has them
  trainSig = game ? trainSigOf(game) : '';
  for (const type of list) {
    const d = tab === 'build' ? BD(pFac(), type) : UDEF[type];
    const el = document.createElement('button');
    el.className = 'card'; el.dataset.type = type;
    el.innerHTML = '<canvas class="ic"></canvas><span class="nm"></span><span class="cost"></span><span class="badge"></span><span class="bar"><i></i></span>';
    el.querySelector('.nm').textContent = d.name;
    drawIcon(el.querySelector('.ic'), tab === 'build' ? 'b' : 'u', type, pFac());
    const kind = tab === 'build' ? 'b' : 'u';
    el.addEventListener('pointerdown', () => { if (lp) clearTimeout(lp.timer); lp = { el, fired: false, timer: setTimeout(() => { lp.fired = true; showInfo(kind, type); }, 420) }; });
    for (const n of ['pointerup', 'pointercancel', 'pointerleave']) el.addEventListener(n, () => { if (lp && lp.el === el) clearTimeout(lp.timer); });
    el.addEventListener('contextmenu', e => e.preventDefault());
    el.addEventListener('click', () => { if (lp && lp.el === el && lp.fired) { lp.fired = false; return; } hideInfo(); onCard(type, el); });
    el.addEventListener('animationend', () => el.classList.remove('shake'));
    if (tab === 'train' && UNIT_PATH[type]) el.insertAdjacentHTML('beforeend', `<span class="path">${UNIT_PATH[type].path.short}</span>`);
    if (tab === 'build') el.insertAdjacentHTML('beforeend', prodBadge(pFac(), type)); // v3.04: what it produces
    if (tab === 'build' && d.sig && sigPadOn()) el.insertAdjacentHTML('beforeend', '<span class="path sg">★ SIG PAD</span>'); // v2.43: builds on the signature pad
    if (tab === 'train' && (type === 'rifle' || type === 'skitterling' || type === 'razor6')) el.insertAdjacentHTML('beforeend', '<span class="path pr"></span>');
    if (tab === 'train' && d.max) el.insertAdjacentHTML('beforeend', '<span class="path mx"></span>'); // how many of a limited unit you have (v2.37)
    wrap.appendChild(el);
  }
  if (tab === 'train' && game && relOf(game, myS())) echoCards(wrap); // v2.34: the Echoes section, first
  if (tab === 'train' && game && facOf(game.sides[myS()].faction) === 'axiarchs') { wrap.insertBefore(warpCard(), wrap.firstChild); refreshWarpCard(); } // v2.26
  if (tab === 'train' && game && !list.length) { // nothing to train yet: one line that says what unlocks it
    const el = document.createElement('div');
    el.className = 'trainHint'; el.dataset.type = 'other';
    el.textContent = trainHint(game);
    wrap.appendChild(el);
  }
  refreshUI(true);
}
// Train tab (v2.16): only units you can train now (a finished building, its tier and its chosen path). Units you can't
// afford still show, greyed out. The tab rebuilds when that set changes.
let trainSig = '';
const unitVisible = (g, type) => canTrain(g, myS(), type);
const hiddenUnits = g => UNIT_ORDER.filter(t => !unitVisible(g, t));
const trainHint = g => { const n = BD(g.sides[myS()].faction, 'barracks').name; return g.ents.some(e => e.kind === 'b' && e.side === myS() && e.type === 'barracks' && e.hp > 0) ? `Units unlock when your ${n} is finished` : `Build a ${n} to train units`; };
const trainSigOf = g => { const h = hiddenUnits(g), rel = relOf(g, myS()); return h.join(',') + (h.length === UNIT_ORDER.length && !rel ? '|' + trainHint(g) : '') + (rel ? `|e${rel.tier}:${(rel.ech || []).join(',')}` : ''); }; // v2.34: echoes rebuild the tab
/* ---------- Echoes (Axiarchs, v2.34): the Train tab's first section while you own an Echo Reliquary ----------
   A label with the count, then one card per stored echo (oldest first): tap it to warp the unit back for half its cost. */
function echoCards(wrap) {
  const rel = relOf(game, myS()), list = rel.ech || [], hdr = document.createElement('div'), frag = document.createDocumentFragment();
  hdr.className = 'echoHdr'; hdr.dataset.type = 'other'; hdr.id = 'echoHdr';
  hdr.innerHTML = `Echoes<small>${list.length}/${ECHO.n[rel.tier]}</small>${list.length ? '' : '<small>none yet</small>'}`;
  frag.appendChild(hdr);
  list.forEach((type, i) => {
    const el = document.createElement('button');
    el.className = 'card echoc'; el.dataset.type = 'other'; el.dataset.echo = i; el.dataset.unit = type;
    el.innerHTML = '<canvas class="ic"></canvas><span class="nm"></span><span class="cost"></span><span class="path">ECHO</span>';
    el.querySelector('.nm').textContent = UDEF[type].name;
    drawIcon(el.querySelector('.ic'), 'u', type);
    el.addEventListener('click', () => { if (!game || game.over || paused) return; hideInfo(); const r = tryEcho(game, myS(), i); toast(r.msg, r.ok ? 'ok' : 'bad'); if (!r.ok) shake(el); refreshUI(true); });
    frag.appendChild(el);
  });
  wrap.insertBefore(frag, wrap.firstChild);
}
function refreshEchoCards() {
  const s = game.sides[myS()], cap = popCap(game, myS()), used = popUsed(game, myS());
  for (const el of $('cards').querySelectorAll('.card.echoc')) {
    const t = el.dataset.unit, k = echoCost(t, game), poor = s.res.c < k.c || s.res.e < k.e || used + UDEF[t].pop > cap;
    setHTML(el.querySelector('.cost'), costHTML(k, s.res, UDEF[t].pop)); el.classList.toggle('poor', !!poor);
  }
}

/* ---------- Set warp point (Axiarchs, v2.26) ----------
   The first card on the Train tab: tap it to arm, then tap a spot inside your power field. Tap the card again (or the
   banner's ×) to cancel. Units warp in at the warp point; a point left outside the field snaps back to the default. */
let wpt = false;
const WARP_ICON = '<svg viewBox="0 0 24 24" class="ic"><path d="M12 3l9 9-9 9-9-9z" fill="none" stroke="#9fe8ff" stroke-width="1.8"/><path d="M12 8l4 4-4 4-4-4z" fill="#9fe8ff"/></svg>';
function warpCard() {
  const el = document.createElement('button');
  el.className = 'card warpc'; el.dataset.type = 'other'; el.id = 'cWarp';
  el.innerHTML = `${WARP_ICON}<span class="nm">Warp point</span><span class="cost"></span>`;
  el.addEventListener('click', () => {
    if (!game || game.over || paused || !running) return;
    if (wpt) { endAim(); return; }
    endAim(); closePanel(); hideInfo();
    wpt = true;
    $('aim').style.setProperty('--ac', '#9fe8ff');
    $('aimName').textContent = 'Set warp point'; $('aimTxt').textContent = ': tap a spot inside your power field';
    $('aim').classList.remove('hide'); refreshWarpCard();
  });
  return el;
}
function refreshWarpCard() { const el = $('cWarp'); if (el && game) el.querySelector('.cost').textContent = wpt ? 'Cancel' : game.sides[myS()].warp ? 'Moved · tap to set' : rwB6f(game) ? 'Base · tap to set' : 'Front · tap to set'; }
function wptTap(x, y) {
  const w = toWorld(x, y), r = setWarp(game, myS(), w.x, w.y / DY);
  toast(r.msg, r.ok ? 'ok' : 'bad');
  if (r.ok) endAim(); else $('aimTxt').textContent = `: ${r.msg.toLowerCase()}`;
}
function shake(el) { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }
function onCard(type, el) {
  if (!game || game.over || paused) return;
  if (game.spectate) { toast('Spectating: the AIs play both sides', 'warn'); return; }
  const r = tab === 'build' ? tryBuild(game, myS(), type, selPad) : tryTrain(game, myS(), type);
  if (r.ok) { toast(r.msg, 'ok'); if (tab === 'build' && selPad >= 0) closePanel(); }
  else { toast(r.msg, 'bad'); shake(el); }
  refreshUI(true);
}

const fmtPop = p => p % 1 ? (p < 1 ? '½' : `${Math.floor(p)}½`) : String(p); // supply in halves (S1, v2.37)
function costHTML(cost, res, pop) {
  let h = `<span class="${res.c < cost.c ? 'no' : ''}"><i class="dot c"></i>${cost.c}</span>`;
  if (cost.e) h += `<span class="${res.e < cost.e ? 'no' : ''}"><i class="dot e"></i>${cost.e}</span>`;
  if (pop) h += `<span><i class="dot p"></i>${fmtPop(pop)}</span>`;
  return h;
}
function setHTML(el, h) { if (el.innerHTML !== h) el.innerHTML = h; }

const HQ_STATE = { shielded: 'Shielded', exposed: 'Exposed', destroyed: 'Destroyed' };
