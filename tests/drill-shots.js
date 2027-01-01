// The ice drill, the barn and the home guard of campaign mission 2 (v3.39) at 844x390, docs/screenshots/drill39-*.png: node tests/drill-shots.js [only]
const path = require('path'), fs = require('fs'), { findPlaywright, openPage } = require('./browser-kit');
const OUT = process.env.OUT || path.join(__dirname, '..', 'docs', 'screenshots'), only = process.argv[2];
const DEV = { width: 844, height: 390, insets: { top: 0, bottom: 21, left: 47, right: 47 } };
(async () => {
  const b = await findPlaywright().chromium.launch();
  const shot = async (n, prep, { zoom = 0, wait = 0 } = {}) => {
    if (only && !n.startsWith(only)) return;
    const { page, errors } = await openPage(b, DEV, { teams: true });
    await page.evaluate(() => { m2Start('again'); camTouched = true; window.__see = () => { game.fog[0].vis.fill(1); }; window.__go = (s, f) => { for (let i = 0; i < s * 60; i++) { update(game, TICK); game.events.length = 0; if (f && f()) return; } };
      window.__at = u => { __see(); cam.x = u; cam.vx = 0; clampCam(); SELN.clear(); paused = true; $('toasts').textContent = ''; $('alerts').textContent = ''; refreshUI(true); }; });
    await page.evaluate(prep); if (wait) await page.waitForTimeout(wait); await page.waitForTimeout(300);
    if (zoom) { const s = await page.evaluate(z => { __see(); V.S = V.S0 * z; V.zoom = z; const k = clampCam; render(ctx, game, 1, null, -1); return cv.toDataURL('image/png'); }, zoom); fs.writeFileSync(path.join(OUT, `drill39-${n}.png`), Buffer.from(s.split(',')[1], 'base64')); }
    else await page.screenshot({ path: path.join(OUT, `drill39-${n}.png`) });
    console.log(n, errors.length ? errors : ''); await page.close();
  };
  const hp = k => `__go(0.5); { const B = game.ents.find(e => e.type === 'rbbarn'); B.hp = B.maxHp * ${k}; if (!B.hp) { damage(game, B, 9, 'cannon', 0); B.hp = 0; B.dead = true; __go(2); } } __at(1600);`;
  await Promise.all([
    shot('farm', `__go(3); __at(1480);`),
    shot('drill-close', `__go(3); __at(1440); cam.x = 1420;`, { zoom: 2 }),
    shot('barn-whole', hp(1)), shot('barn-damaged', hp(0.5)), shot('barn-falling-apart', hp(0.2)),
  ]);
  await Promise.all([
    shot('barn-down', hp(0)),
    shot('push', `game.m2.next = 1e9; game.t = M2.push.at - 1; for (const e of game.ents) if (e.side === 0) e.hp = e.maxHp = 1e7; __go(15); __at(1500);`),
    shot('cap', `for (const e of game.ents) if (e.side === 1) { e.hp = 0; e.dead = true; } for (const t in game.m2.pool) game.m2.pool[t] = 0; __go(1.5); cam.x = 1400; clampCam();`, { wait: 11500 }),
    shot('capped', `for (const e of game.ents) if (e.side === 1) { e.hp = 0; e.dead = true; } for (const t in game.m2.pool) game.m2.pool[t] = 0; __go(1.5); cam.x = 1400; clampCam(); setTimeout(() => $('m2c').click(), 11500);`, { wait: 21500 }),
  ]);
  await b.close();
})();
