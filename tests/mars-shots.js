// v3.35: Classic as Mars by day, screenshots at 667×375 in docs/screenshots/mars35-*.png
//   node tests/mars-shots.js [name ...]   (OUT: another folder)
const path = require('path'), fs = require('fs');
const { findPlaywright, openPage } = require('./browser-kit');
const OUT = process.env.OUT || path.join(__dirname, '..', 'docs', 'screenshots'); fs.mkdirSync(OUT, { recursive: true });
const pw = findPlaywright(); if (!pw) { console.log('playwright not installed'); process.exit(0); }
const only = process.argv.slice(2), want = n => !only.length || only.includes(n);
const SIZE = { width: 667, height: 375, insets: { top: 0, bottom: 21, left: 44, right: 44 } };
const prefs = (me, foe) => `localStorage.setItem('extinctionEvent.factions', '${JSON.stringify({ me, foe })}'); localStorage.setItem('extinctionEvent.map', 'classic');`;
const FIGHT = ([A, B, x, ticks, me = 0]) => {
  game.countdown = 0; hideCountdown(); updateIntro(); camTouched = true; closePanel(); for (const s of game.sides) s.aiT = 1e9;
  A.forEach(([t, n], j) => { for (let i = 0; i < n; i++) spawnUnit(game, 0, t, x - 80 - (i % 4) * 18 - j * 30, -40 + (i >> 2) * 24 + j * 8); });
  B.forEach(([t, n], j) => { for (let i = 0; i < n; i++) spawnUnit(game, 1, t, x + 80 + (i % 4) * 18 + j * 30, -40 + (i >> 2) * 24 + j * 8); });
  for (const e of game.ents) if (e.kind === 'u') e.po = { o: 'attack' }; setStance(game, 1, 'attack');
  for (let i = 0; i < 60 * ticks; i++) update(game, TICK);
  let k = 0; for (const e of game.ents) if (e.kind === 'u' && e.side === 0 && k++ < 5) SELN.add(e.id);
  for (const t of document.querySelectorAll('#toasts > *, #alerts > *')) t.remove();
  cam.x = x; clampCam(); paused = true; refreshUI(true); drawNow(); drawNow(); drawNow();
};
const AX = [['lancer', 4], ['shardling', 5], ['bastion', 1], ['wraithwing', 1]], THRUM = [['skitterling', 10], ['spitter', 5], ['bulwark', 2], ['ravager', 2]], OATH = [['rifle', 8], ['heavy', 3], ['tank', 2], ['artillery', 1]];
const base = ([s, roles, x]) => { game.countdown = 0; hideCountdown(); updateIntro(); camTouched = true; for (const d of game.sides) d.aiT = 1e9; RNG.g = game;
  for (const q of [0, 1]) roles.forEach((r, i) => { const b = mkBuilding(game, q, r, i); b.built = true; b.progress = 1; b.hp = b.maxHp; b.shp = b.maxShp; });
  for (const q of [0, 1]) for (const [t, n] of [['rifle', 4]]) for (let i = 0; i < n; i++) spawnUnit(game, 0, game.sides[0].faction === 'lastfist' ? 'rifle' : game.sides[0].faction === 'bloomhost' ? 'skitterling' : 'lancer', q ? 1260 : 420, -30 + i * 20);
  for (let i = 0; i < 60 * 30; i++) update(game, TICK); for (const t of document.querySelectorAll('#toasts > *, #alerts > *')) t.remove(); cam.x = x; clampCam(); paused = true; refreshUI(true); drawNow(); drawNow(); drawNow(); };
(async () => {
  const browser = await pw.chromium.launch(), jobs = [];
  const shot = (name, init, run) => { if (want(name)) jobs.push(async () => {
    const { page, errors } = await openPage(browser, SIZE, { teams: true, init }); await run(page);
    await page.waitForTimeout(300); await page.screenshot({ path: path.join(OUT, `mars35-${name}.png`) }); console.log('wrote', name, errors.length ? errors : ''); await page.close(); }); };
  const go = async page => { await page.click('#bPlay'); await page.click('#bMapGo'); await page.waitForTimeout(250); };
  shot('fight', prefs('axiarchs', 'bloomhost'), async page => { await go(page); await page.evaluate(FIGHT, [AX, THRUM, 1000, 1.6]); });
  const R = ['refinery', 'barracks', 'habitat', 'factory', 'turret'];
  shot('bases', prefs('axiarchs', 'bloomhost'), async page => { await go(page); await page.evaluate(base, [0, R, 330]); await page.evaluate(() => { game.spectate = true; applyZoom(V.cw / 1800 / V.S0); cam.x = L / 2; clampCam(); drawNow(); drawNow(); drawNow(); }); });
  shot('storm', prefs('lastfist', 'axiarchs'), async page => { await go(page); await page.evaluate(([A, B]) => { game.countdown = 0; hideCountdown(); updateIntro(); camTouched = true; for (const d of game.sides) { d.aiT = 1e9; d.hq.hp = d.hq.maxHp = 1e6; } game.t = 17 * 60 + 50;
    A.forEach(([t, n]) => { for (let i = 0; i < n; i++) spawnUnit(game, 0, t, 760 - i * 16, -30 + (i % 4) * 22); }); B.forEach(([t, n]) => { for (let i = 0; i < n; i++) spawnUnit(game, 1, t, 960 + i * 16, -30 + (i % 4) * 22); });
    let k = 0; while (k++ < 60 * 60) { for (const e of game.ents) if (e.kind === 'u') e.hp = e.maxHp; update(game, TICK); const M = game.x7b.mt.filter(m => Math.abs(m.u - 850) < 260), T = te7b(game); if (k > 600 && M.length > 1 && M.some(m => 1 - (m.t - T) / m.w > 0.93 && 1 - (m.t - T) / m.w < 0.96)) break; }
    for (const t of document.querySelectorAll('#toasts > *, #alerts > *')) t.remove(); cam.x = 850; clampCam(); paused = true; refreshUI(true); drawNow(); drawNow(); }, [OATH, AX]); });
  shot('mapchoice', prefs('lastfist', 'random'), async page => { await page.click('#bPlay'); });
  const work = async () => { while (jobs.length) await jobs.shift()(); };
  await Promise.all([work(), work(), work()]); await browser.close();
})();
