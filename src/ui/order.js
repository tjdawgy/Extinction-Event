/*<order>*/
// The Order (v3.44, GA v0.42): a short written order on a sheet of paper, right before the player takes control (ground-assault/CAMPAIGN.md, "The Order"). One part for every mission: it takes the
// mission's text. src/ui/order.js is the source; ground-assault/index.html holds the same block (tests/order.test.js compares them).
// orderUp(text, o): text: the lines, the first one in capitals. o.wait: no button yet, until ready() is called (the mission still loads); o.label: the button's word; o.back: what is behind the sheet;
// o.done(): after the tap. Returns { ready(), off() }. A tap anywhere counts, but not in the first 0.6 s; there is never more than one
const ORDER_HOLD = 600, ORDER_SEAL = '<svg viewBox="-100 -100 200 200" aria-hidden="true"><circle r="98" fill="#86232a"/><circle r="88" fill="none" stroke="#e8dfc9" stroke-width="5"/><g fill="#e8dfc9"><path d="M-36-44-32-50H-22L-18-45-17-52-13-57H-3L1-52 5-56H15L19-51 23-50H31L36-44V0L26 22H-22L-36 4Z"/><path d="M-23 27H28L24 44H-20Z"/><path d="M0 49C4 56 9 62 9 68A9 9 0 0 1-9 68C-9 62-4 56 0 49Z"/></g><g fill="none" stroke="#86232a" stroke-width="4"><path d="M-18-50V-20M1-55V-20M19-51V-20M-36-18H14L23-9 18 2-7 4-13 11"/></g></svg>';
function orderUp(text, o = {}) {
  const old = document.getElementById('orderS'); if (old) old.remove();
  const el = document.createElement('div'), t0 = performance.now(); let can = !o.wait, over = false; el.id = 'orderS'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Order');
  el.style.cssText = `position:fixed;inset:0;z-index:2000;display:flex;align-items:center;justify-content:center;background:${o.back || 'transparent'};cursor:pointer;touch-action:manipulation;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent`;
  const p = (s, i) => `<p style="margin:${i ? '0 0 .5em' : '0 62px .95em 0'};${i ? '' : 'font-weight:700;letter-spacing:.03em;text-transform:uppercase'}">${s}</p>`;
  el.innerHTML = `<div style="position:relative;box-sizing:border-box;width:min(730px,92vw);max-height:94vh;overflow:auto;padding:clamp(20px,6.4vh,30px) clamp(22px,3.9vw,36px) clamp(18px,5.4vh,26px);background:#e8dfc9;color:#121014;text-align:left;font:400 clamp(16.5px,2.5vw,20.5px)/1.42 'American Typewriter','Courier New',Courier,monospace"><div style="position:absolute;right:clamp(16px,3vw,26px);top:clamp(14px,4.6vh,22px);width:50px;height:50px">${ORDER_SEAL}</div>${text.map(p).join('')}<button type="button" style="all:unset;box-sizing:border-box;cursor:pointer;display:block;margin-top:1.15em;min-width:132px;min-height:46px;padding:0 24px;background:#121014;color:#e8dfc9;text-align:center;font:700 17px/46px system-ui,-apple-system,sans-serif;visibility:${can ? 'visible' : 'hidden'}">${o.label || 'Begin'}</button></div>`;
  const b = el.querySelector('button'), off = () => { over = true; removeEventListener('keydown', key, true); el.remove(); };
  const go = e => { e.stopPropagation(); e.preventDefault(); if (over || !can || performance.now() - t0 < ORDER_HOLD) return; off(); if (o.done) o.done(); };
  const key = e => { if (!el.isConnected) { removeEventListener('keydown', key, true); return; } if (['Enter', 'Space', 'Escape'].includes(e.code)) go(e); };
  el.addEventListener('click', go); for (const k of ['pointerdown', 'touchstart', 'mousedown']) el.addEventListener(k, e => e.stopPropagation(), { passive: true }); addEventListener('keydown', key, true); document.body.append(el);
  return { ready() { can = true; b.style.visibility = 'visible'; }, off };
}
/*</order>*/
