// Batch 9d, step 1: the same busy moment on Classic, Frontier and Dust Basin at 667×375, before and after the wider view.
//   node tests/rework-9d-shots.js after            this build → docs/screenshots/b9d-<map>-after.png
//   EE_HTML=<old index.html> node tests/rework-9d-shots.js before
// Two Hard AIs play a seeded match with REWORK.b9d off (the same match on both builds); the shot is taken where most units of both sides
// stand close together. It also prints how much of the battlefield shows between the bars.
const path = require('path');
const { findPlaywright, openPage } = require('./browser-kit');
const DEV = { width: 667, height: 375, insets: { top: 0, bottom: 0, left: 0, right: 0 } };
const SCENE = { classic: [9101, 420, 560], frontier: [9103, 660, 840], dustbasin: [9104, 540, 720] }; // seed, from s, to s: the busiest second in between
(async () => {
  const tag = process.argv[2] || 'after', pw = findPlaywright(), browser = await pw.chromium.launch();
  for (const [map, [seed, a, b]] of Object.entries(SCENE)) {
    const { page, errors } = await openPage(browser, DEV);
    const r = await page.evaluate(([map, seed, a, b]) => {
      if ('b9d' in REWORK) REWORK.b9d = false;
      const mk = () => newGame('hard', { map, seed, countdown: 0, factions: ['lastfist', 'bloomhost'], autoPlayer: true, autoDiff: 'hard', autoAi: 'hard', ai: 'hard' });
      const busy = g => { let best = { n: -1 }; for (const e of g.ents) if (e.kind === 'u' && e.side === 0) { const near = g.ents.filter(x => x.kind === 'u' && Math.hypot(x.u - e.u, x.v - e.v) < 170), m = Math.min(near.filter(x => x.side === 0).length, near.filter(x => x.side === 1).length) * 100 + near.length; if (m > best.n) best = { n: m, u: e.u, v: e.v }; } return best; };
      let g = mk(), top = { n: -1 };
      for (let i = 1; i <= b * 60 && !g.over; i++) { update(g, TICK); if (i >= a * 60 && i % 60 === 0) { const q = busy(g); if (q.n > top.n) top = { ...q, i }; } }
      g = mk(); for (let i = 0; i < top.i; i++) update(g, TICK);
      g.auto = false; g.events.length = 0; game = g; document.body.classList.remove('spectate');
      buildAbil(); hideCountdown(); camTouched = true; applyZoom(1); running = true; speed = 0; ctlStart(); hideOverlay(); buildCards(); refreshUI(true); resize();
      cam.x = top.u; cam.y = CAMY.max > CAMY.min ? top.v * DY - (Y_TOP + Y_BOT) / 2 : 0; clampCam(); drawNow();
      document.getElementById('toasts').innerHTML = ''; document.getElementById('alerts').innerHTML = '';
      const h = V.fb - V.ft; return { t: Math.round(top.i / 60), units: g.ents.filter(e => e.kind === 'u').length, S: +V.S.toFixed(3), bars: Math.round(V.cw) + '×' + Math.round(h), world: [Math.round(V.cw / V.S), Math.round(h / V.S)], area: Math.round(V.cw * h / V.S / V.S) };
    }, [map, seed, a, b]);
    await page.waitForTimeout(400); await page.evaluate(() => { document.getElementById('toasts').innerHTML = ''; });
    await page.screenshot({ path: path.join(__dirname, '..', 'docs', 'screenshots', `b9d-${map}-${tag}.png`) });
    console.log(tag, map, JSON.stringify(r), errors.join('|')); await page.close();
  }
  await browser.close();
})();
