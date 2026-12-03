// v3.06 (batch 6l): team colour screenshots at 667×375 (iPhone SE landscape), written to docs/screenshots/rework6l-*.png
// (or to another folder: node tests/rework-6l-shots.js <dir> <prefix>, as the before shots were taken):
//   rework6l-scene.png            the player's Test Range scene: Marines, Gunships and Spitters in Onyx vs Bilecasters and Chitin Wardens in Pearl
//   rework6l-units-<faction>.png  every unit of that faction in all 8 colours, on the battlefield ground (drawn through the match's sprite cache)
//   rework6l-bld-<faction>.png    that faction's buildings in Onyx and Pearl
//   rework6l-fight.png            mid-fight: shots, acid, blasts and selection rings
//   node tests/rework-6l-shots.js
const path = require('path'), fs = require('fs');
const { findPlaywright, NARROW, openPage } = require('./browser-kit');
const OUT = process.argv[2] ? path.resolve(process.argv[2]) : path.join(__dirname, '..', 'docs', 'screenshots'), PRE = process.argv[3] || 'rework6l';
fs.mkdirSync(OUT, { recursive: true });
const pw = findPlaywright(); if (!pw) { console.log('playwright not installed'); process.exit(0); }
(async () => {
  const browser = await pw.chromium.launch();
  const shot = async (page, name) => { await page.screenshot({ path: path.join(OUT, `${PRE}-${name}.png`) }); console.log('wrote', `${PRE}-${name}`); };
  const fight = async (name, tc, facs, a, b, secs, sel) => {
    const { page, errors } = await openPage(browser, NARROW);
    await page.evaluate(() => { localStorage.setItem('extinctionEvent.start', 'left'); });
    await page.click('#bPlay'); await page.click('#bMapGo'); await page.waitForTimeout(200);
    await page.evaluate(([tc, facs, a, b, secs, sel]) => {
      game = newGame('hard', { seed: 9, factions: facs }); game.tc = tc; setTeams(tc); game.countdown = 0; hideCountdown(); for (const s of game.sides) s.aiT = 1e9; directControl(game, 0);
      buildCards(); refreshUI(true); camTouched = true;
      const m = L / 2;
      a.forEach(([t, n], j) => { for (let i = 0; i < n; i++) spawnUnit(game, 0, t, m - 70 - (i % 5) * 18 - j * 40, 0 + (i / 5 | 0) * 22 + j * 34); });
      b.forEach(([t, n], j) => { for (let i = 0; i < n; i++) spawnUnit(game, 1, t, m + 70 + (i % 5) * 18 + j * 40, 0 + (i / 5 | 0) * 22 + j * 34); });
      for (const s of [0, 1]) setStance(game, s, secs ? 'attack' : 'hold');
      if (secs) for (const e of game.ents) if (e.kind === 'u') e.po = { o: 'attack' };
      cam.x = m; cam.vx = 0; clampCam();
      for (let i = 0; i < 60 * secs; i++) update(game, TICK);
      if (sel) { selAll(); refreshUI(true); }
      for (const t of document.querySelectorAll('#toasts > *')) t.remove(); applyZoom(1.5); cam.x = m; clampCam(); paused = true;
      for (let i = 0; i < 12; i++) { SPR.budget = 999; BCACHE.budget = 999; drawNow(); }
    }, [tc, facs, a, b, secs, sel]);
    await page.waitForTimeout(150); await shot(page, name);
    if (errors.length) console.log('page errors:', errors);
    await page.close();
  };
  await fight('scene', ['onyx', 'pearl'], ['lastfist', 'bloomhost'], [['rifle', 5], ['aircraft', 5], ['spitter', 5]], [['bilecaster', 10], ['bulwark', 5]], 0.3);
  await fight('fight', ['onyx', 'gold'], ['axiarchs', 'bloomhost'], [['lancer', 4], ['shardling', 6], ['bastion', 1]], [['skitterling', 10], ['spitter', 4], ['bilecaster', 3]], 2.2, true);
  // line-ups: every unit of a faction in all 8 colours, drawn as a match draws them (drawUnitArt: the sprite cache and its outlines)
  for (const fac of ['lastfist', 'bloomhost', 'axiarchs']) {
    const { page } = await openPage(browser, NARROW);
    await page.click('#bPlay'); await page.click('#bMapGo'); await page.waitForTimeout(200);
    await page.evaluate(fac => {
      paused = true; game.countdown = 0; hideCountdown();
      const g6 = newGame('hard', {}), units = UNIT_ORDER.filter(t => (UDEF[t].fac || 'lastfist') === fac && rwHas(g6, t) && t !== 'mite').slice(0, 15);
      const W = innerWidth, H = innerHeight, cvs = document.createElement('canvas'); cvs.width = W * 2; cvs.height = H * 2;
      Object.assign(cvs.style, { position: 'fixed', left: 0, top: 0, width: W + 'px', height: H + 'px', zIndex: 99999 });
      document.body.appendChild(cvs);
      const c = cvs.getContext('2d'); c.scale(2, 2);
      const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#3c4a2f'); gr.addColorStop(1, '#2b3423'); c.fillStyle = gr; c.fillRect(0, 0, W, H);
      const rows = PAL_KEYS.length, rh = H / rows, cw = (W - 50) / units.length, pairs = [['blue', 'red'], ['green', 'gold'], ['purple', 'gold'], ['pink', 'gold'], ['pearl', 'onyx']];
      V.dpr = 2; V.S = 1; VFX.g = game; VFX.lastT = 0;
      const sc = Math.min(0.8, cw / 42, rh / 56);
      for (const [a, b] of pairs) {
        setTeams([a, b]);
        for (const [k, side] of [[a, 0], [b, 1]]) {
          const r = PAL_KEYS.indexOf(k), y = (r + 1) * rh - 7, T = TEAM[side];
          c.fillStyle = '#fff'; c.font = 'bold 9px system-ui'; c.fillText(PALETTE[k].name, 4, y - rh / 2 + 6);
          units.forEach((t, i) => {
            const u = { type: t, side, id: i + 1, anim: 0, moving: false, recoil: 0, dir: 1, hp: 1, maxHp: 1 };
            c.save(); c.translate(50 + (i + 0.5) * cw, UDEF[t].air ? y - rh * 0.35 : y); c.scale(sc, sc); SPR.budget = 999;
            try { drawUnitArt(c, u, T); } catch (e) { DRAW_U[t](c, T, { anim: 0, moving: false, recoil: 0 }); }
            c.restore();
          });
        }
      }
    }, fac);
    await page.waitForTimeout(100); await shot(page, 'units-' + fac); await page.close();
  }
  // buildings in Onyx and Pearl, through the building cache
  for (const fac of ['lastfist', 'bloomhost', 'axiarchs']) {
    const { page } = await openPage(browser, NARROW);
    await page.click('#bPlay'); await page.click('#bMapGo'); await page.waitForTimeout(200);
    await page.evaluate(fac => {
      paused = true; game.countdown = 0; hideCountdown();
      const types = ['hq', 'barracks', 'factory', 'techlab', 'refinery', 'habitat', 'turret', 'sigA'].filter(t => { try { return !!BD(fac, t); } catch (e) { return false; } });
      const W = innerWidth, H = innerHeight, cvs = document.createElement('canvas'); cvs.width = W * 2; cvs.height = H * 2;
      Object.assign(cvs.style, { position: 'fixed', left: 0, top: 0, width: W + 'px', height: H + 'px', zIndex: 99999 });
      document.body.appendChild(cvs);
      const c = cvs.getContext('2d'); c.scale(2, 2);
      const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#3c4a2f'); gr.addColorStop(1, '#2b3423'); c.fillStyle = gr; c.fillRect(0, 0, W, H);
      setTeams(['pearl', 'onyx']);
      const cw = (W - 20) / types.length;
      [[1, 'Onyx'], [0, 'Pearl']].forEach(([side, nm], r) => {
        const y = 175 + r * 170;
        c.fillStyle = '#fff'; c.font = 'bold 10px system-ui'; c.fillText(nm, 6, y - 140);
        types.forEach((t, i) => {
          const d = BD(fac, t), s = Math.min(0.55, (cw - 4) / (d.half * 2 + 10), 130 / (d.h + d.half + 20));
          c.save(); c.translate(10 + (i + 0.5) * cw, y); c.scale(s, s);
          const b = { type: t, side, fac, tier: 2, hp: 1, maxHp: 1, built: true, progress: 1 };
          drawArt(c, b, TEAM[side], 1.2, 2);
          c.restore();
        });
      });
    }, fac);
    await page.waitForTimeout(100); await shot(page, 'bld-' + fac); await page.close();
  }
  await browser.close();
})();
