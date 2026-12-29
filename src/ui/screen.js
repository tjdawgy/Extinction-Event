/* ---------- The iPhone's short page (v3.31) ----------
   In the Home Screen app, iOS sometimes lays the page out short by the status bar's height, at launch or on coming back to it (WebKit
   bugs 336512 and 313800), leaving an empty strip at the bottom. Only there (scrOn), the page's height is compared with the screen's for
   the way the phone is held (scrGap). When it is short: scrNudge makes iOS lay the page out again (a full-height element to display none
   and back, a layout forced in between, then resize()). A run is SCR.at.length checks, spaced out, started by launch, pageshow, coming back
   to the front and a rotation; then it stops. A check that finds the page right changes nothing. The strip shows as class .strip on
   <html> (style.css: the title picture's bottom fades into it). When the size changes, scrRefit fits everything again.
   Not provable on a desktop: tests/screen-ui.test.js fakes the sizes. Settings shows scrInfo(). */
const SCR = { at: [0, 150, 450, 1000, 1800, 3000], turn: [250, 500, 900, 1500, 2500], min: 8, max: 140, T: [], runs: 0, tries: 0, last: -1e9, res: '', key: '', touch: false }; // tries: since the page opened; last: when the last one was made
function scrOn() { // the Home Screen app on an iPhone or iPad (an iPad calls itself a Mac with a touch screen)
  const n = navigator, ios = /iPhone|iPad|iPod/.test(n.userAgent) || (/Mac/.test(n.platform || '') && n.maxTouchPoints > 1);
  return ios && (n.standalone === true || matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches);
}
const scrLand = () => innerWidth > innerHeight;
function scrGap() { // how many points the page is short by; 0: right, or not a full-screen page (an iPad window)
  const a = Math.min(screen.width, screen.height), b = Math.max(screen.width, screen.height), l = scrLand(); // iOS may not swap the two when the phone turns
  const g = (l ? a : b) - innerHeight;
  return Math.abs(innerWidth - (l ? b : a)) <= 2 && g >= SCR.min && g <= SCR.max ? g : 0;
}
function scrNudge() {
  // During a match or in Solo Op only the RTS's own layer is touched; on the title and the menus the whole page
  const el = (running || GA.open) ? $('app') : document.body, act = document.activeElement;
  const sc = [...el.querySelectorAll('*')].filter(e => e.scrollTop || e.scrollLeft).map(e => [e, e.scrollTop, e.scrollLeft]);
  const an = document.getAnimations ? document.getAnimations().filter(a => a.animationName && a.effect && a.effect.target).map(a => [a.effect.target, a.animationName, a.currentTime]) : [];
  const d = el.style.display;
  el.style.display = 'none'; void document.documentElement.offsetHeight; el.style.display = d; void el.offsetHeight;
  for (const [e, t, l] of sc) { e.scrollTop = t; e.scrollLeft = l; } // hiding drops scrolling, animations and focus: put back
  for (const [e, n, t] of an) for (const a of e.getAnimations()) if (a.animationName === n) a.currentTime = t;
  if (act && act !== document.body && act !== document.activeElement && act.focus) act.focus({ preventScroll: true });
  resize();
}
function scrRefit() { // everything that fits itself to the page listens for resize: the battlefield, both minimaps, Solo Op's insets
  window.dispatchEvent(new Event('resize'));
  if (GA.el) try { GA.el.contentWindow.dispatchEvent(new Event('resize')); } catch (_) {}
}
function scrSee() { // the strip's class, and the refit once per real change
  const g = scrOn() ? scrGap() : 0, k = [innerWidth, innerHeight, g].join();
  document.documentElement.classList.toggle('strip', g > 0);
  if (SCR.key && SCR.key !== k) { SCR.key = k; scrRefit(); }
  SCR.key = k;
  if (SCR.tries && g) SCR.res = `ran, still ${g} short`;
  else if (/short/.test(SCR.res) || (SCR.tries && !SCR.res)) SCR.res = performance.now() - SCR.last < 1600 ? 'ran, worked' : 'ran, no help; right again since'; // a rotation may have done it: no credit
  const s = $('scrInf'); if (s) s.textContent = scrInfo();
  return g;
}
function scrRun(at) { // a new run replaces one still going, so they never pile up
  if (!scrOn()) return;
  SCR.T.forEach(clearTimeout); SCR.runs++;
  SCR.T = at.map(ms => setTimeout(() => {
    if (document.hidden || !scrSee() || SCR.touch) return; // never under a finger: the next check tries again
    SCR.tries++; SCR.last = performance.now(); scrNudge(); scrSee();
  }, ms));
}
function scrInfo() {
  const i = gaInsets(), v = window.visualViewport;
  return `Screen info: inner ${innerWidth}×${innerHeight} · visual ${v ? Math.round(v.height) : '?'} · screen ${screen.width}×${screen.height} · ${scrLand() ? 'landscape' : 'portrait'} · safe area T${i.t} R${i.r} B${i.b} L${i.l} · correction ${!scrOn() ? 'off (Home Screen app only)' : SCR.res ? `${SCR.res} (${SCR.tries}×)` : scrGap() ? `waiting, ${scrGap()} short` : 'not needed'}`;
}
for (const [t, on] of [['touchstart', true], ['touchend', false], ['touchcancel', false]]) window.addEventListener(t, e => { SCR.touch = on || (e.touches && e.touches.length > 0); }, { capture: true, passive: true });
window.addEventListener('resize', () => { if (scrOn() && SCR.key) scrSee(); }); // iOS put it right itself, or a rotation: no try from here, so it can't loop
window.addEventListener('pageshow', () => scrRun(SCR.at));
document.addEventListener('visibilitychange', () => { if (!document.hidden) scrRun(SCR.at); else SCR.T.forEach(clearTimeout); });
window.addEventListener('orientationchange', () => { SCR.last = -1e9; scrRun(SCR.turn); });
if (scrOn()) scrSee();
scrRun(SCR.at); // launch
