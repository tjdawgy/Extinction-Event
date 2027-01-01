/* ---------- Menus ---------- */
function overlay(html) { gestOff(); $('box').className = 'box'; $('box').innerHTML = html; $('ov').classList.remove('hide'); $('box').scrollTop = 0; } // each screen starts at its top (set once shown: a hidden box ignores it)
function hideOverlay() { $('ov').classList.add('hide'); if (!GA.battle) gaDrop(); } // v3.26: the field is in view: no Solo Op frame behind it
function diffSeg() {
  return `<div class="seg" id="diffSeg">${Object.keys(DIFF).map(k => `<button data-d="${k}" class="${k === diffKey ? 'on' : ''}">${DIFF[k].label}</button>`).join('')}</div>`;
}
function facSeg(id, who) {
  return `<div class="seg" id="${id}">${FAC_PICKS.map(k => `<button data-f="${k}" class="${facPick[who] === k ? 'on' : ''}">${k === 'random' ? 'Random' : factionShort(k)}</button>`).join('')}</div>`;
}
function wireFactions() {
  for (const [id, who] of [['meSeg', 'me'], ['foeSeg', 'foe']]) for (const b of $(id).children) b.addEventListener('click', () => {
    facPick[who] = b.dataset.f;
    try { localStorage.setItem(FACTION_KEY, JSON.stringify(facPick)); } catch (e) {}
    for (const x of $(id).children) x.classList.toggle('on', x === b);
    if (who === 'me' && $('facDesc')) $('facDesc').textContent = factionDesc(b.dataset.f);
  });
}
// v2.93 (batch 6c, Part C): the start side (Left = side 0, the side the player has always played; Right = side 1) and the team
// colour (batch 9f: Faction, the default, both sides in their factions' colours; or Random, or a palette colour: the opponent then gets a
// random colour that pairs with it), remembered like the factions
const START_KEY = 'extinctionEvent.start', COLOR_KEY = 'extinctionEvent.color', START_PICKS = ['left', 'right', 'random'];
let startPick = 'left', colorPick = 'faction';
try { const k = localStorage.getItem(START_KEY); if (START_PICKS.includes(k)) startPick = k; const c = localStorage.getItem(COLOR_KEY); if (c === 'random' || c === 'faction' || PALETTE[c]) colorPick = c; } catch (e) {}
// On the battlefield screen, beside Play: Start (Left / Right / Random) and a colour button that steps through Faction, Random and the palette
function startSeg() { return `<span class="lbl">Start</span><div class="seg" id="startSeg">${START_PICKS.map(k => `<button data-k="${k}" class="${startPick === k ? 'on' : ''}" aria-label="Start ${k}">${k === 'left' ? 'Left' : k === 'right' ? 'Right' : '?'}</button>`).join('')}</div>`; }
const colorLbl = () => colorPick === 'faction' ? 'Faction' : colorPick === 'random' ? 'Random' : PALETTE[colorPick].name;
function colorBtn() { return `<button class="ghost colbtn" id="colorBtn" data-k="${colorPick}" style="--sw:${PALETTE[colorPick] ? PALETTE[colorPick].main : 'transparent'}" aria-label="Your colour: ${colorLbl()}"><i class="${colorPick === 'random' ? 'rnd' : colorPick === 'faction' ? 'fac' : ''}"></i><span>Colour</span></button>`; }
function wireStartColor() {
  for (const b of $('startSeg').children) b.addEventListener('click', () => { startPick = b.dataset.k; try { localStorage.setItem(START_KEY, startPick); } catch (e) {} for (const x of $('startSeg').children) x.classList.toggle('on', x === b); for (const c of document.querySelectorAll('.mapc')) drawMapThumb(c.querySelector('canvas'), MAPS[c.dataset.m]); });
  wireColor();
}
function wireColor() { const b = $('colorBtn'); b.addEventListener('click', () => { const all = ['faction', 'random', ...PAL_KEYS]; colorPick = all[(all.indexOf(colorPick) + 1) % all.length]; try { localStorage.setItem(COLOR_KEY, colorPick); } catch (e) {} b.outerHTML = colorBtn(); wireColor(); toast(`Your colour: ${colorLbl()}`, 'ok'); }); }
const pickStart = () => startPick === 'right' ? 1 : startPick === 'random' ? (Math.random() < 0.5 ? 0 : 1) : 0; // the UI's own dice, never the match's
// The match's team colours by side ([side 0, side 1]), from the UI's own dice: the player's colour (picked or random), then a random one that pairs with it
// Batch 9f: Faction gives both sides their factions' colours; hide: the opponent's faction was rolled, so its colour stays neutral until it is seen (teamsNow)
function pickColors(me, mine, foe, hide) { if (window.EE_FIXED_TEAMS) return null; /* the test kit: Blue and Red, as before (tests/browser-kit.js) */ const [a, b] = colorPick === 'faction' ? palFaction(mine, foe) : palRoll(colorPick); return [...(me ? [b, a] : [a, b]), ...(hide ? ['?'] : [])]; }
const pickFaction = k => k === 'random' ? FACTION_KEYS[Math.floor(Math.random() * FACTION_KEYS.length)] : facOf(k);
/* ---------- Settings (v3.02) ----------
   From the main menu, the pause menu (matches, the tutorial) and the Test Range's top bar (gear). Audio only for now: the
   three volume sliders (applied while dragging), Music and Sound Effects On/Off, the battle playlist's order, a switch per
   battle song, Now Playing, Skip and Reset; every change is saved at once (AUD, audSet in the Sound section). Opening it
   mid-match leaves the paused match as it was; back returns to the menu it came from. */
const VOX_SW = () => `<span class="lbl vox42">Voices</span><div class="seg" id="t_vox"><button data-v="1" class="${VOX.on() ? 'on' : ''}">On</button><button data-v="0" class="${VOX.on() ? '' : 'on'}">Off</button></div>`; // v3.42: the campaign's voices, at the free end of Master's row: a row of its own would not fit the smallest phones
function showSettings(back) {
  const pct = v => Math.round(v * 100) + '%';
  const slider = (k, name, tog) => `<div class="asl"><div class="ashd"><span class="lbl">${name}</span><b id="n_${k}">${pct(AUD[k])}</b>${tog ? `<div class="seg" id="t_${k}"><button data-v="1" class="${AUD[tog] ? 'on' : ''}">On</button><button data-v="0" class="${AUD[tog] ? '' : 'on'}">Off</button></div>` : k === 'master' ? VOX_SW() : ''}</div><input type="range" class="arng" id="s_${k}" min="0" max="100" step="1" value="${Math.round(AUD[k] * 100)}" aria-label="${name} volume" style="--p:${AUD[k] * 100}%"></div>`;
  const live = !musicMenu();
  overlay(`<div class="sethd"><h1>Settings</h1><div class="ashd fps7r"><span class="lbl">Show frame rate</span><div class="seg" id="t_fps"><button data-v="1" class="${FPS7.on ? 'on' : ''}">On</button><button data-v="0" class="${FPS7.on ? '' : 'on'}">Off</button></div></div><button class="ghost rst" id="bAudReset">Reset audio settings</button><button class="ghost" id="bSetBack">Back</button></div>
    <div class="aset">
      <div class="acol"><p class="kicker">Volume</p>${slider('master', 'Master')}${slider('music', 'Music', 'musicOn')}${slider('sfx', 'Sound effects', 'sfxOn')}
        <div class="ashd sharp7"><span class="lbl">Sharpness</span><div class="seg" id="t_sharp"><button data-v="smooth" class="${SHARP7.v === 'smooth' ? 'on' : ''}">Smooth</button><button data-v="sharpest" class="${SHARP7.v === 'sharpest' ? 'on' : ''}">Sharpest</button></div></div>
</div>
      <div class="acol"><p class="kicker">Battle music</p>
        <div class="ashd"><span class="lbl">Playlist</span><div class="seg" id="t_order"><button data-v="1" class="${AUD.shuffle ? 'on' : ''}">Shuffle</button><button data-v="0" class="${AUD.shuffle ? '' : 'on'}">In order</button></div></div>
        <div class="atrk" id="trkList">${battleTracks().map(t => `<button data-id="${t.id}" class="${AUD.off.includes(t.id) ? '' : 'on'}" aria-pressed="${!AUD.off.includes(t.id)}"><i></i>${cxEsc(t.name)}</button>`).join('')}</div>
        <div class="anow"><span class="lbl">Now playing</span><b id="npName">${cxEsc(musicNow() || (AUD.musicOn ? 'Nothing' : 'Music is off'))}</b><button class="ghost" id="bSkip"${live ? '' : ' disabled'} aria-label="Skip track">Skip ▸▸</button></div>
        ${live ? '' : '<p class="anote">Battle songs (and Skip) play in matches and the Test Range.</p>'}
      </div>
    </div>
    ${scrRow()}`);
  $('box').classList.add('settings'); scrWire();
  for (const [k, tog] of [['master'], ['music', 'musicOn'], ['sfx', 'sfxOn']]) {
    const s = $('s_' + k);
    s.addEventListener('input', () => { const v = +s.value / 100; s.style.setProperty('--p', s.value + '%'); $('n_' + k).textContent = pct(v); audSet({ [k]: v }); });
    if (tog) for (const b of $('t_' + k).children) b.addEventListener('click', () => { audSet({ [tog]: b.dataset.v === '1' }); for (const x of $('t_' + k).children) x.classList.toggle('on', x === b); });
  }
  for (const b of $('t_order').children) b.addEventListener('click', () => { audSet({ shuffle: b.dataset.v === '1' }); for (const x of $('t_order').children) x.classList.toggle('on', x === b); });
  for (const b of $('t_vox').children) b.addEventListener('click', () => { VOX.set(b.dataset.v === '1'); for (const x of $('t_vox').children) x.classList.toggle('on', x === b); }); // v3.42: the campaign's voices, on both pages
  for (const b of $('t_sharp').children) b.addEventListener('click', () => { sharpSet7(b.dataset.v); for (const x of $('t_sharp').children) x.classList.toggle('on', x === b); }); // v3.18 (batch 7h): Sharpness
  for (const b of $('t_fps').children) b.addEventListener('click', () => { fps7Set(b.dataset.v === '1'); for (const x of $('t_fps').children) x.classList.toggle('on', x === b); }); // v3.16 (b7f2): the frame-rate readout
  for (const b of $('trkList').children) b.addEventListener('click', () => {
    const id = b.dataset.id, on = AUD.off.includes(id);
    audSet({ off: on ? AUD.off.filter(x => x !== id) : [...AUD.off, id] });
    b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on));
  });
  $('bSkip').addEventListener('click', () => { if (!musicSkip()) toast(AUD.musicOn ? 'No battle song is switched on' : 'Music is off', 'warn'); });
  $('bAudReset').addEventListener('click', () => { audReset(); showSettings(back); toast('Audio settings reset', 'ok'); });
  $('bSetBack').addEventListener('click', back);
}
function wireSettings(back) { $('bSettings').addEventListener('click', () => showSettings(back)); }
function wireDiff() {
  for (const b of $('diffSeg').children) b.addEventListener('click', () => {
    diffKey = b.dataset.d;
    try { localStorage.setItem('colonyMobile.diff', diffKey); } catch (e) {}
    for (const x of $('diffSeg').children) x.classList.toggle('on', x === b);
  });
}
const SAVE_KEY = 'colonyMobile.save';
function saveGame() {
  if (game && game.m2) { m2Save(); return; } // v3.36: campaign mission 2 has a save of its own
  if (!game || game.over || game.spectate || game.tut || game.range) return; // v2.81: nor the Test Range; a spectated match is never saved over the player's (v2.46: nor a tutorial match)
  try { localStorage.setItem(SAVE_KEY, serialize(game, { camX: cam.x, speed, nk: nodeKnown(game) })); } catch (e) {}
}
function clearSave() { try { localStorage.removeItem(SAVE_KEY); } catch (e) {} }
function peekSave() {
  try { const s = localStorage.getItem(SAVE_KEY); if (!s) return null; const o = JSON.parse(s); const m = (o && o.map) || { id: 'classic', v: 1 }; return o && SAVE_OK.includes(o.v) && MAPS[m.id] && MAPS[m.id].v === m.v ? { t: o.t, diffKey: o.diffKey, map: m.id } : null; } catch (e) { return null; } // v2.65: and its map
}
// v3.13 (batch 7e): the main menu is the game's modes, in order: Campaign (v3.30: its screen is in ground-assault/, opened like Solo
// Op: gaOpen('campaign')), Multiplayer (coming soon: a tap only says so), Military
// Command (the RTS: showMC), Solo Op (its own page, ground-assault/index.html, by a relative link) and Settings. Everything the
// v3.12 main menu held for the RTS (resume, the match setup, Codex, Test Range) is on the Military Command screen.
function menuReset() {
  gestOff(); m2Off(); // v3.36
  tutOff(); // v2.46
  trOff(); // v2.81
  document.body.classList.remove('spectate'); // v2.38
  clearTimeout(endTimer); endTimer = null; endAim(); $('abil').classList.add('hide'); $('ext').classList.add('hide'); document.body.classList.remove('ext-on');
  running = false; paused = false; game = null; closePanel(); hideInfo(); hideCountdown(); applyZoom(1);
}
const SOON = 'Coming soon';
function showStart() {
  menuReset();
  overlay(`<span class="ver">v${VERSION}</span><h1>Extinction <span>Event</span></h1>
    <div class="mmenu">
      <button class="ghost" id="bCampaign">Campaign</button>
      <button class="ghost soon" id="bMulti" aria-disabled="true">Multiplayer<span class="tag">${SOON}</span></button>
      <button class="big" id="bMC">Military Command</button>
      <button class="ghost" id="bGA">Solo Op</button>
      <button class="ghost" id="bSettings">Settings</button>
    </div>`);
  $('box').classList.add('mm');
  wireSettings(showStart); // v3.02: Settings replaces the Sound switch
  $('bCampaign').addEventListener('click', () => gaOpen('campaign')); // v3.30
  $('bMulti').addEventListener('click', () => toast(`Multiplayer: ${SOON.toLowerCase()}`, 'ok'));
  $('bMC').addEventListener('click', showMC);
  $('bGA').addEventListener('click', () => gaOpen()); // v3.15: Solo Op in a frame on top of this page, so the title music carries on
  $('box').querySelector('.ver').addEventListener('click', showDev); // the dev menu (v2.38): tap the version
  if (!TUT.prompted && !tutLoad().seen) tutFirstPrompt(); // v2.46: first launch only
  gaArm(); // v3.26: Solo Op is loaded early
}
const GA_HREF = 'ground-assault/'; // its start page, ground-assault/index.html (served as the folder's index)
/* v3.15: Solo Op (code name Ground Assault, renamed for players in v3.26) inside the RTS page: a full-screen, same-origin frame of
   GA_HREF on top of everything, invisible until it is opened and has posted {ga:'ready'} (or GA_FRAME.wait ms after the tap).
   v3.26: it is loaded early. Once the main menu has been in view for GA_FRAME.idle ms (gaArm, gaPreload) the frame is made hidden
   (.pre) with ?preload: it gets ready and sleeps. The button (gaOpen) shows it and posts {ga:'show'}, which wakes it; with no
   frame yet the button makes one, as in v3.15. Anything that starts on the field (a match, a resumed one, the tutorial, the Test
   Range, spectating: hideOverlay) removes it (gaDrop); the main menu loads it again.
   Messages from the frame: {ga:'match-start'} fades the title music out (GA.match: musicTick treats it like an RTS match,
   MUSIC.fade s), {ga:'match-end'} fades it back in where it was, {ga:'exit'} removes the frame and shows the main menu (the music
   still playing). The page sends {ga:'insets', t, r, b, l} (its safe-area insets in px) on load, on opening and on every resize or
   rotation. While the frame is open (GA.open) the RTS draws nothing and runs no loop (frame()); the music runs as always, under
   every music setting. Offline: sw.js serves the frame's page from its own cached copy (the "ga" lines).
   v3.30: the Campaign screen is a page of the same frame: gaOpen('campaign') uses the frame loaded early, or makes one with
   ?campaign. It posts {ga:'show', screen:'campaign'} and shows the frame only once that has answered {ga:'campaign'} (its Campaign
   screen is up), so Solo Op's menu is never seen on the way. Leaving either screen removes the frame, so the next one starts fresh.
   v3.36: a tap on Campaign or Solo Op shows a dark "Loading" page at once (gaLoad), until the frame can be shown. A frame that is still
   loading is never thrown away or started again: after GA_FRAME.wait the Loading page only gets a Back button (gaLate). {ga:'battle',
   mode}: the Campaign screen starts mission 2's battle, which is made ready behind the frame (m2Enter, src/ui/mission2.js; GA.battle). */
const GA_FRAME = { wait: 4000, idle: 1000 };
const GA = { el: null, open: false, ready: false, match: false, t: 0, pt: 0, screen: '', battle: false }; // open: the player tapped the button; ready: the frame said so; screen: 'campaign' or '' (Solo Op)
function gaInsets() {
  const p = document.createElement('div');
  p.style.cssText = 'position:fixed;left:0;top:0;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)';
  document.body.appendChild(p); const c = getComputedStyle(p), o = { ga: 'insets', t: parseFloat(c.paddingTop) || 0, r: parseFloat(c.paddingRight) || 0, b: parseFloat(c.paddingBottom) || 0, l: parseFloat(c.paddingLeft) || 0 }; p.remove();
  return o;
}
function gaPost(m) { if (GA.el && GA.el.contentWindow) try { GA.el.contentWindow.postMessage(m, location.origin === 'null' ? '*' : location.origin); } catch (_) {} }
function gaSendInsets() { if (GA.el) gaPost(gaInsets()); }
function gaShow() { // shown and woken ({ga:'show'} means nothing to a frame loaded without ?preload, or already awake)
  if (!GA.el || !GA.open) return;
  if (GA.screen) { gaPost({ ga: 'show', screen: GA.screen }); return; } // shown when it answers (gaOn)
  gaOn(); gaPost({ ga: 'show' });
}
function gaOn() {
  clearTimeout(GA.t); GA.el.classList.add('on'); gaLoadOff();
  try { GA.el.contentWindow.focus(); } catch (_) {}
}
const gaOut = href => { try { const u = new URL(href, GA.el.contentWindow.location.href); return u.origin === location.origin && !u.pathname.includes('/ground-assault/'); } catch (_) { return false; } };
// a link out of ground-assault/ (its "Back to Extinction Event", href ../) closes the frame instead of loading the RTS inside it
function gaLinks(f) {
  try { f.contentWindow.document.addEventListener('click', e => { const a = e.target && e.target.closest && e.target.closest('a[href]'); if (a && gaOut(a.getAttribute('href'))) { e.preventDefault(); e.stopPropagation(); gaClose(); } }, true); } catch (_) {}
}
// the frame navigated out of ground-assault/ some other way: the same as {ga:'exit'}
function gaLeft(f) { try { const p = f.contentWindow.location.pathname; if (p && !p.includes('/ground-assault/') && f.contentWindow.location.href !== 'about:blank') { if (GA.open) gaClose(); else gaDrop(); return true; } } catch (_) {} return false; }
function gaMake(q) { // q: '' or what follows the address (?preload, ?campaign)
  const pre = q === '?preload';
  const f = document.createElement('iframe');
  f.id = 'gaFrame'; f.src = GA_HREF + q; f.title = 'Solo Op'; f.setAttribute('allow', 'fullscreen; autoplay');
  if (pre) f.className = 'pre';
  f.addEventListener('load', () => {
    if (GA.el !== f || gaLeft(f)) return;
    if (GA.open && !GA.ready) try { void f.contentWindow.location.pathname; } catch (_) { gaLate('Could not be loaded. Check your connection.'); return; } // v3.36
    if (!GA.open) try { void f.contentWindow.location.pathname; } catch (_) { gaDrop(); return; } // an early load that failed (the browser's error page): the button tries afresh
    gaSendInsets(); gaLinks(f); if (GA.open) try { f.contentWindow.focus(); } catch (_) {}
  });
  Object.assign(GA, { el: f, ready: false, match: false }); document.body.appendChild(f);
}
function gaArm() { clearTimeout(GA.pt); GA.pt = setTimeout(gaPreload, GA_FRAME.idle); }
function gaPreload() { // only with the main menu in view: not under the title screen, on another screen or in a match
  const t = $('title');
  if (GA.el || game || TR.on || !$('bGA') || $('ov').classList.contains('hide') || (t && !t.classList.contains('out'))) return;
  gaMake('?preload');
}
function gaOpen(screen = '') {
  if (GA.open) return;
  gestOff(); clearTimeout(GA.pt); GA.open = true; GA.screen = screen;
  gaLoadOn();
  if (!GA.el) gaMake(screen ? '?' + screen : '');
  GA.el.classList.remove('pre'); gaSendInsets(); GA.t = setTimeout(gaLate, GA_FRAME.wait);
  if (GA.ready) gaShow();
}
function gaLoadOn() { // v3.36: the dark page under the frame, from the tap until the frame is shown
  if (!$('gaLoad')) document.body.insertAdjacentHTML('beforeend', '<div id="gaLoad" role="status"><b>Loading</b><button class="ghost hide">Back</button></div>');
  $('gaLoad').querySelector('button').addEventListener('click', gaClose);
}
function gaLoadOff() { const e = $('gaLoad'); if (e) e.remove(); }
function gaLate(msg) { // still not ready: it goes on loading; a way back, in case it never comes
  const e = $('gaLoad'); if (!e || !GA.open) return;
  if (msg) e.querySelector('b').textContent = msg; e.querySelector('button').classList.remove('hide');
}
function gaDrop() { // the frame goes, whatever its state
  if (GA.open) gestOff(); clearTimeout(GA.t); clearTimeout(GA.pt); gaLoadOff(); if (GA.el) GA.el.remove();
  Object.assign(GA, { el: null, open: false, ready: false, match: false, screen: '', battle: false });
}
function gaClose() {
  if (!GA.el) return;
  gaDrop();
  showStart(); last = performance.now(); musicTick();
}
window.addEventListener('message', e => {
  if (!GA.el || e.source !== GA.el.contentWindow || (e.origin !== location.origin && e.origin !== 'null')) return;
  const m = e.data && e.data.ga;
  if (m === 'ready') { GA.ready = true; gaShow(); }
  else if (!GA.open) return; // loaded early: nothing else counts until it is opened
  else if (m === 'campaign') { if (GA.screen) gaOn(); }
  else if (m === 'battle') m2Enter(e.data.mode); // v3.36: mission 2
  else if (m === 'match-start') { GA.match = true; musicTick(); }
  else if (m === 'match-end') { GA.match = false; musicTick(); }
  else if (m === 'exit') gaClose();
});
for (const t of ['resize', 'orientationchange']) window.addEventListener(t, () => { gaSendInsets(); setTimeout(gaSendInsets, 300); });
// v3.13: Military Command, the RTS: Resume (a saved match), Play (the match setup: difficulty, your faction and the opponent's here,
// then the battlefield screen: map, start side, colour, conditions, Shuffle nodes), Test Range, Codex, Back to the main menu
function showMC() {
  menuReset();
  const sv = peekSave();
  overlay(`<span class="ver">v${VERSION}</span><h1>Military <span>Command</span></h1>
    <p>Pick a side, grow an outpost, field an army and destroy the enemy HQ before it destroys yours.</p>
    <div class="how">
      <div><b>Build and upgrade</b>Tap an empty pad then a building card, or just tap a card. Tap a building to upgrade, repair or sell it. Hold any card for details.</div>
      <div><b>Control the field</b>Ground troops standing on a field node capture it for extra income. Your HQ is ${hqShieldTxt(REWORK).replace(/^Shielded/, 'shielded')}.</div>
      <div><b>Command your army</b>Select units (tap one, hold one for all of its type, draw a box, or All on the left). Tap the ground to <b>move</b> them; they don't stop to fight. <b>Attack</b>, then a spot: they fight their way there and stay. <b>Hold</b> or <b>Retreat</b>. Drag to look around.</div>
    </div>
    <div class="setup"><span class="lbl">Difficulty</span>${diffSeg()}<span class="lbl">You</span>${facSeg('meSeg', 'me')}<span class="lbl">Opponent</span>${facSeg('foeSeg', 'foe')}<p class="fdesc" id="facDesc">${factionDesc(facPick.me)}</p></div>
    <div class="row mrow">${sv ? `<button class="big" id="bResume">Resume match</button><button class="ghost" id="bPlay">New match</button><span class="lbl">${DIFF[sv.diffKey] ? DIFF[sv.diffKey].label : ''}${sv.map !== 'classic' ? ', ' + cxEsc(MAPS[sv.map].display.name) : ''}, ${fmtTime(sv.t)} in</span>` : '<button class="big" id="bPlay">Play</button>'}<button class="ghost" id="bRange">Test Range</button><button class="ghost" id="bCodex">Codex</button><button class="ghost" id="bBack">Back</button></div>`);
  wireDiff(); wireFactions();
  $('bRange').addEventListener('click', trOpen); // v2.81: the Test Range
  $('bCodex').addEventListener('click', () => openCodex(CX.tab));
  $('bPlay').addEventListener('click', showMapSelect);
  $('bBack').addEventListener('click', showStart);
  if (sv) $('bResume').addEventListener('click', resumeGame);
  $('box').querySelector('.ver').addEventListener('click', showDev);
}
/* ---------- Map select (v2.65, docs/TWO_LANE.md) ----------
   Before each new match: one card per map, from its display fields, with a thumbnail the game draws from the map data
   (lanes, blockers, bases, nodes), so it can't disagree with the map. Classic is the default; the choice is remembered. */
const MAP_KEY = 'extinctionEvent.map', MAP_ORDER = ['classic', 'twolane', 'threelane', 'riftcanyon', 'isles', 'citadel', 'dustbasin', 'frontier'];
const mapOn = k => !!MAPS[k];
let mapPick = 'classic';
try { const k = localStorage.getItem(MAP_KEY); if (k && mapOn(k) && MAP_ORDER.includes(k)) mapPick = k; } catch (e) {}
function drawMapThumb(cv, m) {
  const r = cv.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1), w = Math.max(1, r.width), h = Math.max(1, r.height);
  cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
  const c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0);
  const H = Math.max(m.size.h / 2, 220), pad = 8, k = Math.min((w - 2 * pad) / m.size.w, (h - 2 * pad) / (2 * H)), ox = (w - m.size.w * k) / 2, X = x => ox + x * k, Y = y => h / 2 + y * k;
  const bg = c.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, m.display.thumb && m.display.thumb.tint || '#24324a'); bg.addColorStop(1, '#0b1220');
  c.fillStyle = bg; rr(c, 0, 0, w, h, 8); c.fill();
  const mars = m.id === 'classic'; if (mars) marsThumb(c, w, h); // v3.35
  c.lineCap = 'round'; c.lineJoin = 'round';
  if (m.isles) { // v3.11 (b7d): Shattered Isles: sea, islands, bridges (the lanes below), cliff islands
    c.fillStyle = 'rgba(30,80,120,0.55)'; c.fillRect(X(0), Y(-m.size.h / 2), m.size.w * k, m.size.h * k);
    c.fillStyle = '#5d7046'; for (const H of m.isles.home) { c.beginPath(); c.ellipse(X(H.c[0]), Y(H.c[1]), H.rx * k, H.ry * k, 0, 0, 7); c.fill(); }
    c.fillStyle = '#8c7f5a'; for (const S of m.isles.small) { c.beginPath(); c.ellipse(X(S.c[0]), Y(S.c[1]), S.R * k, S.R * k, 0, 0, 7); c.fill(); }
  }
  if (m.open) { c.fillStyle = 'rgba(190,160,110,0.28)'; c.fillRect(X(0), Y(-m.size.h / 2), m.size.w * k, m.size.h * k); } // v3.14 (b7f): an open map: the whole field is ground
  if (!m.open && !mars) for (const ln of m.lanes) { c.strokeStyle = m.isles ? '#7a5a3a' : 'rgba(190,175,140,0.35)'; c.lineWidth = ln.width * k; c.beginPath(); ln.path.forEach(([x, y], i) => i ? c.lineTo(X(x), Y(y)) : c.moveTo(X(x), Y(y))); c.stroke(); }
  for (const b of m.blockers || []) { c.fillStyle = '#3a4054'; c.strokeStyle = 'rgba(200,210,240,0.35)'; c.lineWidth = 1; c.beginPath(); b.poly.forEach(([x, y], i) => i ? c.lineTo(X(x), Y(y)) : c.moveTo(X(x), Y(y))); c.closePath(); c.fill(); c.stroke(); }
  if (m.isles) for (const C of m.isles.cliff) { c.fillStyle = '#4a4038'; c.strokeStyle = '#d6c7aa'; c.lineWidth = 1.5; c.beginPath(); c.ellipse(X(C.c[0]), Y(C.c[1]), C.R * k, C.R * k, 0, 0, 7); c.fill(); c.stroke(); } // v3.11: cliff islands (aircraft only)
  if (m.citadel) { const F = m.citadel; c.fillStyle = '#2c2a33'; c.fillRect(X(F.c[0] - F.hx), Y(F.c[1] - F.hy), 2 * F.hx * k, 2 * F.hy * k); c.fillStyle = '#d6cfe2'; for (const q of walls7e(m)) { const [a, b, d, e] = q.r; c.fillRect(X(a), Y(b), Math.max(1.5, (d - a) * k), Math.max(1.5, (e - b) * k)); } } // v3.13: The Citadel's fortress
  if (m.flood) { c.fillStyle = 'rgba(70,130,180,0.4)'; for (const L of m.flood) if (L.lvl === 1) { c.beginPath(); L.poly.forEach(([x, y], i) => i ? c.lineTo(X(x), Y(y)) : c.moveTo(X(x), Y(y))); c.closePath(); c.fill(); } } // v3.17 (b7g): Frontier's basin (floods late)
  if (m.sites) for (const S of m.sites) { c.strokeStyle = S.kind === 'safe' ? '#c8d7aa' : '#f0c878'; c.lineWidth = 1.5; c.beginPath(); c.arc(X(S.at[0]), Y(S.at[1]), Math.max(3, 110 * k), 0, 7); c.stroke(); } // v3.17: expansion sites
  if (m.canyon) { c.strokeStyle = '#e7c9a0'; c.lineWidth = 2; for (const Q of m.canyon.pass) { c.beginPath(); c.moveTo(X(Q.x), Y(Q.y0) - 1); c.lineTo(X(Q.x), Y(Q.y1) + 1); c.stroke(); } } // v3.10: Rift Canyon's burrow passages
  m.bases.forEach((b, s) => { const you = startPick === 'right' ? 1 : startPick === 'left' ? 0 : -1; c.fillStyle = you < 0 ? '#9aa6bd' : s === you ? '#39c8ff' : '#ff4d4d'; /* v2.93: your start base in blue */ if (mars) { const f = c.fillStyle; c.fillStyle = '#2a0e08'; c.fillRect(X(b.hq[0]) - 5.5, Y(b.hq[1]) - 5.5, 11, 11); for (const p of b.pads) c.fillRect(X(p[0]) - 2.5, Y(p[1]) - 2.5, 5, 5); c.fillStyle = f; } for (const p of b.pads) c.fillRect(X(p[0]) - 1.5, Y(p[1]) - 1.5, 3, 3); c.fillRect(X(b.hq[0]) - 4, Y(b.hq[1]) - 4, 8, 8); });
  for (const n of m.nodes) {
    const x = X(n.at[0]), y = Y(n.at[1]);
    if (n.type === 'watchtower') { c.fillStyle = '#ffd34d'; c.beginPath(); c.moveTo(x, y - 5); c.lineTo(x + 4, y + 3); c.lineTo(x - 4, y + 3); c.closePath(); c.fill(); }
    else if (n.type === 'forwardPad') { c.strokeStyle = '#9fb3d8'; c.lineWidth = 1.2; for (const p of n.pads) c.strokeRect(X(p[0]) - 2.5, Y(p[1]) - 2.5, 5, 5); }
    else { const r = n.yieldMul > 1 ? 5 : 3.5; c.fillStyle = '#ddd2ff'; c.beginPath(); c.moveTo(x, y - r); c.lineTo(x + r * 0.8, y); c.lineTo(x, y + r); c.lineTo(x - r * 0.8, y); c.closePath(); if (mars) { c.strokeStyle = '#2a0e08'; c.lineWidth = 2.5; c.stroke(); } c.fill(); }
  }
  c.lineCap = 'butt';
}
// v2.72 (battlefield conditions, docs/PHASE1_DESIGNS.md Proposal F): a row of toggles under the map cards (the ones the
// picked map allows) plus Random condition (one of them, chosen at the start); none by default; remembered like the map
// (localStorage extinctionEvent.cond: { on: [keys], random: bool }). The line under the row describes the last one tapped.
const COND_KEY = 'extinctionEvent.cond';
const COND_UI = {
  heavyFog: { name: 'Heavy fog', ico: 'fog', line: () => `Sight ×${COND.heavyFog.sight}; explored ground fades after ${COND.heavyFog.fade} s out of view.` },
  richCenter: { name: 'Rich centre', ico: 'rich', line: () => `The centre node pays ×${COND.richCenter.lanes} (×${COND.richCenter.classic} on ${MAPS.classic.display.name}).` },
  scarce: { name: 'Scarce', ico: 'scarce', line: () => `Refineries and nodes pay ×${COND.scarce.pay}; you start with ${COND.scarce.start} credits.` },
  meteors: { name: 'Meteors', ico: 'meteor', line: () => `From ${mmss(COND.meteors.from)}, a meteor every ${COND.meteors.every} s: get out of the red circle.` },
  random: { name: 'Random', line: () => 'One condition this map allows, chosen when the match starts.' },
};
let condPick = { on: [], random: false };
try { const c = JSON.parse(localStorage.getItem(COND_KEY) || 'null'); if (c && Array.isArray(c.on)) condPick = { on: c.on.filter(k => COND_KEYS.includes(k)), random: !!c.random }; } catch (e) {}
const condSave = () => { try { localStorage.setItem(COND_KEY, JSON.stringify(condPick)); } catch (e) {} };
function condRow() { // the toggles for the picked map
  const allow = (MAPS[mapPick] || MAPS.classic).conditions || [], box = $('conds'); if (!box) return;
  box.innerHTML = [...allow, 'random'].map(k => `<button data-c="${k}" class="${(k === 'random' ? condPick.random : condPick.on.includes(k) && !condPick.random) ? 'on' : ''}">${COND_UI[k].name}</button>`).join('');
  for (const b of box.children) b.addEventListener('click', () => {
    const k = b.dataset.c;
    if (k === 'random') { condPick.random = !condPick.random; if (condPick.random) condPick.on = []; }
    else { condPick.random = false; condPick.on = condPick.on.includes(k) ? condPick.on.filter(x => x !== k) : [...condPick.on, k]; }
    condSave(); condRow(); $('condLine').textContent = COND_UI[k].line();
  });
  const on = condPick.random ? ['random'] : condPick.on.filter(k => allow.includes(k));
  $('condLine').textContent = on.length ? on.map(k => COND_UI[k].name).join(', ') + ': ' + COND_UI[on[on.length - 1]].line() : 'Conditions: none. Tap one to add it to the match.';
}
function condsForMatch() { // what the match plays with: the picked toggles the map allows, or one at random
  const allow = (MAPS[mapPick] || MAPS.classic).conditions || [];
  if (condPick.random) return allow.length ? [allow[Math.floor(Math.random() * allow.length)]] : [];
  return condPick.on.filter(k => allow.includes(k));
}
// v3.07 (batch 7a, b7a): Shuffle nodes (off by default; localStorage extinctionEvent.shuffle): node types rolled per match, mirrored
const SHUF7_KEY = 'extinctionEvent.shuffle';
let shuf7 = false; try { shuf7 = localStorage.getItem(SHUF7_KEY) === '1'; } catch (e) {}
function shufRow7() {
  const box = $('shuf7'); if (!box) return;
  
  // one small toggle beside the condition line (the screen has no room for another row at 667×375); the layout is listed when the match starts
  const L = LAYOUT7A[mapPick], names = L ? [...new Set(Object.values(L))].map(k => N7[k].name).join(', ') : '';
  box.innerHTML = `<button data-c="shuf7" class="${shuf7 ? 'on' : ''}" title="${shuf7 ? 'Node types rolled each match, mirrored; your nearest node stays a Refinery' : `This map's nodes: ${names}`}">Shuffle nodes</button>`;
  box.firstChild.addEventListener('click', () => { shuf7 = !shuf7; try { localStorage.setItem(SHUF7_KEY, shuf7 ? '1' : '0'); } catch (e) {} shufRow7(); });
}
function showMapSelect() {
  const card = id => { const m = MAPS[id]; return `<button class="mapc${id === mapPick ? ' on' : ''}" data-m="${id}"><canvas class="mapt"></canvas><b>${cxEsc(m.display.name)}${id === 'classic' ? ' <small>default</small>' : ''}${m.experimental ? ' <small class="exp">Experimental</small>' : ''}</b><span>${cxEsc(m.display.desc)}</span></button>`; };
  overlay(`<h1>Choose a <span>battlefield</span></h1><div class="maps">${MAP_ORDER.filter(mapOn).map(card).join('')}</div>
    <div class="conds" id="conds"></div><div class="condw"><p class="condl" id="condLine"></p><span class="conds shuf7" id="shuf7"></span></div>
    <div class="row"><button class="big" id="bMapGo">Play ▸</button><button class="ghost" id="bMapBack">Back</button><span class="startcol">${startSeg()}${colorBtn()}</span></div>`); // v2.93: the start side and your colour
  $('box').classList.add('mapsel');
  const cards = [...document.querySelectorAll('.mapc')];
  for (const b of cards) {
    drawMapThumb(b.querySelector('canvas'), MAPS[b.dataset.m]);
    b.addEventListener('click', () => { mapPick = b.dataset.m; try { localStorage.setItem(MAP_KEY, mapPick); } catch (e) {} for (const x of cards) x.classList.toggle('on', x === b); condRow(); shufRow7(); });
  }
  condRow(); // v2.72
  shufRow7(); // v3.07 (b7a)
  wireStartColor(); // v2.93
  $('bMapGo').addEventListener('click', startGame);
  $('bMapBack').addEventListener('click', showMC); // v3.13: back to Military Command
}
/* ---------- Dev menu: spectate an AI-vs-AI match (v2.38, audit phase 4) ----------
   Behind the version label on the start screen. Each side: faction, AI preset (Default or Legacy) and personality; a
   speed of 1×, 2× or 4×. The spectator sees the whole field; nothing can be built or ordered; the match is never saved
   (the player's save is left alone). Side A plays from the left in blue, side B from the right in red. */
const devPick = { a: { f: 'lastfist', ai: 'default', p: 'random' }, b: { f: 'bloomhost', ai: 'default', p: 'random' }, speed: 2 };
function showDev() {
  const seg = (id, opts, cur) => `<div class="seg" id="${id}">${opts.map(([k, n]) => `<button data-k="${k}" class="${k === cur ? 'on' : ''}">${n}</button>`).join('')}</div>`;
  const F = FACTION_KEYS.map(k => [k, factionShort(k)]), A = AI_PRESET_KEYS.map(k => [k, AI_PRESETS[k].name]), Pn = [['random', 'Random'], ...PERSONAS.map(k => [k, PERSONA_NAME[k].replace('The ', '')])];
  const side = (w, lbl) => `<span class="lbl">${lbl}</span><div class="dvrow">${seg('dv' + w + 'f', F, devPick[w].f)}${seg('dv' + w + 'a', A, devPick[w].ai)}${seg('dv' + w + 'p', Pn, devPick[w].p)}</div>`;
  overlay(`<span class="ver">v${VERSION}</span><h1>Spectate <small class="dvsub">dev menu: the AI plays both sides</small></h1>
    <div class="setup dev">${side('a', 'Side A (blue)')}${side('b', 'Side B (red)')}<span class="lbl">Speed</span><div class="dvrow">${seg('dvs', [[1, '1×'], [2, '2×'], [4, '4×']], devPick.speed)}<button class="big" id="bSpec">Spectate</button><button class="ghost" id="bDevBack">Back</button></div></div>`);
  for (const [id, set] of [['dvaf', k => devPick.a.f = k], ['dvaa', k => devPick.a.ai = k], ['dvap', k => devPick.a.p = k], ['dvbf', k => devPick.b.f = k], ['dvba', k => devPick.b.ai = k], ['dvbp', k => devPick.b.p = k], ['dvs', k => devPick.speed = +k]])
    for (const b of $(id).children) b.addEventListener('click', () => { set(b.dataset.k); for (const x of $(id).children) x.classList.toggle('on', x === b); });
  $('bSpec').addEventListener('click', startSpectate);
  $('bDevBack').addEventListener('click', showStart);
}
function startSpectate() {
  tutOff(); trOff();
  clearTimeout(endTimer); endTimer = null;
  const per = p => p === 'random' ? undefined : p;
  game = newGame('hard', { map: MAPS[mapPick] ? mapPick : 'classic', countdown: 0, autoPlayer: true, autoDiff: 'hard', factions: [devPick.a.f, devPick.b.f], autoAi: devPick.a.ai, ai: devPick.b.ai, autoPersona: per(devPick.a.p), persona: per(devPick.b.p) });
  game.spectate = true;
  document.body.classList.add('spectate'); // first: the build tray goes, so the field is sized without it
  buildAbil(); hideCountdown(); camTouched = true; applyZoom(1); resize(); closePanel(); hideInfo(); endAim();
  cam.x = L / 2; cam.vx = 0; clampCam();
  running = true; paused = false; speed = devPick.speed; $('bSpeed').textContent = speed + '×';
  tab = 'build'; ctlStart(); // v2.74: a spectator commands nothing (no left column, no selection)
  for (const x of document.querySelectorAll('.tabs button')) x.classList.toggle('on', x.dataset.tab === 'build');
  hideOverlay(); buildCards(); refreshUI(true); updateIntro();
  const nm = w => `${factionName(devPick[w].f)} (${AI_PRESETS[devPick[w].ai].name}, ${devPick[w].p === 'random' ? 'random' : PERSONA_NAME[devPick[w].p].replace('The ', '')})`;
  toast(`Spectating: ${nm('a')} vs ${nm('b')}`, 'ok');
}
function resumeGame() {
  tutOff(); trOff();
  let g = null;
  try { g = deserialize(localStorage.getItem(SAVE_KEY)); } catch (e) { g = null; }
  if (!g) { clearSave(); toast('That save could not be loaded', 'bad'); showStart(); return; }
  clearTimeout(endTimer); endTimer = null;
  game = g; diffKey = g.diffKey; buildAbil(); ctlStart(); // v2.74: an older save's orders become Attack, Hold and Retreat (directControl)
  hideCountdown(); applyZoom(1);
  resize(); closePanel(); hideInfo();
  if (typeof g.extra.camX === 'number') { cam.x = g.extra.camX; cam.vx = 0; clampCam(); } else homeCamera();
  speed = g.extra.speed || 1; $('bSpeed').textContent = speed + '×';
  running = true; paused = false;
  tab = 'build';
  for (const x of document.querySelectorAll('.tabs button')) x.classList.toggle('on', x.dataset.tab === 'build');
  hideOverlay(); buildCards(); refreshUI(true);
  pauseGame(true); // a restored match waits for the player to tap Resume
}
function startGame() {
  tutOff(); trOff(); // v2.46: a normal match never carries tutorial state
  document.body.classList.remove('spectate'); // v2.38
  clearTimeout(endTimer); endTimer = null;
  const me = pickFaction(facPick.me), foe = pickFaction(facPick.foe); // the opponent's pick is never shown during the match
  const side = pickStart(); // v2.93: the start side (0 Left, 1 Right); the AI takes the other
  game = newGame(diffKey, { countdown: INTRO_T + COUNTDOWN, factions: side ? [foe, me] : [me, foe], ...(side ? { me: 1 } : {}), map: MAPS[mapPick] ? mapPick : 'classic', cond: condsForMatch(), ...(shuf7 ? { shuffle7: true } : {}) }); // v3.07 (b7a): Shuffle nodes // v2.65: the chosen map; v2.72: its conditions
  game.tc = pickColors(side, me, foe, facPick.foe === 'random'); if (game.tc) setTeams(game.tc); /* batch 9f: the real colours' ground is drawn now, so the first sighting costs no frame */ // v2.93: the team colours, from the UI's own dice (never the SIM's)
  buildAbil(); ctlStart(); // v2.74: the player's side under direct control (docs/CONTROLS.md)
  hideCountdown(); camTouched = false;
  resize(); introCamera(0); closePanel();
  running = true; paused = false; speed = 1; $('bSpeed').textContent = '1×';
  tab = 'build';
  for (const x of document.querySelectorAll('.tabs button')) x.classList.toggle('on', x.dataset.tab === 'build');
  hideOverlay(); buildCards(); hideInfo(); endAim();
  saveGame();
  updateIntro(); refreshUI(true);
  if (MAP_LANED) lanesTip(); // v2.74: the first lane-map match explains the left column and the orders
  toast(`You command ${factionName(me)}: start with a ${BD(me, 'barracks').name} and a ${BD(me, 'refinery').name}${facOf(me) === 'lastfist' && SALVAGE.pct > 0 ? '. Salvage: kills near your forces return credits' : ''}`, 'ok');
}
// v2.74 (docs/CONTROLS.md): shown once, the first time a player starts a match on a lane map (localStorage extinctionEvent.tips,
// key 'lanes'; it replaces v2.66's Split Army tips, 'split' and 'split3')
const TIPS_KEY = 'extinctionEvent.tips';
function lanesTip() {
  let T = {}; try { T = JSON.parse(localStorage.getItem(TIPS_KEY) || '{}') || {}; } catch (e) {}
  if (T.lanes) return;
  const el = document.createElement('div'); el.id = 'tipLanes'; el.className = 'tipcard';
  el.innerHTML = `<b>${MAP.lanes.length} lanes: select, then command</b><p>The column on the left is your army: <b>All</b>, then each lane with its unit count. <b>Tap a lane</b> to select its units. New units wait at the rally point in your base.</p><p>Select units, then <b>tap the ground</b> to move them there without stopping to fight, or tap <b>Attack</b> and then a spot in any lane: they fight their way there and stay.${MAP.lanes.length > 2 ? ' The walls open at the centre node.' : ''} Hold a slot at the bottom right to save a control group.</p>${game && game.n7 ? '<p>Nodes come in types (the icon above each one): <b>tap a node</b> to see what it gives. More in the Codex, Node Types.</p>' : ''}<button id="bTipOk">Got it</button>`;
  document.body.appendChild(el);
  $('bTipOk').addEventListener('click', () => { T.lanes = 1; try { localStorage.setItem(TIPS_KEY, JSON.stringify(T)); } catch (e) {} el.remove(); });
}
function pauseGame(restored) {
  if (game && game.range) { trHalt(); return; } // v2.81: the Test Range has its own Start / Pause
  paused = true; endAim(); saveGame();
  if (game.m2) { m2Pause(); return; } // v3.36
  if (game.tut) { // v2.46: the tutorial's pause menu
    overlay(`<h1>Paused</h1><p>Tutorial: ${cxEsc(TUT_CH[TUT.ch] ? TUT_CH[TUT.ch].name : '')}</p><div class="row"><button class="big" id="bRes">Resume</button><button class="ghost" id="bEndTut">End Tutorial</button><button class="ghost" id="bCodex">Codex</button><button class="ghost" id="bSettings">Settings</button></div>`);
    wireSettings(() => pauseGame());
    $('bRes').addEventListener('click', () => { paused = false; hideOverlay(); });
    $('bEndTut').addEventListener('click', () => tutEnd());
    $('bCodex').addEventListener('click', () => openCodex(game.sides[myS()].faction));
    return;
  }
  overlay(`<h1>${restored === true ? 'Match restored' : 'Paused'}</h1><p>${DIFF[game.diffKey].label} match, ${fmtTime(game.t)} elapsed.</p>
    <div class="row"><button class="big" id="bRes">Resume</button><button class="ghost" id="bRe">Restart</button><button class="ghost" id="bMenu">Main menu</button><button class="ghost" id="bCodex">Codex</button><button class="ghost" id="bSettings">Settings</button></div>`);
  wireSettings(() => pauseGame());
  $('bCodex').addEventListener('click', () => openCodex(game ? game.sides[myS()].faction : CX.tab));
  $('bRes').addEventListener('click', () => { paused = false; hideOverlay(); });
  $('bRe').addEventListener('click', startGame);
  $('bMenu').addEventListener('click', showStart);
}
function fmtTime(t) { t = Math.floor(t); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; }
// Post-match report (v2.9): built from the match log, which the UI reads only now that the match is over.
// The enemy's moves and stats are revealed here (never during play).
const REP_TABS = ['Overview', 'Economy', 'Army', 'Enemy Timeline']; // v2.52 (Phase 0 item 5): replaces Summary, Timeline, Key moments and Stats
let repTab = 'Overview';
function showEnd() {
  const g = game, win = g.winner === myS(), R = g.result || { how: 'hq' }, L = g.log;
  const title = R.how === 'draw' ? 'Draw' : win ? 'Victory' : 'Defeat'; // v2.48: an ending the storm decides is a draw for both sides
  const how = R.how === 'draw' ? (R.reason === 'storm' ? 'A Command HQ fell to the Extinction Event: the storm decided it, not the battle.' : R.reason === 'limit' ? 'The Extinction Event reached its peak with both commands still standing.' : R.reason === 'both' && R.by === 'storm' ? 'Both Command HQs fell in the Extinction Event.' : 'Both commands fell and nothing could separate them.')
    : R.how === 'score' ? `${win ? 'Survived the Extinction Event' : 'Lost to the Extinction Event'}: ${R.reason === 'limit' ? 'the storm reached its peak' : 'both Command HQs fell together'}, and the stronger side remains.`
    : R.how === 'storm' ? (win ? 'The enemy base fell to the Extinction Event.' : 'Your Command HQ fell to the Extinction Event.')
    : win ? 'The enemy Command HQ has fallen.' : 'Your Command HQ was destroyed.';
  const flavor = R.how === 'draw' ? 'Nobody won. Nothing survives.'
    : win ? (R.how === 'storm' ? 'You won. Outlasted the extinction.' : R.how === 'score' ? 'You won. Barely. Live to die another day.' : 'You won. Live to die another day.')
    : R.how === 'storm' ? 'You lost. The extinction came for you first.' : 'You lost. Your colony went extinct.';
  const line = `${how} <span class="flav">${flavor}</span>`;
  const persona = personaName(g.sides[foeS()].persona) || 'an unknown commander';
  closePanel(); repTab = 'Overview';
  overlay(`<div class="top"><h1 class="${R.how === 'draw' ? 'draw' : win ? 'win' : 'lose'}">${title}</h1><div class="seg rtabs" id="repTabs">${REP_TABS.map(t => `<button data-t="${t}">${t}</button>`).join('')}</div></div>
    <p class="sub">${line} <b>${fmtTime(g.t)}</b> · ${(DIFF[g.diffKey] || DIFF.normal).label} · You faced <b>${persona}</b> · ${factionName(g.sides[myS()].faction)} vs ${factionName(g.sides[foeS()].faction)}</p>
    <div class="pane" id="repPane"></div>
    <div class="foot"><button class="big" id="bAgain">Play again</button><button class="ghost" id="bMenu2">Main menu</button><span style="flex:1"></span>${diffSeg()}</div>`);
  $('box').classList.add('rep');
  for (const b of $('repTabs').children) b.addEventListener('click', () => repShow(b.dataset.t));
  repShow('Overview');
  wireDiff();
  $('bAgain').addEventListener('click', startGame);
  $('bMenu2').addEventListener('click', showStart);
}
function repShow(tab) {
  repTab = tab;
  const cp = $('box').querySelector('.cpy'); if (cp) cp.remove();
  for (const b of $('repTabs').children) b.classList.toggle('on', b.dataset.t === tab);
  const pane = $('repPane'), g = game;
  pane.innerHTML = !g.log ? '<p class="note">This match was not recorded.</p>' : tab === 'Overview' ? repOverview(g) : tab === 'Economy' ? repEconomy(g) : tab === 'Army' ? repArmy(g) : repEnemy(g);
  pane.scrollTop = 0;
  if (tab === 'Overview' && g.log) $('bCopy').addEventListener('click', repCopy);
  if (tab === 'Economy') repGraphs(g);
}
const fmtN = n => Math.round(n).toLocaleString('en');
const repFrom = L => L.from > 0 ? `<p class="note">Recorded from ${mmss(L.from)} (this match was resumed from an older save); earlier events are not included.</p>` : '';
function repSummary(g) {
  const L = g.log, T = L.tot, R = g.result || {}, sum = o => Object.values(o).reduce((a, b) => a + b, 0), sp = (t, i) => Object.values(t.spent).reduce((a, b) => a + b[i], 0);
  const units = t => { const ks = Object.keys(UDEF).filter(k => t.trained[k] || t.lost[k]); return `${sum(t.trained)} (${sum(t.lost)})${ks.length ? ': ' + ks.map(k => `${UDEF[k].name} ${t.trained[k] || 0} (${t.lost[k] || 0})`).join(', ') : ''}`; };
  const blds = t => `${sum(t.bBuilt)} · ${t.bUp} · ${sum(t.bLost)}${sum(t.bLost) ? ` (${Object.keys(t.bLost).map(k => `${logBName(g, T.indexOf(t), k)}${t.bLost[k] > 1 ? ' ×' + t.bLost[k] : ''}`).join(', ')})` : ''}${t.bSold ? ` · ${t.bSold} sold` : ''}`;
  const ABT = { strike: a => `Strike ×${a[0]}: ${fmtN(a[1])} damage, ${a[2]} destroyed`, shield: a => `Shield ×${a[0]}: ${fmtN(a[1])} blocked`, repair: a => `Repair ×${a[0]}: ${fmtN(a[1])} HP`,
    frenzy: a => `Frenzy ×${a[0]}: ${fmtN(a[1])} organisms`, brood: a => `Brood ×${a[0]}: ${fmtN(a[1])} Skitterlings`, corrosive: a => `Corrosive ×${a[0]}: ${fmtN(a[1])} damage, ${a[2]} destroyed`, // v2.20: Bloomhost's too
    mwarp: a => `Mass Warp ×${a[0]}: ${fmtN(a[1])} units`, overcharge: a => `Overcharge ×${a[0]}: ${fmtN(a[1])} blocked, ${fmtN(a[2])} shields`, beam: a => `Beam ×${a[0]}: ${fmtN(a[1])} damage, ${a[2]} destroyed` }; // v2.28: the Axiarchs'
  const abil = t => Object.keys(ABT).filter(k => t.ab[k] && t.ab[k][0]).map(k => ABT[k](t.ab[k])).join(' · ') || 'none';
  const PATHS = [0, 1].map(s => [...new Set(L.ev.filter(e => e[2] === 'U' && e[1] === s && e[6] && treeOf(g.sides[s].faction, e[3])).map(e => `${logBName(g, s, e[3])}: ${treeOf(g.sides[s].faction, e[3])[e[6]].name}`))].join(', ')); // from the recorded path choices
  const me = g.me | 0, op = 1 - me; // v2.93: the player's column first, whichever side they played
  const row = (h, f) => `<tr><th>${h}</th><td>${f(T[me])}</td><td class="e">${f(T[op])}</td></tr>`;
  const att = L.ev.filter(e => e[2] === 'G' && e[1] === op), real = att.filter(e => !e[4]), aiLog = g.sides[op].aiLog || {};
  const behave = [`${real.length} attack${real.length === 1 ? '' : 's'}${real.length ? ` (first at ${mmss(real[0][0])})` : ''}`, `${att.length - real.length} feint${att.length - real.length === 1 ? '' : 's'}`,
    `${T[op].bBuilt.turret || 0} ${logBName(g, op, 'turret')}${T[op].bBuilt.turret === 1 ? '' : 's'} built`, ...(T[op].micro ? [`Artillery pulled back ${T[op].micro} time${T[op].micro === 1 ? '' : 's'}`] : []), aiLog.firstUpgrade != null ? `first upgrade at ${mmss(aiLog.firstUpgrade)}` : 'no upgrades'].join(' · ');
  const ext = g.x7b ? ext7bLine(g) : L.ev.some(e => e[2] === 'X') ? `Reached at 20:00${R.how === 'storm' || R.how === 'score' || R.how === 'draw' ? '; it decided the match' : ''}` : `Not reached (the match ended at ${mmss(g.t)})`;
  const score = R.score ? `<p class="note">Remaining strength (buildings + army): <b>you ${R.score[me].toLocaleString('en')}</b> · enemy ${R.score[op].toLocaleString('en')}${R.by === 'storm' ? ' (for the record: the Extinction Event makes it a draw)' : R.by !== 'score' ? ` (decided by ${R.by})` : ''}</p>` : '';
  return `${score}<table><tr><th></th><td><b>You</b></td><td class="e"><b>Enemy</b></td></tr>
    ${row('Faction', t => factionName(g.sides[T.indexOf(t)].faction))}
    ${row('Credits gathered / spent', t => `${fmtN(logGathered(L, t, 0))} / ${fmtN(sp(t, 0))}${t.sold[0] ? ` (${fmtN(t.sold[0])} from sales)` : ''}`)}
    ${row('Energy gathered / spent', t => `${fmtN(logGathered(L, t, 1))} / ${fmtN(sp(t, 1))}`)}
    ${row('Salvage', t => facOf(g.sides[T.indexOf(t)].faction) === 'lastfist' ? `${fmtN(t.salv || 0)} credits${t.salvE ? `, ${fmtN(Math.round(t.salvE))} energy` : ''}` : '–')}
    ${row('Units built (lost)', units)}
    ${row('Enemy units destroyed', t => fmtN(sum(t.killed)))}
    ${row('Buildings built · upgraded · lost', blds)}
    ${row('Upgrade paths taken', t => PATHS[T.indexOf(t)] || '–')}
    ${row('Field nodes', t => `${t.nodeCap} captured, ${t.nodeLost} lost · held ${mmss(t.nodeTime)}`)}
    ${row('Abilities', abil)}
    ${row('Storm damage taken', t => fmtN(t.storm))}
    <tr><th>Extinction Event</th><td colspan="2">${ext}</td></tr>
    <tr><th>Enemy behavior</th><td colspan="2">${behave}</td></tr></table>
    <p class="note">Enemy numbers are revealed after the match; during play you saw only what your units could see. Node time adds up all three nodes. Gathered counts the ${START_RES.c} credits and ${START_RES.e} energy each side starts with, income, sales and Salvage.</p>${repFrom(L)}`;
}
