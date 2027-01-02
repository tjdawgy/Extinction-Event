/* ---------- Campaign mission 2 on the screen (v3.36) ----------
   The battle's rules are src/sim/mission2.js, its drawing src/render/mission2.js. Here: how it starts out of the last picture of "They're
   Here" and goes back to the Campaign screen (both in ground-assault/, in the frame GA of src/ui/menus.js), its own save, the radio lines,
   the quiet ending and the drill. Messages from the frame: {ga:'battle', mode:'new'|'continue'}: the battle is made ready behind the frame,
   which then fades away. The Campaign screen reads two things from localStorage: M2_SAVE (Continue) and ga-camp's m2.done (the check mark).
   Everything that only tells the story runs on real seconds (M2V), and what has been said is kept in g.m2.said, saved with the battle. */
UNIT_TIPS.rbbarn = ['Infantry in the open: two rifles on its roof', 'Everyone you have; Tanks most of all'];
UNIT_TIPS.rbpost = ['Infantry in the open', 'Tanks, a group of Marines'];
const M2_SAVE = 'extinctionEvent.mission2';
const M2_ORDER = ['Rebel farm. Two hours north.', 'They have water the Czar doesn\'t own.', 'About 200 armed. Destroy them. Shut off the water.']; // v3.44: the Order (src/ui/order.js)
const M2V = { sheet: null, ord: 0, prep: null, intro: 0, it: 0, hold: 1, move: 1.7, fade: 800, q: [], cur: null, cd: 0, wt: 0, ct: 0, cam: null, left: false, amb: null, bar: null };
const M2L = { // word for word, each once: [speaker, line, seconds]; no speaker: nothing is said
  tractor: [['Petrov', 'That\'s a tractor.', 3]],
  field: [['Soldier', 'They\'re growing tomatoes up here.', 3.2], ['Dunn', 'Any good?', 2], ['', '', 3], ['Soldier', 'Yeah.', 2.4]],
  run: [['Petrov', 'They\'re not running.', 2.6]], // v3.44
  drill: [['Soldier', 'That\'s a drill.', 2.8], ['Dunn', 'They found ice.', 3], ['Soldier', 'That allowed?', 2.2], ['Dunn', 'No.', 2]],
  end: [['Dravec', 'Cap it.', 3]],
};
document.body.insertAdjacentHTML('beforeend', '<div id="m2r" class="hide" aria-live="polite"></div><button id="m2c" class="hide">Cap the drill</button><div id="m2bk" class="hide"></div><div id="m2o" class="hide"></div><button id="m2t" class="hide">Tap your Barracks to upgrade it. Specialists unlock Heavies.</button>');
/* ---------- v3.41: the one upgrade, and what he is to do now ---------- */
const M2LKI = '<svg class="lk" viewBox="0 0 10 12" aria-hidden="true"><path d="M2.6 5V3.4a2.4 2.4 0 0 1 4.8 0V5" fill="none" stroke="currentColor" stroke-width="1.5"/><rect x="1" y="5" width="8" height="6.4" rx="1.2" fill="currentColor"/></svg>', M2LKT = `${M2LKI}Locked in this mission`;
const m2PickHTML = (k, Q, no) => no ? `<b>${k} · ${Q.name}</b><em>T2</em>${Q.steps[2].short}<br><em>T3</em>${Q.steps[3].short}<br>${M2LKT}` : `<b>${k} · ${Q.name}</b><em>T2</em>${Q.steps[2].short}<br><span class="m2lk"><em>T3</em>${Q.steps[3].short} ${M2LKI}<br>Locked in this mission</span>`;
const m2SpecTxt = () => { const n = BD('lastfist', 'barracks').up[2]; return `A Barracks upgraded to T2 with the Specialists path trains Heavies (${n.c} credits, ${n.e} energy, ${n.time} s).`; };
const m2Bars = () => game.ents.filter(e => e.kind === 'b' && e.side === myS() && e.type === 'barracks' && e.hp > 0);
function m2ToBar(el) { // from the locked Heavy or the tip: a Barracks' panel, the camera on it if it is out of view
  const B = m2Bars(), b = B.find(b => b.built && b.tier === 1 && !b.upgrading) || B.find(b => b.upgrading) || B[0]; if (!b) { toast('Build a Barracks first', 'bad'); if (el) shake(el); return; }
  if (Math.abs(b.u - cam.x) * V.S > V.cw / 2 - 70) camJump(b.u); openPanel(b); refreshUI(true);
}
function m2Goals() { const k = M2V.intro || game.over ? 0 : m2Goal(game); setText($('m2o'), M2GOAL[k]); $('m2o').classList.toggle('hide', !k); } // the line under the top bar
// The tip: when he can first pay for it and 30 s have passed; once more 90 s later if he still hasn't; then never again (g.m2.tip, saved). The arrow goes with his first look at a Barracks' panel
const M2TIP = { at: 30, again: 90, show: 9 };
function m2Tip() {
  const g = game, T = g.m2.tip, n = BD('lastfist', 'barracks').up[2], res = g.sides[myS()].res, B = m2Bars(), b = B.find(b => b.built && b.tier === 1 && !b.upgrading), done = !b || B.some(b => b.tier > 1 || b.upgrading), mine = !!(sel && sel.type === 'barracks');
  if (!done && g.t >= M2TIP.at && (T.n === 0 ? res.c >= n.c && res.e >= n.e : T.n === 1 && g.t - T.t >= M2TIP.again)) { T.n++; T.t = g.t; T.b = 1; }
  if (mine || done) T.b = 0;
  M2V.bar = T.b ? b : null; $('m2t').classList.toggle('hide', !(T.n && !done && !mine && g.t - T.t < M2TIP.show && T.b));
}
$('m2t').addEventListener('click', () => { if (game && game.m2 && !paused) m2ToBar(); });
function m2Save() { // never the save of a normal match (SAVE_KEY)
  const g = game; if (!g || !g.m2) return;
  if (g.over || g.m2.cap) { m2Clr(); return; }
  try { localStorage.setItem(M2_SAVE, serialize(g, { camX: cam.x, speed, nk: nodeKnown(g) })); } catch (e) {}
}
const m2Clr = () => { try { localStorage.removeItem(M2_SAVE); } catch (e) {} };
function m2Done() { try { const o = JSON.parse(localStorage.getItem('ga-camp') || '{}') || {}; (o.m2 = o.m2 || {}).done = 1; localStorage.setItem('ga-camp', JSON.stringify(o)); } catch (e) {} }
function m2Off() { // everything of the mission off the screen (menuReset)
  VOX.stop(); document.body.classList.remove('m2', 'm2in'); for (const k of ['m2r', 'm2c', 'm2bk', 'm2o', 'm2t']) $(k).classList.add('hide');
  if (M2V.sheet) M2V.sheet.off();
  Object.assign(M2V, { sheet: null, ord: 0, prep: null, intro: 0, it: 0, q: [], cur: null, wt: 0, ct: 0, cam: null, left: false, bar: null }); m2Amb(0);
}
// how: 'new' (the wide view first), 'again' (at once), 'continue' (the saved battle; a new one if there is none)
function m2Start(how) {
  tutOff(); trOff(); m2Off(); VOX.load(VOX.keys('m2-rts')); document.body.classList.remove('spectate', 'ext-on'); clearTimeout(endTimer); endTimer = null;
  let g = null;
  if (how === 'continue') { try { g = deserialize(localStorage.getItem(M2_SAVE)); } catch (e) { g = null; } if (!g || !g.m2 || g.m2.v !== M2.v) { g = null; how = 'new'; m2Clr(); } } // v3.39: a battle saved by an older version starts anew
  if (!g) { g = m2Game(Math.floor(Math.random() * 2 ** 31)); g.tc = ['oath', 'reb']; }
  game = g; setTeams(g.tc); document.body.classList.add('m2');
  buildAbil(); ctlStart(); hideCountdown(); camTouched = false; applyZoom(1); resize(); closePanel(); hideInfo(); endAim(); simAcc = 0;
  speed = (g.extra && g.extra.speed) || 1; $('bSpeed').textContent = speed + '×';
  running = true; paused = false; tab = 'build';
  for (const x of document.querySelectorAll('.tabs button')) x.classList.toggle('on', x.dataset.tab === 'build');
  if (g.extra && typeof g.extra.camX === 'number') { cam.x = g.extra.camX; cam.vx = 0; clampCam(); } else homeCamera();
  if (how === 'new') { M2V.intro = 1; M2V.ord = 1; document.body.classList.add('m2in'); introCamera(0); }
  hideOverlay(); buildCards(); refreshUI(true); saveGame(); last = performance.now(); musicTick();
}
// From the frame: made ready and drawn behind its last picture, then the frame fades away (nothing black, no menu in between)
function m2Enter(mode) {
  if (!GA.el || !GA.open || GA.battle) return;
  GA.battle = true; GA.match = false; gaLoadOff(); const f = GA.el;
  m2Start(mode === 'continue' ? 'continue' : 'new');
  setTimeout(() => { if (GA.el !== f) return; f.style.transition = `opacity ${M2V.fade}ms linear`; f.style.opacity = '0'; f.style.pointerEvents = 'none'; setTimeout(() => { if (GA.el === f) gaDrop(); }, M2V.fade + 60); }, 450);
}
function m2Leave(white) { // back to the Campaign screen; the main menu only lies under it. white (v3.44): its closing scene first
  M2V.left = true; showStart(); gaOpen(white === true ? 'white' : 'campaign'); if (white === true) GA.match = true; musicTick();
}
const m2Pre = () => { if (!GA.el && game && game.m2 && !document.hidden) gaMake('?preload'); }; // the Campaign screen made ready early: it is there at once
function m2Pause() {
  if (M2V.ord === 2) { paused = false; return; } // the Order is up: everything waits for his tap anyway
  overlay(`<h1>Paused</h1><p>Keeping Order</p><div class="row"><button class="big" id="bRes">Resume</button><button class="ghost" id="bOrd">Order</button><button class="ghost" id="bRe">Start over</button><button class="ghost" id="bM2Back">Back</button><button class="ghost" id="bSettings">Settings</button></div><p class="sub">Back saves the battle. Continue it from the Campaign screen.</p>`);
  wireSettings(() => pauseGame());
  $('bRes').addEventListener('click', () => { paused = false; hideOverlay(); });
  $('bOrd').addEventListener('click', () => orderUp(M2_ORDER, { label: 'Back' }));
  $('bRe').addEventListener('click', () => m2Start('new')); // v3.44: with the wide view and the Order, as from the Campaign screen
  $('bM2Back').addEventListener('click', m2Leave);
  setTimeout(() => { if (paused && $('bM2Back')) m2Pre(); }, 700);
}
function m2Lost() {
  VOX.stop(); m2Clr(); m2Pre(); closePanel(); hideInfo(); endAim(); $('m2r').classList.add('hide');
  overlay('<h1>The HQ is lost</h1><div class="row"><button class="big" id="bM2Again">Try again</button><button class="ghost" id="bM2Back">Back</button></div>');
  $('bM2Again').addEventListener('click', () => m2Start('again')); $('bM2Back').addEventListener('click', m2Leave);
}
const m2Quiet = () => !!(game && game.m2 && game.m2.won); // no music from the last death on (musicTick)
function m2Say(k) { const S = game.m2.said; if (S[k]) return; S[k] = 1; M2V.q.push(...M2L[k]); }
function m2Talk(dt) { // one line at a time
  if (M2V.cur && (M2V.cd -= dt) <= 0) { M2V.cur = null; $('m2r').classList.add('hide'); M2V.cd = 0.35; return; }
  if (!M2V.cur && (M2V.cd -= dt) <= 0 && M2V.q.length) { const [who, txt, s] = M2V.cur = M2V.q.shift(); M2V.cd = s; if (who) { M2V.cd = Math.max(s, VOX.play(`${who}|${txt}`) + 0.05); /* v3.43: its radio sound, always shorter than the line stands */ setHTML($('m2r'), `<b>${who}:</b> ${txt}`); $('m2r').classList.remove('hide'); } }
  $('m2r').classList.toggle('up', !!(aim || wpt) || !$('aim').classList.contains('hide'));
}
// Not in the middle of the push: none of it left, and nobody of his hit for 4 s
const m2Calm = g => !g.m2.push || (!g.m2.q.length && !g.ents.some(e => e.hp > 0 && (e.side === 1 ? e.m2r === 1 : e.side === 0 && g.t - e.lastHurt < 4)));
const m2Beat = g => !!g.m2.push && !g.m2.q.length && !g.ents.some(e => e.side === 1 && e.hp > 0 && e.m2r === 1); // the push has come and nobody of it is left
// Every frame of a mission: the opening view, the lines, the end
function m2Tick(real) {
  const g = game, m = g.m2; if (M2V.left) return;
  if (g.over) VOX.stop(); else VOX.hold(!!paused); // v3.42
  if (M2V.intro && paused) return;
  if (M2V.intro) { // the wide view stands for M2V.hold s once the frame has gone, then moves to the base; the battle waits for it
    if (!GA.open && M2V.ord !== 2) M2V.it += real;
    if (M2V.ord === 1 && M2V.it >= M2V.hold) { M2V.ord = 2; M2V.it = M2V.hold; M2V.sheet = orderUp(M2_ORDER, { done() { M2V.ord = 0; M2V.sheet = null; last = performance.now(); } }); } // v3.44: the battle and the camera wait for his tap
    const k = clamp((M2V.it - M2V.hold) / M2V.move, 0, 1); introCamera(k); if (k > 0.75) document.body.classList.remove('m2in');
    if (k >= 1) { M2V.intro = 0; applyZoom(1); if (!camTouched) homeCamera(); toast('Keep your HQ standing. Take the fields.', 'ok'); }
    return;
  }
  if (m.barn.st && !m.said.barn) { m.said.barn = 1; if (onView(m.barn.u)) sfx('collapse', m.barn.u); }
  const live = running && !paused && !g.over; m2Amb(m.won && live ? 1 : 0);
  if (!live) return;
  // v3.44: once it is quiet, the closing scene "White" is made ready in the hidden frame (whitePrep in ground-assault/index.html), a few ms at a time
  if (m.won && M2V.wt > 1.5) { m2Pre(); if (GA.el && GA.ready && M2V.prep !== GA.el) { M2V.prep = GA.el; gaPost({ ga: 'prep' }); } }
  if (!m.won) {
    m2Tip();
    if (!m.said.tractor && g.ents.some(e => e.type === 'rbtractor' && e.hp > 0 && visibleTo(g, 0, e))) m2Say('tractor');
    if (!m.said.field) { const F = m.F.find(F => g.nodes[F.n].owner === 0); // the first field, when it is quiet there
      if (F && !g.ents.some(e => e.kind === 'u' && e.hp > 0 && (e.side === 1 ? Math.hypot(e.u - F.u, e.v - F.v) < 250 && visibleTo(g, 0, e) : Math.hypot(e.u - F.u, e.v - F.v) < 200 && g.t - e.lastHurt < 4))) m2Say('field'); }
    if (!m.said.run && m2Beat(g) && g.ents.some(e => e.m2h && e.side === 1 && e.hp > 0 && visibleTo(g, 0, e))) m2Say('run'); // v3.44: the home guard, seen once the push is beaten; before the drill's lines
    if (!m.said.drill && m2Calm(g) && g.ents.some(e => e.side === 0 && e.kind === 'u' && e.hp > 0 && Math.hypot(e.u - M2A.drill[0], e.v - M2A.drill[1]) < sight8a(g, e.type))) m2Say('drill'); // v3.39
    m2Talk(real); return;
  }
  // the last one is dead, and the barn is down
  if (!M2V.wt) { M2V.wt = 1e-6; M2V.bar = null; $('m2t').classList.add('hide'); M2V.q = []; M2V.cur = null; M2V.cd = 0; VOX.stop(); $('m2r').classList.add('hide'); speed = 1; $('bSpeed').textContent = '1×'; $('alerts').textContent = ''; musicTick(); }
  M2V.wt += real;
  if (M2V.wt > 4 && !m.said.end) m2Say('end');
  m2Talk(real);
  const btn = $('m2c'), w = P(...M2A.drill);
  if (!m.cap && m.said.end && M2V.wt > 5.2 && !M2V.q.length) {
    if (btn.classList.contains('hide')) { btn.classList.remove('hide'); closePanel(); if (Math.abs(w.x - cam.x) * V.S > V.cw / 2 - 120) M2V.cam = w.x; }
    // v3.40: beside the drill (left of it; right, where the left has no room), level with its upper half, always whole on the screen
    const W = btn.offsetWidth, H = btn.offsetHeight, X = (w.x - cam.x) * V.S + V.cw / 2, gap = 16 * V.S, lo = 110, hi = V.cw - 58 - W, l = X - gap - W;
    const x = clamp(l >= lo ? l : X + gap, lo, hi), y = clamp((w.y - M2A.top * 0.75 - YB()) * V.S + V.A - H / 2, V.ft + 4, V.fb - H - 4); btn.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px)`;
  }
  if (M2V.cam !== null) { if (gest) M2V.cam = null; else { const d = M2V.cam - cam.x, was = cam.x; cam.x += d * Math.min(1, real * 2.4); cam.vx = 0; clampCam(); if (Math.abs(d) < 2 || was === cam.x) M2V.cam = null; } }
  if (m.cap) {
    M2V.ct += real; // the drill, then the rows stop over about 9 s, 3 s of silence, then black
    if (M2V.ct > 12.2) { const b = $('m2bk'); b.classList.remove('hide'); b.style.opacity = Math.min(1, (M2V.ct - 12.2) / 1.4); if (M2V.ct > 13.65) m2Leave(true); }
  }
}
$('m2c').addEventListener('click', () => { if (!game || !game.m2 || !m2Cap(game)) return; try { GA.el.contentWindow.gaTap(); } catch (e) {} /* v3.44: this tap also lets the scene's page make sound */ $('m2c').classList.add('hide'); M2V.ct = 0; m2Done(); m2Clr(); selClear(); closePanel(); });
// Wind, sprinklers and the drill's low hum, made here from the noise every other sound uses: on = 0 or 1, the sprinklers quieter with every row that stops
function m2Amb(on) {
  const A = M2V.amb, c = SND.ctx; if (!A && (!on || !c || !SND.noise)) return;
  try {
    if (!A) {
      const mk = (type, f, q, rate) => { const s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = SND.noise; s.loop = true; s.playbackRate.value = rate; b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.value = 0; s.connect(b); b.connect(g); g.connect(SND.master); s.start(); return { s, b, g }; };
      const lfo = (f, d, to) => { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = f; g.gain.value = d; o.connect(g); g.connect(to); o.start(); return o; };
      const wind = mk('lowpass', 340, 0.6, 0.55), spr = mk('bandpass', 5200, 1.1, 1), beat = c.createGain(); spr.g.disconnect(); beat.gain.value = 0.55; spr.g.connect(beat); beat.connect(SND.master);
      const hum = { s: c.createOscillator(), b: c.createBiquadFilter(), g: c.createGain() }; hum.s.type = 'sawtooth'; hum.s.frequency.value = 46; hum.b.type = 'lowpass'; hum.b.frequency.value = 190; hum.g.gain.value = 0; hum.s.connect(hum.b); hum.b.connect(hum.g); hum.g.connect(SND.master); hum.s.start();
      M2V.amb = { wind, spr, hum, osc: [lfo(0.13, 130, wind.b.frequency), lfo(4.6, 0.45, beat.gain)] }; return;
    }
    const m = game && game.m2, rows = M2A.rows.length; let wet = 0; if (m) for (let r = 0; r < rows; r++) wet += 1 - m2Dry(game, r);
    const t = c.currentTime, tr = m ? m2Spin(game) : 0; A.hum.g.gain.setTargetAtTime(on * 0.085 * tr, t, 0.25); A.hum.s.frequency.setTargetAtTime(18 + 28 * tr, t, 0.2); /* it slows, drops and is gone */ A.wind.g.gain.setTargetAtTime(on * 0.34 * (m && m.cap ? 0.25 + 0.75 * wet / rows : 1) * (M2V.ct > 9.4 ? 0 : 1), t, 0.4); A.spr.g.gain.setTargetAtTime(on * 0.2 * wet / rows, t, 0.15);
    if (!on && !(game && game.m2)) { M2V.amb = null; setTimeout(() => { for (const s of [A.wind.s, A.spr.s, A.hum.s, ...A.osc]) try { s.stop(); } catch (e) {} A.wind.g.disconnect(); A.spr.g.disconnect(); A.hum.g.disconnect(); }, 1500); }
  } catch (e) {}
}
// v3.39: a tap on the barn's whole body (a unit's tap area is only CT.hitPx wide) or on a watch post. Units selected: they attack it (the barn is drawn
// even out of sight: then they attack their way to it); nothing selected: its info card.
function m2Tap(x, y, live) {
  const at = e => { const w = P(e.u, e.v), b = e.type === 'rbbarn' ? [66, 92] : [20, 66], X = (w.x - cam.x) * V.S + V.cw / 2, Y = (w.y - YB()) * V.S + V.A; return Math.abs(x - X) <= b[0] * V.S && y <= Y + 6 && y >= Y - b[1] * V.S; };
  const e = game.ents.find(e => (e.type === 'rbbarn' || (!live && e.type === 'rbpost')) && e.hp > 0 && (e.type === 'rbbarn' || visibleTo(game, myS(), e)) && at(e));
  if (!e) return false;
  if (!live) showInfo('u', e.type); else if (visibleTo(game, myS(), e)) issue('target', e.id); else issueAtk(e.u - 90, e.v);
  return true;
}
