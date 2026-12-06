/* ---------- Batch 7f2 (v3.16): the free-aim Beam's taps and drags, the frame-rate readout, the stress test (docs/MAPS.md "7f2") ----------
   - The Purification Beam (a game with REWORK.b7f2): a tap on a spot you can see places the strip there, sweeping toward the enemy
     HQ; a drag from the spot sets the sweep's direction; a tap inside the strip confirms. Fog: "Can't target fog".
   - Show frame rate (Settings, off by default, FPS7_KEY): frames per second and milliseconds a frame in the corner during a match,
     from the frame loop's own timing (fps7Tick), refreshed 4 times a second.
   - Stress test (the Test Range's Setup): 200 units (100 a side, the three factions mixed) fight on Dust Basin for 30 s of real time
     at 1×, then a card shows the average and the worst frame rate (stress7f2; the map can be named, for the perf script). */
const FPS7_KEY = 'extinctionEvent.fps';
const FPS7 = { on: (() => { try { return localStorage.getItem(FPS7_KEY) === '1'; } catch (e) { return false; } })(), n: 0, sum: 0, work: 0, t: 0, el: null };
function fps7Set(on) { FPS7.on = !!on; try { localStorage.setItem(FPS7_KEY, on ? '1' : '0'); } catch (e) {} fps7Show(); }
function fps7Show() { const el = $('fps7'); if (el) el.classList.toggle('hide', !(FPS7.on && game && running && !game.over)); }
// Each frame: the time since the last frame (ms) and the time the frame took (ms)
function fps7Tick(dms, wms) {
  if (STRESS7.on) stress7Tick(dms);
  const show = FPS7.on && !!game && running && !(game && game.over);
  const el = $('fps7'); if (el.classList.contains('hide') === show) el.classList.toggle('hide', !show);
  if (!show || !(dms > 0) || dms > 1000) return;
  FPS7.n++; FPS7.sum += dms; FPS7.work += wms;
  const now = performance.now(); if (now - FPS7.t < 250) return;
  const ms = FPS7.sum / FPS7.n, wk = FPS7.work / FPS7.n; FPS7.t = now; FPS7.n = 0; FPS7.sum = 0; FPS7.work = 0;
  el.innerHTML = `<b>${Math.round(1000 / ms)}</b> fps <b>${ms.toFixed(1)}</b> ms<small>work ${wk.toFixed(1)} ms</small>`;
}
/* ---- the stress test ---- */
const STRESS7 = { on: false, t0: 0, dur: 30, f: [], map: 'dustbasin', res: null };
const STRESS7_AT = { dustbasin: [[200, -300], [560, -300]], classic: [[950, 0], [1350, 0]] }; // each side's spot (Dust Basin: the west home field)
function stress7f2(map = 'dustbasin') {
  if (map === 'dustbasin' && !REWORK.b7f) return toast('The stress test needs Dust Basin (Batch 7f on)', 'warn');
  tutOff(); trOff(); clearTimeout(endTimer); endTimer = null;
  game = newGame('normal', { map, seed: 20261206, countdown: 0, factions: ['lastfist', 'axiarchs'] });
  game.noStorm = true; game.spectate = true; game.stress = true; // never saved (spectate)
  for (let s = 0; s < 2; s++) { game.sides[s].aiT = 1e9; game.sides[s].persona = null; directControl(game, s); }
  const types = FACTION_KEYS.map(f => Object.keys(UDEF).filter(t => (UDEF[t].fac || 'lastfist') === f && rwShown(t) && !UDEF[t].support && UDEF[t].tier <= 2 && flockN6i(t) === 1));
  const at = STRESS7_AT[map] || STRESS7_AT.classic;
  RNG.g = game;
  for (let s = 0; s < 2; s++) {
    const us = [];
    for (let i = 0; i < 100; i++) { const T = types[i % 3], t = T[Math.floor(i / 3) % T.length]; us.push(spawnUnit(game, s, rwType(game, t), at[s][0], at[s][1])); }
    const P_ = ctlPack(game, s, us, at[s][0], at[s][1], false);
    for (const e of us) { const p = P_.get(e.id); e.u = p[0]; e.v = p[1]; }
    const o = at[1 - s]; if (MAP.open) command(game, s, us.map(e => e.id), 'attack', o[0], o[1]); else command(game, s, us.map(e => e.id), 'attack', 0); // at each other
  }
  document.body.classList.add('spectate');
  buildAbil(); hideCountdown(); camTouched = true; applyZoom(1); resize(); closePanel(); hideInfo(); endAim();
  cam.x = (at[0][0] + at[1][0]) / 2; cam.y = (at[0][1] + at[1][1]) / 2 * DY - (Y_TOP + Y_BOT) / 2; cam.vx = 0; clampCam();
  running = true; paused = false; speed = 1; $('bSpeed').textContent = speed + '×';
  tab = 'build'; ctlStart(); hideOverlay(); buildCards(); refreshUI(true); updateIntro();
  Object.assign(STRESS7, { on: true, t0: performance.now(), f: [], map, res: null });
  toast(`Stress test: 200 units on ${MAPS[map].display.name}, 30 s`, 'ok');
}
function stress7Tick(dms) {
  if (!(dms > 0) || dms > 1000) return;
  STRESS7.f.push(dms);
  if (performance.now() - STRESS7.t0 < STRESS7.dur * 1000) return;
  STRESS7.on = false; paused = true;
  const f = STRESS7.f.slice(1), n = f.length, sum = f.reduce((a, b) => a + b, 0), worst = Math.max(...f), sorted = f.slice().sort((a, b) => b - a), p1 = sorted.slice(0, Math.max(1, Math.round(n / 100)));
  const R = STRESS7.res = { map: STRESS7.map, frames: n, avgFps: Math.round(1000 * n / sum * 10) / 10, avgMs: Math.round(sum / n * 10) / 10, worstFps: Math.round(1000 / worst * 10) / 10, worstMs: Math.round(worst * 10) / 10, low1Fps: Math.round(1000 / (p1.reduce((a, b) => a + b, 0) / p1.length) * 10) / 10, units: game.ents.filter(e => e.kind === 'u' && e.hp > 0).length };
  overlay(`<h1>Stress test</h1><p>200 units on ${cxEsc(MAPS[R.map].display.name)}, ${STRESS7.dur} s at 1× (${R.frames} frames; ${R.units} units still standing).</p>
    <div class="st7"><div><span class="lbl">Average</span><b>${R.avgFps} fps</b><small>${R.avgMs} ms a frame</small></div><div><span class="lbl">Worst frame</span><b>${R.worstFps} fps</b><small>${R.worstMs} ms</small></div><div><span class="lbl">Slowest 1%</span><b>${R.low1Fps} fps</b><small>average of the slowest frames</small></div></div>
    <p class="anote">Copy these numbers into a message: <b>avg ${R.avgFps} fps, worst ${R.worstFps} fps, 1% ${R.low1Fps} fps (${R.map})</b></p>
    <div class="row"><button class="big" id="bSt7Re">Run again</button><button class="ghost" id="bSt7Tr">Test Range</button></div>`);
  $('bSt7Re').addEventListener('click', () => stress7f2(R.map));
  $('bSt7Tr').addEventListener('click', () => { STRESS7.on = false; game = null; document.body.classList.remove('spectate'); hideOverlay(); trOpen(); });
}
/* ---- the Purification Beam's aim (a game with b7f2) ---- */
const beam7f2Aim = () => !!(aim && aim.k === 'beam' && game && rwB7f2(game));
function beamPlace7f2(u, v, dir) {
  const r = abilityCheck(game, myS(), 'beam', u, v), [du, dv] = beamDir7f2(game, myS(), u, v, dir);
  Object.assign(aim, { placed: true, u, v, du, dv, ok: r.ok, msg: r.msg || '' });
  $('aimTxt').textContent = !r.ok ? `: ${r.msg}` : dir ? ': tap inside the strip to fire it' : ': drag from the spot to aim it, or tap inside the strip to fire it';
  if (!r.ok) toast(r.msg, 'bad');
}
const beamWorld7f2 = (x, y) => { const w = toWorld(x, y), vh = aimV6j(game); return [clamp(w.x, -40, L + 40), clamp(w.y / DY, -vh, vh)]; };
function beamTap7f2(x, y) { // aimTap for the Beam: a tap inside the placed strip fires it, anywhere else places it there
  const [u, v] = beamWorld7f2(x, y);
  if (aim.placed && aim.ok && inBeam7f2(aim.u, aim.v, aim.du, aim.dv, u, v, 8)) {
    const r = useAbility(game, myS(), 'beam', aim.u, aim.v, [aim.du, aim.dv]);
    toast(r.msg, r.ok ? 'ok' : 'bad');
    if (r.ok) { endAim(); refreshUI(false); }
    return;
  }
  beamPlace7f2(u, v, null);
}
function beamDrag7f2(G, x, y) { // a drag from the spot (gest G): the strip from where the finger went down, toward where it is now
  const [u0, v0] = beamWorld7f2(G.sx, G.sy), [u1, v1] = beamWorld7f2(x, y);
  if (Math.hypot(x - G.sx, y - G.sy) < 12 || Math.hypot(u1 - u0, v1 - v0) < 1) return;
  if (!G.bp || Math.hypot(u0 - aim.u, v0 - aim.v) > 1) { const r = abilityCheck(game, myS(), 'beam', u0, v0); Object.assign(aim, { placed: true, u: u0, v: v0, ok: r.ok, msg: r.msg || '' }); if (!r.ok) { $('aimTxt').textContent = `: ${r.msg}`; if (!G.bp) toast(r.msg, 'bad'); G.bp = 1; return; } G.bp = 1; }
  [aim.du, aim.dv] = beamDir7f2(game, myS(), u0, v0, [u1 - u0, v1 - v0]);
  if (aim.ok) $('aimTxt').textContent = ': tap inside the strip to fire it';
}
