// Batch 9f: the faction names and colours, screenshots at 667×375 in docs/screenshots/b9f-*.png
//   node tests/b9f-shots.js [name ...]
const path = require('path'), fs = require('fs');
const { findPlaywright, NARROW, openPage } = require('./browser-kit');
const OUT = process.env.OUT || path.join(__dirname, '..', 'docs', 'screenshots'); fs.mkdirSync(OUT, { recursive: true });
const pw = findPlaywright(); if (!pw) { console.log('playwright not installed'); process.exit(0); }
const only = process.argv.slice(2), want = n => !only.length || only.includes(n);
const SIZE = { width: 667, height: 375, insets: { top: 0, bottom: 21, left: 44, right: 44 } }; // the installed app on an iPhone SE-sized screen
const prefs = (me, foe, map) => `localStorage.setItem('extinctionEvent.factions', '${JSON.stringify({ me, foe })}'); localStorage.setItem('extinctionEvent.map', '${map || 'classic'}');`;
(async () => {
  const browser = await pw.chromium.launch(), jobs = [];
  const shot = (name, init, run, size = SIZE) => { if (want(name)) jobs.push(async () => {
    const { page, errors } = await openPage(browser, size, { teams: true, init }); await run(page);
    await page.waitForTimeout(250); await page.screenshot({ path: path.join(OUT, `b9f-${name}.png`) }); console.log('wrote', name, errors.length ? errors : ''); await page.close(); }); };
  const go = async page => { await page.click('#bPlay'); await page.click('#bMapGo'); await page.waitForTimeout(250); };
  const FIGHT = ([A, B, zoom]) => { // both armies meet mid-field (an open map: near the middle)
    game.countdown = 0; hideCountdown(); updateIntro(); camTouched = true; closePanel(); for (const s of game.sides) s.aiT = 1e9;
    const m = L / 2 - (MAP.open ? 260 : 0), v0 = MAP.open ? 30 : 0;
    A.forEach(([t, n], j) => { for (let i = 0; i < n; i++) spawnUnit(game, 0, t, m - 80 - (i % 4) * 18 - j * 30, v0 - 40 + (i >> 2) * 24 + j * 8); });
    B.forEach(([t, n], j) => { for (let i = 0; i < n; i++) spawnUnit(game, 1, t, m + 80 + (i % 4) * 18 + j * 30, v0 - 40 + (i >> 2) * 24 + j * 8); });
    for (const e of game.ents) if (e.kind === 'u') e.po = { o: 'attack' };
    setStance(game, 1, 'attack');
    for (let i = 0; i < 60 * 1.6; i++) update(game, TICK);
    for (const t of document.querySelectorAll('#toasts > *, #alerts > *')) t.remove();
    if (zoom) applyZoom(zoom); cam.x = m; if (CAMY.max > CAMY.min) cam.y = v0 * DY - (Y_TOP + Y_BOT) / 2; clampCam(); paused = true; refreshUI(true); drawNow(); drawNow(); drawNow();
  };
  const OATH = [['rifle', 8], ['heavy', 3], ['tank', 2], ['artillery', 1]], THRUM = [['skitterling', 10], ['spitter', 5], ['bulwark', 2], ['ravager', 2]], AX = [['lancer', 4], ['shardling', 5], ['bastion', 1]];
  shot('setup', prefs('lastfist', 'random'), async () => {});
  shot('battlefield', prefs('lastfist', 'random'), async page => { await page.click('#bPlay'); });
  for (const f of ['lastfist', 'bloomhost', 'axiarchs']) shot('codex-' + f, '', async page => { await page.evaluate(f => { openCodex(f, 'unit:' + { lastfist: 'tank', bloomhost: 'spitter', axiarchs: 'lancer' }[f]); }, f); });
  shot('oath-thrum-classic', prefs('lastfist', 'bloomhost'), async page => { await go(page); await page.evaluate(FIGHT, [OATH, THRUM]); });
  shot('oath-thrum-dustbasin', prefs('lastfist', 'bloomhost', 'dustbasin'), async page => { await go(page); await page.evaluate(FIGHT, [OATH, THRUM]); });
  shot('oath-riftcanyon', prefs('lastfist', 'axiarchs', 'riftcanyon'), async page => { await go(page); await page.evaluate(FIGHT, [OATH, AX]); });
  shot('thrum-axiarchs', prefs('bloomhost', 'axiarchs'), async page => { await go(page); await page.evaluate(FIGHT, [THRUM, AX]); });
  shot('mirror', prefs('lastfist', 'lastfist'), async page => { await go(page); await page.evaluate(FIGHT, [OATH, OATH]); });
  shot('health-bars', prefs('lastfist', 'bloomhost'), async page => { await go(page); await page.evaluate(FIGHT, [OATH, THRUM, 2]); await page.evaluate(() => { cam.y = -115; let i = 0; for (const e of game.ents) if (e.kind === 'u') e.hp = e.maxHp * [0.95, 0.75, 0.5, 0.2][i++ % 4]; drawNow(); drawNow(); }); });
  shot('unscouted', prefs('lastfist', 'random'), async page => { await go(page); await page.evaluate(() => {
    game.countdown = 0; hideCountdown(); updateIntro(); camTouched = true; const n = game.nodes[game.nodes.length - 1]; n.owner = 1; for (const t of document.querySelectorAll('#toasts > *')) t.remove(); toast('Enemy captured a Refinery', 'warn');
    cam.x = n.u; clampCam(); paused = true; refreshUI(true); drawNow(); drawNow(); }); });
  shot('unscouted-countdown', prefs('lastfist', 'random'), async page => { await page.click('#bPlay'); await page.click('#bMapGo'); await page.evaluate(() => { game.countdown = INTRO_T + COUNTDOWN; updateIntro(); paused = true; drawNow(); for (const t of document.querySelectorAll('#toasts > *')) t.remove(); }); });
  const work = async () => { while (jobs.length) await jobs.shift()(); };
  await Promise.all([work(), work(), work()]);
  await browser.close();
})();
