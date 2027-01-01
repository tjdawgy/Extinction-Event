/* ---------- Audio settings (v3.02) ----------
   Master, Music and Sound Effects volumes (0..1), Music On/Off and Sound Effects On/Off (independent of each other), the
   battle playlist's order (shuffle or the list's order) and the battle songs left out of it; one JSON value under
   AUDIO_KEY. Defaults in AUD_DEF. v2.4-v3.01 had one switch under SOUND_KEY: an Off there carries over once (both off).
   UI only: the SIM never reads any of this. */
// Every music track, in one list: the title theme (menu: true) plays on the menus, the rest are the battle playlist.
// Adding a song: put its mp3 in assets/audio/ and add one line here.
const MUSIC_TRACKS = [
  { id: 'title', name: 'Title Theme', src: 'assets/audio/title-theme.mp3', menu: true },
  { id: 'battle1', name: 'Battle Song 1', src: 'assets/audio/battle-song-1.mp3' },
  { id: 'battle2', name: 'Battle Song 2', src: 'assets/audio/battle-song-2.mp3' },
  { id: 'metal', name: 'Metal', src: 'assets/audio/battle-song-metal.mp3' },
  { id: 'viking', name: 'Viking', src: 'assets/audio/battle-song-viking.mp3' },
];
const battleTracks = () => MUSIC_TRACKS.filter(t => !t.menu);
const battleOn = () => battleTracks().filter(t => !AUD.off.includes(t.id));
const SOUND_KEY = 'extinctionEvent.sound', AUDIO_KEY = 'extinctionEvent.audio';
const AUD_DEF = { master: 1, music: 0.5, sfx: 1, musicOn: true, sfxOn: true, shuffle: true, off: [] };
const AUD = { ...AUD_DEF, off: [] };
function audLoad() {
  try {
    const o = JSON.parse(localStorage.getItem(AUDIO_KEY) || 'null');
    if (o && typeof o === 'object') {
      for (const k of ['master', 'music', 'sfx']) if (typeof o[k] === 'number' && isFinite(o[k])) AUD[k] = clamp(o[k], 0, 1);
      for (const k of ['musicOn', 'sfxOn', 'shuffle']) if (typeof o[k] === 'boolean') AUD[k] = o[k];
      if (Array.isArray(o.off)) AUD.off = o.off.filter(id => battleTracks().some(t => t.id === id));
    } else if (localStorage.getItem(SOUND_KEY) === 'off') AUD.musicOn = AUD.sfxOn = false; // the old Sound: Off
  } catch (e) {}
}
audLoad();
function audSave() { try { localStorage.setItem(AUDIO_KEY, JSON.stringify(AUD)); } catch (e) {} }
const audSfxLv = () => AUD.sfxOn ? AUD.sfx : 0, audMusLv = () => AUD.musicOn ? AUD.music : 0;
function audApply() { // the three controls, at once (a slider calls this on every move)
  if (SND.ctx) { SND.out.gain.value = AUD.master; SND.sfxBus.gain.value = audSfxLv(); SND.musBus.gain.value = audMusLv(); SND.voxBus.gain.value = audSfxLv() * 1.25; }
  for (const d of musDecks()) deckVol(d); // no Web Audio yet: the elements' own volume
}
function audSet(patch) { // change settings (the Settings screen): save, apply, and let the music follow
  const offWas = AUD.off.join(), shufWas = AUD.shuffle;
  Object.assign(AUD, patch); audSave(); audApply();
  if (patch.sfxOn) sndWake();
  if (AUD.off.join() !== offWas || AUD.shuffle !== shufWas) musicTracksChanged();
  musicTick();
}
function audReset() { VOX.set(true); audSet({ ...AUD_DEF, off: [] }); }

/* ---------- Sound (Web Audio, generated in code; no files) ----------
   One AudioContext, a master gain and a compressor so big fights don't clip. Each sound is 2–5 short-lived nodes
   that are disconnected when they end; nothing loops, so nothing can get stuck. At most 14 sounds play at once:
   small arms may use 9 of them, cannons and blasts 12, game events all 14. Each sound also has its own cap and a
   minimum gap. Battle sounds are panned by screen position, fade at the screen edge and are silent off screen; they
   come only from the effects code, which already skips anything hidden in the fog. iOS: audio starts on the first
   tap, is suspended in the background and resumed on return (or on the next tap).
   v3.02: the graph is effects → master (0.7) → compressor → Sound Effects gain ─┐
                                    music decks → Music gain ─────────────────────┴→ duck → Master gain → speakers
   v3.42: duck lowers all of it a little while a campaign voice speaks (src/ui/voice.js); the voices go past it, at the Sound Effects volume. */
const SND = { ctx: null, master: null, out: null, sfxBus: null, musBus: null, duck: null, voxBus: null, noise: null, bufs: {}, gain: {}, tok: 4, tokT: 0, live_v: [], voices: 0, live: 0, per: {}, last: {}, rnd: mulberry(77), played: 0, dropped: 0 };
const SND_MAX = 14, SND_ROOM = [[3, 8, 14], [6, 10, 14], [9, 12, 14]]; // room per priority, by effect quality level (low, medium, full)

function sndInit() {
  if (SND.ctx) return; // v3.02: made on the first tap whatever the settings (the music needs it too)
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  try {
    const ctx = new AC(), comp = ctx.createDynamicsCompressor(), master = ctx.createGain(), out = ctx.createGain(), sfxBus = ctx.createGain(), musBus = ctx.createGain(), duck = ctx.createGain(), voxBus = ctx.createGain();
    comp.threshold.value = -18; comp.knee.value = 12; comp.ratio.value = 4; comp.attack.value = 0.003; comp.release.value = 0.2;
    master.gain.value = 0.7; master.connect(comp); comp.connect(sfxBus); sfxBus.connect(duck); musBus.connect(duck); duck.connect(out); voxBus.connect(out); out.connect(ctx.destination);
    const nb = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), d = nb.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = SND.rnd() * 2 - 1;
    const s = ctx.createBufferSource(); s.buffer = ctx.createBuffer(1, 1, 22050); s.connect(ctx.destination); s.start(0); // iOS unlock
    Object.assign(SND, { ctx, master, out, sfxBus, musBus, duck, voxBus, noise: nb });
    audApply();
    sndBake();
  } catch (e) { SND.ctx = null; } // no audio: the game plays on silently
}
// Every sound is rendered once into a buffer (off the main audio graph), so playing one costs three nodes:
// a buffer source, a gain and a pan. Until a buffer is ready, that sound is synthesised live.
async function sndBake() {
  const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext, sr = SND.ctx.sampleRate;
  if (!OAC) return;
  const jobs = [];
  for (const name of Object.keys(SFX)) if (name === 'boom') for (const sz of [12, 30, 50]) jobs.push([`boom:${sz}`, name, sz]); else jobs.push([name, name, 0]);
  for (const [key, name, size] of jobs) {
    try {
      const oc = new OAC(1, Math.ceil(sr * 1.6), sr), v = voice(oc, 0, 1, 0, oc.destination);
      SFX[name][4](v, size);
      const buf = await oc.startRendering(), d = buf.getChannelData(0);
      let n = d.length; while (n > 1 && Math.abs(d[n - 1]) < 1e-4) n--;
      const out = SND.ctx.createBuffer(1, n, sr); out.copyToChannel(d.subarray(0, n), 0);
      SND.bufs[key] = out;
    } catch (e) { return; } // keep synthesising live
  }
  sndLevel();
}
function sndWake() { sndInit(); if (SND.ctx && SND.ctx.state !== 'running' && !document.hidden) SND.ctx.resume().catch(() => {}); }
for (const t of ['pointerdown', 'touchend', 'keydown']) document.addEventListener(t, sndWake, { capture: true, passive: true });
document.addEventListener('visibilitychange', () => {
  if (!SND.ctx) return;
  if (document.hidden) SND.ctx.suspend().catch(() => {}); else SND.ctx.resume().catch(() => {});
});
// Backstop: one sweep a second disconnects any voice whose 'ended' event never came (no timer per sound)
setInterval(() => {
  if (!SND.ctx || !SND.live_v.length) return;
  const now = SND.ctx.currentTime;
  SND.live_v = SND.live_v.filter(v => { if (now > v.end + 1.5) { v.done(); return false; } return !v.ended; });
}, 1000);
/* ---------- Music (v3.01 title theme; v3.02 battle playlist) ----------
   The title theme loops on the title screen and the menus around it (main menu, map select, the Codex opened from the
   menu). Matches (the tutorial and spectating too) and the Test Range play the battle songs as a playlist: when a song
   is MUSIC.xf s from its end the next one fades in as it fades out; Skip does the same over MUSIC.skipXf s. Shuffle never
   plays a song twice in a row (unless only one is on); In order follows MUSIC_TRACKS. A match starting fades the title out
   over MUSIC.fade s (and the battle songs in); back at the menu the battle songs fade out and the title comes back from
   the top. Music Off stops it (the effects play on); the app in the background pauses it, coming back resumes it.
   Three decks, each an audio element: the title's, and two battle decks that take turns, one playing and the other
   holding the next song (only those two songs load; nothing loads before it is needed). Each deck plays through its
   own gain into the Music gain in SND's AudioContext once there is one, because iOS ignores an element's own volume;
   until then (or with no Web Audio) the element's volume is used. iOS Safari won't play audio before a tap, so a blocked
   start is ignored and retried after the next tap; each tap also unlocks a deck that hasn't played yet (muted, at once
   paused), so a song can start later from a timer. UI only: the SIM never reads any of this.
   v3.03 (the playlist went silent after about two songs on an iPhone): a battle deck gets a fresh audio element for each
   song instead of changing its src (WebKit can play a reused element silently once its src changes, 'ended' still
   firing), and a watchdog in musicTick keeps the playlist going: an errored song is skipped; a paused song, or one whose
   time hasn't moved for MUSIC.stuck s, gets one play() retry, then is skipped; a song refused by autoplay starts on the
   next tap (and is retried every MUSIC.stuck s); a song that plays but outputs only zeros for MUSIC.stuck s gets a fresh
   element at the same spot; the AudioContext is resumed on every tick and tap while music should play.
   MUSIC.fix counts what the watchdog did; MUSIC.rate is a test knob (the playback rate of every song). */
const MUSIC = { fade: 1, xf: 2, skipXf: 1, title: null, deck: [], cur: null, next: null, pending: null, last: null, armed: false,
  stuck: 4, waitT: 0, rate: 1, fix: { retry: 0, skip: 0, error: 0, stalled: 0, blocked: 0, silent: 0 } };
const musicMenu = () => { try { return !game && !TR.on; } catch (e) { return false; } }; // the menus: no match, no Test Range
const musDecks = () => [MUSIC.title, ...MUSIC.deck].filter(Boolean);
function deckEl(d) { // a fresh audio element for a deck (its events ignored once the deck has moved on to another element)
  const a = new Audio(); a.loop = d.loop; a.preload = 'auto'; a.volume = d.gain ? 1 : 0;
  a.addEventListener('error', () => { if (a === d.el) musError(d); });
  a.addEventListener('stalled', () => { if (a === d.el) musStalled(d); });
  a.addEventListener('ended', () => { if (a === d.el) musEnded(d); });
  return a;
}
function deckNew(loop) {
  const d = { el: null, gain: null, node: null, an: null, lv: 0, tw: 0, stopT: 0, track: null, live: false, blessed: false, loop, bad: false, wt: -1, wAt: 0, retried: false, blk: 0, zAt: 0 };
  try { d.el = deckEl(d); } catch (e) { d.el = null; }
  return d;
}
function musInit() {
  if (MUSIC.title) return;
  MUSIC.title = deckNew(true); MUSIC.title.track = MUSIC_TRACKS.find(t => t.menu);
  MUSIC.deck = [deckNew(false), deckNew(false)];
}
function deckVol(d) { if (d && d.el && !d.gain) { try { d.el.volume = clamp(d.lv * AUD.master * audMusLv(), 0, 1); } catch (e) {} } }
function deckRoute(d) { // once SND has an AudioContext: element → an analyser (the silence check) → its gain → the Music gain
  const ctx = SND.ctx;
  if (!d.el || !ctx || !ctx.createMediaElementSource || d.node && d.node.mediaElement === d.el) return;
  try {
    if (!d.gain) { const g = ctx.createGain(); g.gain.value = d.lv; g.connect(SND.musBus); d.gain = g; if (ctx.createAnalyser) { d.an = ctx.createAnalyser(); d.an.fftSize = 256; d.an.connect(g); } }
    if (d.node) { try { d.node.disconnect(); } catch (e) {} }
    d.node = ctx.createMediaElementSource(d.el); d.node.connect(d.an || d.gain); d.el.volume = 1;
  } catch (e) { d.node = null; }
}
function deckFade(d, to, dur, from0) { // ramp a deck's own level (0..1) over dur s (from from0 when given)
  clearInterval(d.tw); d.tw = 0;
  if (d.gain) {
    const p = d.gain.gain, t = SND.ctx.currentTime;
    try { p.cancelScheduledValues(t); p.setValueAtTime(from0 != null ? from0 : p.value, t); p.linearRampToValueAtTime(to, t + Math.max(0.01, dur)); } catch (e) { p.value = to; }
    d.lv = to; return;
  }
  const from = from0 != null ? from0 : d.lv, t0 = performance.now();
  if (dur <= 0) { d.lv = to; deckVol(d); return; }
  d.tw = setInterval(() => { const k = Math.min(1, (performance.now() - t0) / (dur * 1000)); d.lv = from + (to - from) * k; deckVol(d); if (k >= 1) { clearInterval(d.tw); d.tw = 0; } }, 40);
}
function deckLoad(d, track, fresh) { // give a deck its song (this is when the file starts to load)
  if (!d.el || d.track === track && d.el.getAttribute('src') && !d.bad && !fresh) return;
  if (d.el.getAttribute('src') && (!d.loop || fresh)) { // v3.03: a new element rather than a new src on the old one (iOS)
    const old = d.el;
    try { old.pause(); old.removeAttribute('src'); old.load(); } catch (e) {}
    if (d.node) { try { d.node.disconnect(); } catch (e) {} d.node = null; }
    try { d.el = deckEl(d); } catch (e) { d.el = old; }
  }
  d.track = track; d.blessed = false; d.bad = false; d.wt = -1; d.wAt = performance.now(); d.retried = false; d.blk = 0; d.zAt = 0;
  try { d.el.src = track.src; d.el.load(); } catch (e) {}
  deckRoute(d);
}
function deckPlay(d, track, fadeIn, rewind) {
  if (!d.el) return;
  clearTimeout(d.stopT); d.stopT = 0;
  if (track) deckLoad(d, track);
  if (rewind) { try { d.el.currentTime = 0; } catch (e) {} }
  deckRoute(d);
  try { d.el.defaultPlaybackRate = d.el.playbackRate = MUSIC.rate; } catch (e) {}
  d.live = true; d.el.muted = false; d.wt = -1; d.wAt = performance.now(); d.zAt = 0; d.retried = false; d.blk = 0;
  deckFade(d, 1, fadeIn, 0);
  let p; try { p = d.el.play(); } catch (e) { p = null; d.live = false; }
  if (p && p.catch) p.catch(() => { if (d.live && d.el.paused) musBlocked(d); });
}
function deckStop(d, dur, then) {
  if (!d || !d.el) return;
  d.live = false;
  deckFade(d, 0, dur);
  clearTimeout(d.stopT);
  d.stopT = setTimeout(() => { d.stopT = 0; if (!d.live) { d.el.pause(); if (then) then(); } }, dur * 1000 + 50);
}
function musBlocked(d) { // autoplay blocked (no tap yet, or iOS refusing a start from a timer): silent; the next tap tries again (a battle song: the same one), the timer every MUSIC.stuck s
  d.live = false;
  if (d === MUSIC.cur) { MUSIC.pending = d.track; MUSIC.cur = null; MUSIC.waitT = performance.now() + MUSIC.stuck * 1000; MUSIC.fix.blocked++; }
}
function musError(d) { d.bad = true; if (d === MUSIC.cur) MUSIC.fix.error++; } // the file failed (network, decoding): the watchdog skips it
function musStalled(d) { // the download stalled: nudge a paused song; the watchdog handles a song that stops moving
  if (d !== MUSIC.cur) return;
  MUSIC.fix.stalled++;
  if (d.live && d.el.paused && !document.hidden) { const p = d.el.play(); if (p && p.catch) p.catch(() => {}); }
}
const musZero = d => { // the deck's output is all zeros right now (no analyser: never)
  if (!d.an || !d.an.getFloatTimeDomainData) return false;
  const b = d.zb || (d.zb = new Float32Array(d.an.fftSize)); d.an.getFloatTimeDomainData(b);
  for (let i = 0; i < b.length; i++) if (b[i] !== 0) return false;
  return true;
};
function musWatch(ev) { // the watchdog (v3.03), every tick and tap while a battle song should be playing
  const d = MUSIC.cur, a = d && d.el, now = performance.now(), lim = MUSIC.stuck * 1000;
  if (!a) return;
  if (d.bad || a.error) { MUSIC.fix.skip++; d.bad = true; musNext(0.3); return; } // errored: the next song
  const t = a.currentTime;
  if (t !== d.wt) { d.wt = t; d.wAt = now; if (!a.paused) { d.retried = false; d.blk = 0; } } // moving
  const stuck = now - d.wAt >= lim;
  if (a.paused || stuck) {
    const retry = () => { // one play() retry
      d.retried = true; d.wAt = now; d.blk = 0; MUSIC.fix.retry++;
      let p; try { p = a.play(); } catch (e) { p = null; }
      if (p && p.catch) p.catch(() => { if (d === MUSIC.cur && a === d.el) d.blk = performance.now(); }); // refused (iOS from a timer): again on the next tap, or MUSIC.stuck s from now
    };
    if (d.blk) { if (ev || now - d.blk >= lim) retry(); }
    else if (!d.retried) retry(); // paused: at once; not moving: after MUSIC.stuck s
    else if (stuck) { MUSIC.fix.skip++; musNext(MUSIC.skipXf); } // still stuck after the retry: the next song
    return;
  }
  // silent output while the song plays: a fresh element at the same spot (and on a tap if a timer can't start it)
  if (!a.paused && !a.muted && SND.ctx && SND.ctx.state === 'running' && d.lv > 0.5 && t > 1 && musZero(d)) {
    if (!d.zAt) d.zAt = now;
    else if (now - d.zAt >= lim) { MUSIC.fix.silent++; const at = t; deckLoad(d, d.track, true); try { d.el.currentTime = at; } catch (e) {} deckPlay(d, null, 0.3, false); }
  } else d.zAt = 0;
}
function musBless() { // a tap: unlock every deck that holds a song and hasn't played (muted, then paused) so a timer may start it later (iOS)
  for (const d of musDecks()) {
    if (d.blessed || !d.el || !d.el.getAttribute('src')) continue;
    d.blessed = true;
    if (d.live) continue;
    const a = d.el; a.muted = true;
    let p; try { p = a.play(); } catch (e) { p = null; }
    const done = () => { if (!d.live) { try { a.pause(); a.currentTime = 0; } catch (e) {} } a.muted = false; };
    if (p && p.then) p.then(done, () => { d.blessed = false; a.muted = false; }); else done();
  }
}
// The next battle song after cur (null: the first of a match): shuffle picks any other song that is on, In order the next on in the list
function musPick(cur) {
  const on = battleOn(), all = battleTracks(); if (!on.length) return null;
  const prev = cur || all.find(t => t.id === MUSIC.last) || null;
  if (AUD.shuffle) { const pool = on.length > 1 ? on.filter(t => t !== prev) : on; return pool[Math.floor(Math.random() * pool.length)]; }
  const from = prev ? all.indexOf(prev) : -1;
  for (let i = 1; i <= all.length; i++) { const t = all[(from + i) % all.length]; if (on.includes(t)) return t; }
  return null;
}
const musOther = () => MUSIC.deck.find(d => d !== MUSIC.cur);
function musPreload() { // the deck not playing loads the song that comes next
  const d = musOther(); if (!MUSIC.cur || !d || d.live) return;
  if (!MUSIC.next || AUD.off.includes(MUSIC.next.id)) MUSIC.next = musPick(MUSIC.cur.track);
  if (MUSIC.next) deckLoad(d, MUSIC.next);
}
function musStart(fadeIn) { // the first battle song (or a blocked one, again)
  const t = MUSIC.pending && !AUD.off.includes(MUSIC.pending.id) ? MUSIC.pending : musPick(null);
  MUSIC.pending = null; if (!t) return;
  const d = MUSIC.deck.find(x => !x.live && x.track === t && x.el && x.el.getAttribute('src') && !x.bad) || (MUSIC.deck[0].live ? MUSIC.deck[1] : MUSIC.deck[0]);
  MUSIC.cur = d; MUSIC.next = null; MUSIC.last = t.id;
  deckPlay(d, t, fadeIn, true);
  musPreload();
}
function musNext(dur) { // crossfade to the next song (or fade out when none is on)
  const old = MUSIC.cur; if (!old) return;
  const t = MUSIC.next && !AUD.off.includes(MUSIC.next.id) && (MUSIC.next !== old.track || battleOn().length < 2) ? MUSIC.next : musPick(old.track);
  MUSIC.next = null;
  deckStop(old, dur, () => musPreload());
  if (!t) { MUSIC.cur = null; return; }
  const d = musOther();
  MUSIC.cur = d; MUSIC.last = t.id;
  deckPlay(d, t, dur, true);
}
function musEnded(d) { if (d === MUSIC.cur && d.live) musNext(0.3); } // a song ended without its crossfade (its length unknown)
function musicSkip() { // the Skip button: the next song now (matches and the Test Range)
  if (musicMenu() || !AUD.musicOn) return false;
  if (MUSIC.cur) musNext(MUSIC.skipXf); else { MUSIC.armed = true; musStart(0.3); }
  return true;
}
function musicTracksChanged() { // a song switched off or on, or the order changed
  MUSIC.next = null;
  if (MUSIC.cur && AUD.off.includes(MUSIC.cur.track.id)) musNext(MUSIC.skipXf); else musPreload();
}
const musicNow = () => MUSIC.cur ? MUSIC.cur.track.name : MUSIC.title && MUSIC.title.live ? MUSIC.title.track.name : ''; // Now Playing
function musicTick(ev) {
  if (ev && ev.type !== 'visibilitychange') { MUSIC.armed = true; musBless(); } // a tap or key: from now on starts may come from the timer too
  musInit();
  const T = MUSIC.title, menu = musicMenu(), ok = AUD.musicOn && !document.hidden;
  if (document.hidden && AUD.musicOn) { for (const d of musDecks()) if (d.live && d.el && !d.el.paused) d.el.pause(); } // backgrounded: paused where it is
  else if (ok) for (const d of musDecks()) if (d.live && d.el && d.el.paused && MUSIC.armed && d !== MUSIC.cur) { const p = d.el.play(); if (p && p.catch) p.catch(() => {}); } // back: resumed (the playing battle song: by the watchdog)
  if (ok && SND.ctx && SND.ctx.state !== 'running' && musDecks().some(d => d.live)) SND.ctx.resume().catch(() => {}); // v3.03: on every tick and tap while music should play
  // the title theme
  const ga = typeof GA !== 'undefined' && GA.match, tw = ok && menu && !ga; // v3.15: a Ground Assault match fades the title theme out, its end back in where it was
  if (tw && !T.live) { if (MUSIC.armed) { deckPlay(T, T.track, T.ga ? MUSIC.fade : 0.3, T.rewind !== false); T.rewind = false; T.ga = false; } }
  else if (!tw && T.live && !document.hidden) { T.ga = ok && ga; T.rewind = !T.ga; deckStop(T, AUD.musicOn ? MUSIC.fade : 0); } // a match (or Music Off) restarts it from the top
  // the battle playlist
  if (ok && !menu && !m2Quiet()) { // v3.36: silence once the last rebel is dead
    if (!MUSIC.cur) { if (MUSIC.armed && battleOn().length && (ev || performance.now() >= MUSIC.waitT)) musStart(MUSIC.fade); }
    else { const a = MUSIC.cur.el, left = a.duration - a.currentTime; if (isFinite(left) && a.duration > MUSIC.xf * 2 && left <= MUSIC.xf * (a.playbackRate || 1) && !a.paused) musNext(MUSIC.xf); else musWatch(ev); }
  } else if (!document.hidden && (MUSIC.cur || MUSIC.deck.some(d => d.live))) { // back at the menu, or Music Off: fade out
    for (const d of MUSIC.deck) if (d.live) deckStop(d, AUD.musicOn ? MUSIC.fade : 0);
    MUSIC.cur = null; MUSIC.next = null; MUSIC.pending = null;
  }
  if (MUSIC.armed) for (const d of musDecks()) if (d.live) deckRoute(d);
  const np = typeof document !== 'undefined' && document.getElementById('npName'); if (np) { const n = musicNow() || (AUD.musicOn ? 'Nothing' : 'Music is off'); if (np.textContent !== n) np.textContent = n; }
}
for (const t of ['pointerup', 'touchend', 'click', 'keydown']) document.addEventListener(t, musicTick, { capture: true, passive: true });
for (const t of ['click', 'keydown']) document.addEventListener(t, musicTick, { passive: true }); // again once the button has acted: a match that a tap starts starts its music inside that tap (iOS)
document.addEventListener('visibilitychange', musicTick);
setInterval(musicTick, 200); // a match starting, the menu coming back, or a song near its end is noticed within 0.2 s
setTimeout(() => { MUSIC.armed = true; musicTick(); MUSIC.armed = false; }, 0); // one try at load: a browser that allows autoplay plays at once, a blocked one waits for the first tap

// A voice: a gain (and a stereo pan where supported) into the master; sources are added by the recipe
function voice(ctx, t, vol, pan, dest = SND.master) {
  const v = { ctx, t, nodes: [], end: t, last: null, out: ctx.createGain() };
  v.out.gain.value = vol;
  let tail = v.out;
  if (pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = pan; v.out.connect(p); tail = p; v.nodes.push(p); }
  tail.connect(dest); v.nodes.push(v.out);
  return v;
}
function env(v, g, at, dur, peak) {
  g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(peak, at + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
}
function tone(v, type, f0, f1, dur, peak, delay = 0) {
  const { ctx } = v, at = v.t + delay, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, at); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, at + dur);
  env(v, g, at, dur, peak); o.connect(g); g.connect(v.out); o.start(at); o.stop(at + dur + 0.02);
  v.nodes.push(o, g); if (at + dur + 0.02 >= v.end) { v.end = at + dur + 0.02; v.last = o; } return o;
}
function hiss(v, filter, f0, f1, q, dur, peak, delay = 0) {
  const { ctx } = v, at = v.t + delay, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = SND.noise; f.type = filter; f.Q.value = q;
  f.frequency.setValueAtTime(f0, at); if (f1 !== f0) f.frequency.exponentialRampToValueAtTime(f1, at + dur);
  env(v, g, at, dur, peak); s.connect(f); f.connect(g); g.connect(v.out);
  s.start(at, SND.rnd() * 0.5); s.stop(at + dur + 0.02);
  v.nodes.push(s, f, g); if (at + dur + 0.02 >= v.end) { v.end = at + dur + 0.02; v.last = s; } return s;
}
// A hum: an oscillator whose pitch wavers (an LFO on its frequency), for Axiarch beams and fields (v2.36)
function hum(v, type, f, dur, peak, rate, depth, delay = 0) {
  const { ctx } = v, at = v.t + delay, o = tone(v, type, f, f, dur, peak, delay), l = ctx.createOscillator(), lg = ctx.createGain();
  l.frequency.value = rate; lg.gain.value = depth; l.connect(lg); lg.connect(o.frequency); l.start(at); l.stop(at + dur + 0.02);
  v.nodes.push(l, lg); return o;
}
// A chitter: a few very short clicks of filtered noise, close together (Bloomhost, v2.36)
function chitter(v, f, n, gap, peak, delay = 0) { for (let i = 0; i < n; i++) hiss(v, 'bandpass', f * (1 + 0.12 * (i % 2)), f * 0.8, 6, 0.018, peak * (1 - i * 0.15), delay + i * gap); }
// name: [priority 0 small arms / 1 heavy / 2 events, per-sound cap, min gap s, global (plays without a position), recipe]
// v2.36: Bloomhost (wet squelches, chitters, organic thumps) and Axiarch (zaps, hums, shield pings) weapons have their own;
// SFX_FAC lists them, and their loudness is matched to Last Fist's (sndLevel)
const SFX = {
  m2pipe:   [2, 1, 1, 1, v => { for (let i = 0; i < 3; i++) { tone(v, 'triangle', 640, 632, 0.5, 0.5, i * 0.52); tone(v, 'sine', 1710, 1690, 0.34, 0.28, i * 0.52); hiss(v, 'bandpass', 3200, 2600, 3, 0.03, 0.4, i * 0.52); } }], // v3.36: the rebels' pipe, three times
  rifle:    [0, 2, 0.07, 0, v => hiss(v, 'bandpass', 2400, 1600, 1.2, 0.05, 0.5)],
  gatling:  [0, 2, 0.12, 0, v => { hiss(v, 'bandpass', 1800, 1300, 1.4, 0.045, 0.5); hiss(v, 'bandpass', 1800, 1300, 1.4, 0.045, 0.45, 0.08); }],
  hydra:    [0, 2, 0.12, 0, v => { hiss(v, 'bandpass', 2200, 1500, 1.4, 0.04, 0.45); hiss(v, 'bandpass', 2200, 1500, 1.4, 0.04, 0.4, 0.07); }],
  flame:    [0, 2, 0.24, 0, v => { hiss(v, 'lowpass', 1400, 500, 0.9, 0.26, 0.55); }],
  bomb:     [0, 2, 0.6, 0, v => { tone(v, 'sine', 1300, 380, 0.7, 0.22); }], // a falling whistle (v2.15)
  flak:     [0, 2, 0.1, 0, v => { tone(v, 'triangle', 520, 300, 0.05, 0.35); tone(v, 'triangle', 520, 300, 0.05, 0.3, 0.06); }],
  rail:     [1, 2, 0.1, 0, v => { hiss(v, 'highpass', 3000, 3000, 0.7, 0.06, 0.5); tone(v, 'sine', 1500, 350, 0.18, 0.25); }],
  rocket:   [1, 2, 0.08, 0, v => hiss(v, 'bandpass', 600, 2400, 1.5, 0.3, 0.45)],
  missile:  [0, 2, 0.1, 0, v => hiss(v, 'bandpass', 900, 2600, 1.5, 0.14, 0.4)],
  cannon:   [1, 2, 0.08, 0, v => { tone(v, 'sine', 110, 45, 0.3, 0.9); hiss(v, 'lowpass', 900, 300, 0.7, 0.18, 0.5); }],
  siege:    [1, 1, 0.15, 0, v => { tone(v, 'sine', 90, 35, 0.35, 0.9); tone(v, 'sine', 90, 35, 0.35, 0.8, 0.07); hiss(v, 'lowpass', 700, 200, 0.7, 0.25, 0.5); tone(v, 'square', 140, 120, 0.08, 0.06); }],
  shell:    [1, 2, 0.15, 0, v => { tone(v, 'sine', 70, 35, 0.35, 0.9); hiss(v, 'lowpass', 500, 200, 0.7, 0.25, 0.5); }],
  whistle:  [0, 1, 0.3, 0, v => tone(v, 'sine', 1500, 600, 0.7, 0.12)],
  warp:     [1, 2, 0.3, 0, v => { tone(v, 'sine', 300, 1200, 0.9, 0.12); tone(v, 'triangle', 600, 2400, 0.8, 0.05, 0.15); }], // a rising shimmer (v2.26)
  boom:     [1, 2, 0.06, 0, (v, s) => { const d = 0.25 + s / 80; hiss(v, 'lowpass', 400 + s * 20, 120, 0.7, d, 0.7); if (s > 28) tone(v, 'sine', 60, 30, d, 0.8); }],
  step:     [0, 1, 0.25, 0, v => { tone(v, 'sine', 55, 35, 0.16, 0.7); hiss(v, 'lowpass', 220, 150, 0.7, 0.1, 0.3); }],
  collapse: [2, 1, 0.3, 0, v => { hiss(v, 'lowpass', 320, 90, 0.7, 1.2, 0.8); tone(v, 'sine', 45, 25, 1, 0.8); }],
  hqgun:    [1, 1, 0.2, 0, v => { const o = tone(v, 'sawtooth', 220, 60, 0.28, 0.25); tone(v, 'sine', 90, 40, 0.2, 0.6); return o; }],
  built:    [2, 1, 0.3, 1, v => { tone(v, 'triangle', 660, 660, 0.12, 0.5); tone(v, 'triangle', 990, 990, 0.16, 0.5, 0.1); }],
  upgrade:  [2, 1, 0.3, 1, v => { [523, 659, 784].forEach((f, i) => tone(v, 'triangle', f, f, 0.14, 0.45, i * 0.09)); }],
  trained:  [2, 1, 0.25, 1, v => tone(v, 'sine', 880, 880, 0.07, 0.3)],
  node:     [2, 1, 0.5, 1, v => { tone(v, 'triangle', 523, 523, 0.45, 0.35); tone(v, 'triangle', 784, 784, 0.45, 0.3, 0.05); }],
  alarm:    [2, 1, 1, 1, v => { [700, 520, 700, 520].forEach((f, i) => tone(v, 'triangle', f, f, 0.13, 0.4, i * 0.15)); }],
  ping:     [2, 1, 1, 1, v => { tone(v, 'sine', 1200, 1200, 0.35, 0.3); tone(v, 'sine', 1200, 1200, 0.25, 0.12, 0.18); }],
  victory:  [2, 1, 2, 1, v => { [523, 659, 784, 1047].forEach((f, i) => tone(v, 'triangle', f, f, i === 3 ? 0.6 : 0.16, 0.5, i * 0.14)); }],
  shieldUp: [1, 1, 0.5, 0, v => { tone(v, 'sine', 300, 900, 0.35, 0.3); tone(v, 'triangle', 600, 1200, 0.3, 0.12, 0.05); }],
  pulse:    [1, 1, 0.5, 0, v => { [392, 523, 659].forEach((f, i) => tone(v, 'sine', f, f * 1.01, 0.6, 0.22, i * 0.06)); }],
  uplink:   [2, 1, 1, 1, v => { tone(v, 'square', 220, 880, 0.5, 0.08); tone(v, 'sine', 440, 1760, 0.5, 0.15, 0.05); }],
  siren:    [2, 1, 1.5, 1, v => { tone(v, 'sawtooth', 600, 900, 0.35, 0.12); tone(v, 'sawtooth', 900, 600, 0.35, 0.12, 0.35); tone(v, 'sawtooth', 600, 900, 0.35, 0.12, 0.7); }],
  orbital:  [2, 2, 0.3, 0, v => { hiss(v, 'highpass', 2500, 800, 0.7, 0.12, 0.6); tone(v, 'sine', 80, 26, 1.1, 1); hiss(v, 'lowpass', 900, 80, 0.7, 1.3, 0.9); }],
  rumble:   [2, 1, 3, 1, v => { hiss(v, 'lowpass', 160, 60, 0.7, 1.5, 0.9); tone(v, 'sine', 42, 30, 1.5, 0.7); }],
  shatter:  [1, 1, 0.6, 0, v => { hiss(v, 'highpass', 4200, 2200, 1.3, 0.5, 0.45); [1760, 1320, 990].forEach((f, i) => tone(v, 'triangle', f, f * 0.7, 0.25, 0.12, i * 0.07)); }], // a Phase Beacon bubble collapses (v2.34)
  meteor:   [1, 1, 0.7, 0, v => { hiss(v, 'bandpass', 2400, 500, 1.2, 0.35, 0.35); tone(v, 'sine', 70, 35, 0.35, 0.6, 0.3); }],
  defeat:   [2, 1, 2, 1, v => { [440, 349, 294, 220].forEach((f, i) => tone(v, 'triangle', f, f, i === 3 ? 0.7 : 0.22, 0.45, i * 0.2)); }],
  // The Mars rebels (v3.33): a single rifle crack, a light machine gun, glass and a whoosh, a tractor engine, a pipe and the plow
  rbrifle:  [0, 2, 0.06, 0, v => { hiss(v, 'highpass', 2600, 1400, 0.8, 0.04, 0.6); hiss(v, 'bandpass', 900, 350, 0.9, 0.16, 0.35, 0.015); }],
  rbmg:     [0, 2, 0.14, 0, v => { for (let i = 0; i < 3; i++) hiss(v, 'bandpass', 1500, 1000, 1.3, 0.035, 0.45, i * 0.07); }],
  rbbottle: [0, 1, 0.2, 0, v => hiss(v, 'bandpass', 500, 1100, 1.2, 0.16, 0.25)],
  rbglass:  [1, 2, 0.1, 0, v => { hiss(v, 'highpass', 4600, 2800, 1.4, 0.14, 0.45); [2300, 1750].forEach((f, i) => tone(v, 'triangle', f, f * 0.8, 0.08, 0.14, i * 0.04)); hiss(v, 'lowpass', 300, 1100, 0.8, 0.5, 0.55, 0.07); }],
  rbpipe:   [0, 2, 0.12, 0, v => { hiss(v, 'lowpass', 700, 250, 1, 0.07, 0.5); tone(v, 'triangle', 620, 540, 0.06, 0.16); }],
  rbram:    [1, 2, 0.2, 0, v => { tone(v, 'sine', 95, 40, 0.25, 0.8); hiss(v, 'bandpass', 700, 250, 1.1, 0.22, 0.5); tone(v, 'triangle', 310, 250, 0.16, 0.14); }],
  rbengine: [0, 1, 0.5, 0, v => { for (let i = 0; i < 4; i++) { tone(v, 'sine', 78, 48, 0.09, 0.45, i * 0.14); hiss(v, 'lowpass', 260, 130, 0.9, 0.07, 0.3, i * 0.14); } }],
  // Bloomhost (v2.36)
  acid:     [0, 2, 0.12, 0, v => { hiss(v, 'bandpass', 1100, 420, 2.2, 0.09, 0.55); tone(v, 'sine', 320, 140, 0.08, 0.3); }], // a wet spit
  bile:     [1, 2, 0.15, 0, v => { hiss(v, 'bandpass', 800, 260, 2, 0.16, 0.6); tone(v, 'sine', 210, 80, 0.14, 0.45); }],
  ruin:     [1, 2, 0.18, 0, v => { hiss(v, 'lowpass', 700, 180, 1.2, 0.22, 0.6); tone(v, 'sine', 140, 50, 0.2, 0.7); }],
  glob:     [1, 2, 0.2, 0, v => { hiss(v, 'bandpass', 600, 200, 2, 0.2, 0.55); tone(v, 'sine', 170, 60, 0.18, 0.55); }],
  crush:    [1, 1, 0.4, 0, v => { tone(v, 'sine', 90, 32, 0.4, 0.85); hiss(v, 'lowpass', 500, 120, 0.9, 0.35, 0.6); }], // a sac bursts
  lob:      [1, 2, 0.2, 0, v => { tone(v, 'sine', 120, 45, 0.22, 0.75); hiss(v, 'bandpass', 500, 200, 1.6, 0.18, 0.5); }], // an organic thump
  spine:    [0, 2, 0.1, 0, v => { chitter(v, 3200, 2, 0.03, 0.55); hiss(v, 'bandpass', 900, 500, 2, 0.05, 0.3); }],
  hqspine:  [1, 1, 0.2, 0, v => { chitter(v, 2900, 3, 0.035, 0.6); tone(v, 'sine', 130, 50, 0.22, 0.7); hiss(v, 'bandpass', 700, 250, 2, 0.15, 0.45); }],
  splat:    [0, 2, 0.1, 0, v => { hiss(v, 'bandpass', 700, 240, 2.4, 0.12, 0.6); tone(v, 'sine', 230, 90, 0.1, 0.35); }], // a wet squelch on impact
  claw:     [0, 2, 0.1, 0, v => chitter(v, 3600, 3, 0.025, 0.5)],
  talon:    [0, 2, 0.1, 0, v => chitter(v, 3400, 2, 0.03, 0.5)],
  needle:   [0, 2, 0.1, 0, v => chitter(v, 4200, 2, 0.022, 0.45)],
  rend:     [0, 2, 0.1, 0, v => { chitter(v, 3000, 2, 0.03, 0.45); hiss(v, 'bandpass', 900, 400, 2, 0.07, 0.4); }],
  slam:     [1, 2, 0.15, 0, v => { tone(v, 'sine', 95, 40, 0.18, 0.8); hiss(v, 'lowpass', 400, 150, 0.8, 0.12, 0.45); }],
  maul:     [1, 2, 0.12, 0, v => { tone(v, 'sine', 110, 45, 0.15, 0.7); hiss(v, 'bandpass', 700, 300, 1.6, 0.1, 0.45); }],
  gore:     [1, 2, 0.12, 0, v => { tone(v, 'sine', 100, 42, 0.16, 0.75); chitter(v, 2600, 2, 0.03, 0.35, 0.03); }],
  // Axiarchs (v2.36)
  bolt:     [0, 2, 0.1, 0, v => { tone(v, 'square', 1900, 420, 0.07, 0.18); tone(v, 'sine', 2600, 1200, 0.09, 0.3); }], // a zap
  phase:    [0, 2, 0.1, 0, v => { tone(v, 'sawtooth', 1400, 300, 0.08, 0.16); tone(v, 'sine', 900, 1800, 0.08, 0.25); }],
  prism:    [0, 2, 0.1, 0, v => { tone(v, 'sine', 3200, 1600, 0.06, 0.3); tone(v, 'triangle', 2400, 2400, 0.05, 0.15, 0.02); }],
  astral:   [1, 2, 0.2, 0, v => { tone(v, 'sine', 3400, 260, 0.3, 0.45); hiss(v, 'highpass', 4000, 2500, 0.8, 0.12, 0.3); tone(v, 'square', 600, 150, 0.12, 0.08); }],
  pulse:    [1, 2, 0.15, 0, v => { tone(v, 'sine', 620, 180, 0.2, 0.55); tone(v, 'triangle', 1240, 360, 0.12, 0.2); }], // the Bastion's pulse
  grav:     [1, 2, 0.15, 0, v => { hum(v, 'sine', 160, 0.22, 0.6, 22, 30); tone(v, 'sine', 900, 300, 0.1, 0.2); }],
  breaker:  [1, 2, 0.2, 0, v => { hum(v, 'sawtooth', 120, 0.25, 0.25, 18, 25); tone(v, 'sine', 240, 60, 0.25, 0.6); }],
  rift:     [1, 2, 0.2, 0, v => { tone(v, 'sine', 300, 90, 0.3, 0.6); hum(v, 'triangle', 600, 0.2, 0.2, 14, 60); }],
  void:     [1, 1, 0.3, 0, v => { hum(v, 'sine', 70, 0.45, 0.75, 6, 8); tone(v, 'triangle', 280, 140, 0.3, 0.2); }], // a deep hum
  sovereign:[1, 1, 0.4, 0, v => { hum(v, 'sine', 55, 0.6, 0.85, 5, 7); tone(v, 'sine', 1200, 300, 0.35, 0.25); }],
  storm:    [1, 2, 0.15, 0, v => { hiss(v, 'highpass', 5000, 3000, 1, 0.1, 0.4); tone(v, 'square', 1600, 500, 0.08, 0.15); }], // crackle
  lance:    [1, 2, 0.15, 0, v => { tone(v, 'sawtooth', 1200, 500, 0.12, 0.2); hum(v, 'sine', 440, 0.18, 0.35, 30, 20); }],
  horizon:  [1, 2, 0.25, 0, v => { tone(v, 'sawtooth', 900, 200, 0.25, 0.25); hum(v, 'sine', 220, 0.35, 0.5, 18, 15); }],
  hqbeam:   [1, 1, 0.2, 0, v => { hum(v, 'sawtooth', 110, 0.36, 0.3, 9, 6); tone(v, 'sine', 880, 1760, 0.2, 0.3); tone(v, 'sine', 1760, 600, 0.3, 0.25, 0.08); }], // the Axis lance: a hum and a zap
  blade:    [0, 2, 0.1, 0, v => { tone(v, 'sine', 2400, 900, 0.06, 0.3); hiss(v, 'highpass', 3500, 3500, 1, 0.04, 0.25); }],
  riftblade:[0, 2, 0.1, 0, v => { tone(v, 'triangle', 1800, 500, 0.08, 0.3); hum(v, 'sine', 500, 0.08, 0.2, 40, 60); }],
  parallax: [0, 2, 0.1, 0, v => { tone(v, 'sine', 500, 2400, 0.07, 0.3); tone(v, 'sine', 2400, 700, 0.07, 0.25, 0.06); }],
  phaseOut: [1, 1, 0.3, 0, v => { tone(v, 'sine', 1800, 300, 0.25, 0.3); hum(v, 'triangle', 700, 0.2, 0.15, 30, 200); }], // a Wraithwing phases out (v2.37)
  blink:    [0, 2, 0.2, 0, v => { tone(v, 'sine', 400, 2200, 0.1, 0.3); tone(v, 'sine', 2200, 900, 0.08, 0.2, 0.08); }],  // a Riftstalker steps away (v2.37)
  devour:   [0, 1, 0.3, 0, v => { hiss(v, 'bandpass', 500, 900, 2, 0.25, 0.4); tone(v, 'sine', 140, 220, 0.25, 0.4); }],  // a Worldrender feeds (v2.37)
  siegeLock:[1, 1, 0.3, 0, v => { hiss(v, 'highpass', 2500, 1200, 0.8, 0.35, 0.35); tone(v, 'square', 90, 60, 0.08, 0.3, 0.3); tone(v, 'sine', 60, 40, 0.25, 0.7, 0.32); }], // hydraulics and a clank (v2.37)
  shieldPing: [0, 1, 0.15, 0, v => { tone(v, 'sine', 1600, 1600, 0.12, 0.3); tone(v, 'sine', 2400, 2350, 0.1, 0.15, 0.02); }], // a shield takes a hit
};
const SFX_FAC = { // which sounds belong to which faction's weapons, for loudness matching (sndLevel)
  lastfist: ['rifle', 'gatling', 'hydra', 'flame', 'bomb', 'flak', 'rail', 'rocket', 'missile', 'cannon', 'siege', 'shell', 'hqgun'],
  bloomhost: ['devour', 'acid', 'bile', 'ruin', 'glob', 'crush', 'lob', 'spine', 'hqspine', 'splat', 'claw', 'talon', 'needle', 'rend', 'slam', 'maul', 'gore'],
  axiarchs: ['phaseOut', 'blink', 'bolt', 'phase', 'prism', 'astral', 'pulse', 'grav', 'breaker', 'rift', 'void', 'sovereign', 'storm', 'lance', 'horizon', 'hqbeam', 'blade', 'riftblade', 'parallax', 'shieldPing'],
};
// Loudness matching (v2.36): once the sounds are baked, each Bloomhost and Axiarch weapon sound gets a gain that brings its
// loudness (RMS) to the Last Fist average for its priority. Last Fist's own sounds are left as they were. Kept within
// 0.4-2.5× so a quiet click isn't blown up into a bang.
function sndLevel() {
  const rms = n => { const b = SND.bufs[n]; if (!b) return 0; const d = b.getChannelData(0); let q = 0; for (let i = 0; i < d.length; i++) q += d[i] * d[i]; return Math.sqrt(q / Math.max(1, d.length)); };
  const ref = {};
  for (const n of SFX_FAC.lastfist) { const r = rms(n), pr = SFX[n][0]; if (r > 0) (ref[pr] || (ref[pr] = [])).push(r); }
  for (const f of ['bloomhost', 'axiarchs']) for (const n of SFX_FAC[f]) {
    const r = rms(n), L = ref[SFX[n][0]] || ref[0]; if (!r || !L) continue;
    SND.gain[n] = clamp(L.reduce((a, b) => a + b, 0) / L.length / r, 0.4, 2.5);
  }
}
const SND_VOL = { 0: 0.22, 1: 0.32, 2: 0.4 };
// v2.36: with every faction's weapons now audible, weapon sounds (priorities 0 and 1) share a budget of starts per second
// (a token bucket), by effect quality level (low, medium, full): at full, about what v2.35 played per second in a full
// battle; a slow phone that steps its effects down also plays fewer weapon sounds
const SND_RATE = { per: [6, 11, 16], burst: 4 };
function sndPlay(name, x, size) {
  const r = SFX[name], ctx = SND.ctx;
  if (!r || !AUD.sfxOn || !AUD.sfx || !AUD.master || !ctx || ctx.state !== 'running') return false; // v3.02: Sound Effects Off (or at 0) plays nothing
  const [pri, cap, gap, global, fn] = r, now = ctx.currentTime;
  let vol = SND_VOL[pri] * (SND.gain[name] || 1), pan = 0; // v2.36: matched loudness (sndLevel)
  if (!global) { // position: pan across the screen, fade at the edges, silent off screen
    const off = (x - cam.x) / (V.cw / 2 / V.S || 1);
    if (Math.abs(off) > 1.15) return false;
    vol *= 1 - 0.6 * clamp((Math.abs(off) - 0.8) / 0.35, 0, 1); pan = clamp(off * 0.6, -0.8, 0.8);
  }
  if (pri < 2) { SND.tok = Math.min(SND_RATE.burst, SND.tok + (now - SND.tokT) * SND_RATE.per[VFX.q]); SND.tokT = now; }
  if (now - (SND.last[name] ?? -9) < gap || (SND.per[name] || 0) >= cap || SND.voices >= SND_ROOM[VFX.q][pri] || (pri < 2 && SND.tok < 1)) { SND.dropped++; return false; }
  if (pri < 2) SND.tok--;
  SND.last[name] = now; SND.per[name] = (SND.per[name] || 0) + 1; SND.voices++; SND.played++;
  const v = voice(ctx, now + 0.005, vol, pan), buf = SND.bufs[name === 'boom' ? `boom:${size < 20 ? 12 : size < 40 ? 30 : 50}` : name];
  if (buf) { // the usual path: play the baked buffer, a little detuned so repeats don't sound identical
    const src = ctx.createBufferSource(), rate = pri === 0 ? 0.94 + SND.rnd() * 0.12 : 0.97 + SND.rnd() * 0.06;
    src.buffer = buf; src.playbackRate.value = rate; src.connect(v.out); src.start(v.t);
    v.nodes.push(src); v.last = src; v.end = v.t + buf.duration / rate;
  } else fn(v, size || 0);
  SND.live += v.nodes.length;
  const done = () => { // every node of the voice is disconnected when it ends
    if (v.ended) return; v.ended = true;
    for (const n of v.nodes) { try { n.disconnect(); } catch (e) {} }
    SND.live -= v.nodes.length; SND.voices--; SND.per[name]--;
  };
  if (v.last) v.last.onended = done; else done();
  v.done = done; SND.live_v.push(v); // swept below in case 'ended' never arrives
  return true;
}

// Match history (v2.51, Phase 0 item 4): a compact summary of each finished match (statsSummary), newest last, at most
// HISTORY_MAX. Spectated AI-vs-AI matches and the tutorial are not recorded. Every access in try/catch: without storage
// nothing is remembered and nothing breaks.
const HISTORY_KEY = 'extinctionEvent.history', HISTORY_MAX = 50;
function loadHistory() { try { const a = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
function saveHistory(g) {
  try {
    if (!g || !g.over || g.tut || g.auto || g.histSaved) return;
    g.histSaved = true;
    const sm = statsSummary(g, { at: Date.now() }); if (!sm) return;
    const a = loadHistory(); a.push(sm); while (a.length > HISTORY_MAX) a.shift();
    localStorage.setItem(HISTORY_KEY, JSON.stringify(a));
  } catch (e) {}
}

