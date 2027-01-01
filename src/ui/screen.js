/* ---------- The iPhone's short page (v3.31, v3.32) ----------
   In the Home Screen app, iOS lays the page out short by the status bar's height (WebKit bugs 336512 and 313800), leaving an empty strip at
   the bottom, and other developers report that it stays short for as long as the document is no taller than that short page. So the document
   asks for more: three versions, A, B and C (style.css, `data-fix` on <html>, set in the head before the first paint, SCRF), and iOS is
   expected to grow the page within about a second and send a resize. Which one works on a real phone isn't known yet: Settings' "Screen fix" picks one
   for the next launch. This file measures (scrGap), shows the strip as class .strip on <html> (style.css: the title picture's bottom fades
   into it), fits everything again when the size changes (scrRefit), keeps the taller document from ever scrolling, and writes Settings'
   "Screen info" (scrInfo). v3.31's own tries (hiding the page and showing it again) did nothing on a real phone and are gone.
   tests/screen-ui.test.js fakes the sizes and iOS's answer. */
const SCR = { at: [0, 150, 450, 1000, 1800, 3000], min: 8, max: 140, T: [], key: '', t0: 0, was: 0, grew: -1 }; // was: the first gap since the app came to the front; grew: seconds until it closed
const SCR_FIX = ['A', 'B', 'C', 'Off'], SCR_KEY = 'extinctionEvent.screenFix';
const scrOn = () => SCRF.on; // the Home Screen app on an iPhone or iPad (src/head.html)
const scrLand = () => innerWidth > innerHeight;
function scrGap() { // how many points the page is short by; 0: right, or not a full-screen page (an iPad window)
  const a = Math.min(screen.width, screen.height), b = Math.max(screen.width, screen.height), l = scrLand(); // iOS may not swap the two when the phone turns
  const g = (l ? a : b) - innerHeight;
  return Math.abs(innerWidth - (l ? b : a)) <= 2 && g >= SCR.min && g <= SCR.max ? g : 0;
}
function scrRefit() { // everything that fits itself to the page listens for resize: the battlefield, both minimaps, Solo Op's insets
  window.dispatchEvent(new Event('resize'));
  if (GA.el) try { GA.el.contentWindow.dispatchEvent(new Event('resize')); } catch (_) {}
}
function scrSee() { // the strip's class, and the refit once per real change
  const g = scrOn() ? scrGap() : 0, k = [innerWidth, innerHeight, g].join();
  document.documentElement.classList.toggle('strip', g > 0);
  if (g && !SCR.was) { SCR.was = g; SCR.grew = -1; } else if (!g && SCR.was && SCR.grew < 0) SCR.grew = (performance.now() - SCR.t0) / 1000;
  const ch = SCR.key && SCR.key !== k; SCR.key = k; if (ch) scrRefit();
  const s = $('scrInf'); if (s) s.textContent = scrInfo();
  return g;
}
function scrRun() { // look again a few times: iOS doesn't always send a resize
  if (!scrOn()) return;
  SCR.T.forEach(clearTimeout); SCR.t0 = performance.now(); SCR.was = 0; SCR.grew = -1;
  SCR.T = SCR.at.map(ms => setTimeout(() => { if (!document.hidden) scrSee(); }, ms));
}
function scrInfo() {
  const i = gaInsets(), v = window.visualViewport, g = scrOn() ? scrGap() : 0;
  const fix = !scrOn() ? 'none (Home Screen app only)' : `${document.documentElement.dataset.fix || 'Off'}, ${g ? `still ${g} short` : SCR.was ? `was ${SCR.was} short, full after ${SCR.grew.toFixed(1)} s` : 'page is full'}`;
  return `Screen info: inner ${innerWidth}×${innerHeight} · visual ${v ? Math.round(v.height) : '?'} · screen ${screen.width}×${screen.height} · document ${document.documentElement.offsetHeight} · ${scrLand() ? 'landscape' : 'portrait'} · safe area T${i.t} R${i.r} B${i.b} L${i.l} · screen fix ${fix}`;
}
// Settings: the choice (only on those phones) and the info line
function scrRow() {
  const info = `<p class="scrinf" id="scrInf">${scrInfo()}</p>`;
  return !scrOn() ? info : `<div class="scrrow"><span class="lbl">Screen fix</span><div class="seg" id="t_scr">${SCR_FIX.map(k => `<button data-v="${k}" class="${SCRF.v === k ? 'on' : ''}">${k}</button>`).join('')}</div><div><b>Close the app fully and open it again to test</b>${info}</div></div>`;
}
function scrWire() {
  if ($('t_scr')) for (const b of $('t_scr').children) b.addEventListener('click', () => {
    SCRF.v = b.dataset.v; try { localStorage.setItem(SCR_KEY, SCRF.v); } catch (e) {}
    for (const x of $('t_scr').children) x.classList.toggle('on', x === b);
  });
}
// The taller document never scrolls: a drag that no list of ours would use is stopped, and a scroll from anywhere else is put back
function scrList(e, dx, dy) { // is the touch on something that scrolls that way (or a slider)?
  for (let n = e; n && n !== document.body && n !== document.documentElement; n = n.parentElement) {
    if (/^(INPUT|TEXTAREA)$/.test(n.tagName)) return true;
    const c = getComputedStyle(n), y = n.scrollHeight > n.clientHeight + 1 && /auto|scroll/.test(c.overflowY), x = n.scrollWidth > n.clientWidth + 1 && /auto|scroll/.test(c.overflowX);
    if ((Math.abs(dy) >= Math.abs(dx) ? y : x)) return true;
  }
  return false;
}
if (document.documentElement.dataset.fix) {
  let x0 = 0, y0 = 0, ok = null; // ok: decided once per touch, by its first move past 10 px
  document.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; ok = null; }, { capture: true, passive: true });
  document.addEventListener('touchmove', e => {
    if (e.touches.length > 1) return;
    if (ok === null) { // v3.34: a finger that has hardly moved is still a tap, and stopping its touchmove can cost it the click
      const dx = e.touches[0].clientX - x0, dy = e.touches[0].clientY - y0; if (Math.hypot(dx, dy) <= 10) return;
      ok = scrList(e.target, dx, dy);
    }
    if (!ok && e.cancelable) e.preventDefault();
  }, { capture: true, passive: false });
  window.addEventListener('scroll', () => { if (scrollX || scrollY) scrollTo(0, 0); });
}
window.addEventListener('resize', () => { if (scrOn() && SCR.key) scrSee(); }); // iOS grew the page, or a rotation
window.addEventListener('pageshow', scrRun);
document.addEventListener('visibilitychange', () => { if (!document.hidden) scrRun(); else SCR.T.forEach(clearTimeout); });
window.addEventListener('orientationchange', scrRun);
if (scrOn()) scrSee();
scrRun(); // launch
