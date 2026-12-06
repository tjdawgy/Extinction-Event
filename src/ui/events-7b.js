/* ---------- Batch 7b (v3.08): the map's extinction event in the UI ----------
   A banner (the top bar's #ext line) at the Warning and at each stage, saying what comes and where (ev7bText in the SIM reads the
   data), a cue from the existing sounds (the siren at the Warning, the rumble at each stage), a toast when one of your nodes goes
   dormant or comes back. The countdown to the next stage sits inside the minimap frame (drawMinimap7b, src/render/events-7b.js),
   the hazards on the minimap and the field are drawn there too. The Attack lane picker marks a lane being consumed and greys out a
   closed one (laneState7b). */
const UI7B = { txt: '', until: -1, show: 8 };
function ev7bUi(e) {
  if (!game.x7b) return;
  const txt = ev7bText(game, e.st); if (!txt) return;
  UI7B.txt = txt; UI7B.until = game.t + UI7B.show;
  sndPlay(e.st === 1 ? 'siren' : 'rumble');
}
function ev7bNodeUi(e) {
  const n = game.nodes[e.n]; if (!n) return;
  const mine = e.on ? n.owner === myS() : n.dmO === myS();
  if (mine && game.x7b && game.x7b.m === 'rock') return toast(e.on ? `${nodeName7b(n)} is back: the rubble is cleared` : `${nodeName7b(n)} is buried under rubble: dormant`, e.on ? 'ok' : 'warn'); // v3.10 (b7c)
  if (mine) toast(e.on ? `${nodeName7b(n)} is back: the water has gone` : `${nodeName7b(n)} is under ${game.x7b && game.x7b.m === 'lava' ? 'lava' : 'deep water'}: dormant`, e.on ? 'ok' : 'warn');
}
const nodeName7b = n => (n.t7 && N7[n.t7] ? N7[n.t7].name : n.type === 'watchtower' ? 'Watchtower' : n.type === 'forwardPad' ? 'Forward pad' : n.type === 'repair' ? 'Repair depot' : 'Field node');
// The #ext line while the map's event runs (refreshExt calls it): the stage banner for UI7B.show game seconds
function refreshExt7b(el) {
  const txt = game.over || game.t > UI7B.until || pickOpen() ? '' : UI7B.txt; // (not over the lane picker)
  if (el.textContent !== txt) el.textContent = txt;
  el.classList.toggle('x7', !!txt);
  el.classList.toggle('hide', !txt); document.body.classList.toggle('ext-on', !!txt);
}
// The end screen's event line (v3.08): how far the map's event got and whether the 30:00 limit decided the match
function ext7bLine(g) {
  const X = g.x7b, T = EV7B.T[MAP.id]; if (!T || !X.reach) return `Not reached (the match ended at ${mmss(g.t)})`;
  return `${T.name}: ${['', 'the Warning', 'Stage 1', 'Stage 2', 'Stage 3'][X.reach]} reached${g.over && g.t >= EV7B.limit - 0.1 ? '; the 30:00 limit decided the match' : ''}`;
}
// The lane picker's line for lane k: '' (dry), a warning, or closed
function pickNote7b(k) {
  const st = game && game.x7b ? laneState7b(game, k) : 0;
  if (st && game.x7b.m === 'sea') return st === 2 ? { cls: 'shut7', txt: 'high tide: closed' } : { cls: 'warn7', txt: 'closes at high tide' }; // v3.11 (b7d)
  if (st && game.x7b.m === 'rock') return st === 2 ? { cls: 'shut7', txt: 'rubble: blocked' } : { cls: 'warn7', txt: 'rockslide warning' }; // v3.10 (b7c)
  return st === 2 ? { cls: 'shut7', txt: game.x7b.m === 'lava' ? 'lava: closed' : 'flooded: closed' } : st === 1 ? { cls: 'warn7', txt: game.x7b.m === 'lava' ? 'lava coming' : 'flooding' } : null;
}
// The Test Range's event preview: an AI-vs-AI match (spectated) on the map picked, the event's clock started just before the stage
const EV7B_ALL = ['classic', 'twolane', 'threelane', 'riftcanyon', 'isles', 'citadel', 'dustbasin', 'frontier'], ev7bMaps = () => EV7B_ALL.filter(k => (k !== 'riftcanyon' || REWORK.b7c) && (k !== 'isles' || REWORK.b7d) && (k !== 'citadel' || REWORK.b7e) && (k !== 'dustbasin' || REWORK.b7f) && (k !== 'frontier' || (REWORK.b7g && REWORK.b7f))), EV7B_AT = [['warn', 'Warning'], ['s1', 'Stage 1'], ['s2', 'Stage 2'], ['s3', 'Stage 3']];
const TR7B = { map: 'classic', at: 'warn' };
function startEvent7b() {
  const rw = Object.assign({}, trRw(0));
  if (TR7B.map === 'riftcanyon' && !rw.b7c) return toast('Rift Canyon needs row 1\'s Batch 7c switch on', 'warn'); // v3.10
  if (TR7B.map === 'isles' && !rw.b7d) return toast('Shattered Isles needs row 1\'s Batch 7d switch on', 'warn'); // v3.11
  if (TR7B.map === 'citadel' && !rw.b7e) return toast('The Citadel needs row 1\'s Batch 7e switch on', 'warn'); // v3.13
  if (TR7B.map === 'dustbasin' && !rw.b7f) return toast('Dust Basin needs row 1\'s Batch 7f switch on', 'warn'); // v3.14
  if (TR7B.map === 'frontier' && !(rw.b7g && rw.b7f)) return toast('Frontier needs row 1\'s Batch 7f and 7g switches on', 'warn'); // v3.17
  const g0 = TR.games[0], f = g0 ? [g0.sides[0].faction, g0.sides[1].faction] : ['lastfist', 'bloomhost'];
  tutOff(); trOff();
  clearTimeout(endTimer); endTimer = null;
  game = newGame('hard', { map: TR7B.map, countdown: 0, autoPlayer: true, autoDiff: 'hard', factions: f, rework: rw, ev7b: TR7B.at });
  game.spectate = true;
  document.body.classList.add('spectate');
  buildAbil(); hideCountdown(); camTouched = true; applyZoom(1); resize(); closePanel(); hideInfo(); endAim();
  cam.x = L / 2; cam.vx = 0; clampCam();
  running = true; paused = false; speed = 1; $('bSpeed').textContent = speed + '×';
  tab = 'build'; ctlStart();
  for (const x of document.querySelectorAll('.tabs button')) x.classList.toggle('on', x.dataset.tab === 'build');
  hideOverlay(); buildCards(); refreshUI(true); updateIntro();
  toast(`${EV7B.T[TR7B.map].name} on ${MAPS[TR7B.map].display.name}, from ${EV7B_AT.find(a => a[0] === TR7B.at)[1]}`, 'ok');
}
// v3.10 (b7c): a rockslide announced 30 s ahead (a banner and the siren), a pile landing (the rumble), a pile cleared by you
function ev7cUi(e) {
  if (!game.x7b) return;
  if (e.type === 'ev7cAnn') { UI7B.txt = ann7cText(e); UI7B.until = game.t + UI7B.show; sndPlay('siren'); }
  else if (e.type === 'ev7cPile') sndPlay('rumble');
  else if (e.type === 'ev7cClear' && e.side === myS()) toast(`Rubble cleared: ${spotName7c(e.k)} is open`, 'ok');
}
// v3.11 (b7d): the tide turning on Shattered Isles (a banner with the next high or low tide, the rumble at high tide)
function ev7dUi(e) {
  if (!game.x7b) return;
  UI7B.txt = tideText7d(e); UI7B.until = game.t + UI7B.show; if (e.hi) sndPlay('rumble');
}
// v3.13 (b7e): The Citadel's announcements (a banner and the siren 30 s ahead), the breach and the collapse (the rumble); Shattered
// Isles' high tide 10 s ahead (a banner and the siren)
function ev7eUi(e) {
  if (!game.x7b) return;
  if (e.type === 'ev7eAnn') { UI7B.txt = ann7eText(e); UI7B.until = game.t + UI7B.show; sndPlay('siren'); }
  else if (e.type === 'ev7eTide') { UI7B.txt = tideWarn7e(e); UI7B.until = game.t + UI7B.show; sndPlay('siren'); }
  else if (e.type === 'ev7eBreak') { UI7B.txt = `The citadel's ${e.w === 's' ? 'south' : 'north'} wall is broken: a second way in on each side`; UI7B.until = game.t + UI7B.show; sndPlay('rumble'); }
  else if (e.type === 'ev7eCollapse') { UI7B.txt = 'The citadel\'s walls have fallen: the fortress is open on every side'; UI7B.until = game.t + UI7B.show; sndPlay('rumble'); }
}
