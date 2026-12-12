// v3.18 (batch 7h) in a real browser at 667×375: Ferals guarding Frontier's contested site and its Cache, a fight with them, the
// bounty toast; Frontier v2's back ramp; the Codex's Neutral page and How to Play's guardians line; Settings' Sharpness (Smooth: at
// most 2 device pixels a point, Sharpest: the device's own 3; the drawing size only, the match unchanged); the Test Range switch.
// Screenshots: tests/screenshots/map7h-*.png (docs/screenshots with EE_DOC_SHOTS=1).
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { findPlaywright, NARROW, openPage } = require('./browser-kit');

const pw = findPlaywright(), skip = !pw && 'Playwright not installed';
let browser;
test.before(async () => { if (pw) browser = await pw.chromium.launch(); });
test.after(async () => { if (browser) await browser.close(); });
const OUT = process.env.EE_DOC_SHOTS ? path.join(__dirname, '..', 'docs', 'screenshots') : path.join(__dirname, 'screenshots');
const snap = async (page, name) => { fs.mkdirSync(OUT, { recursive: true }); await page.screenshot({ path: path.join(OUT, `map7h-${name}.png`) }); };

async function match(page, map = 'frontier', me = 'lastfist', foe = 'bloomhost') {
  await page.click(`#meSeg [data-f="${me}"]`); await page.click(`#foeSeg [data-f="${foe}"]`); await page.click('#bPlay');
  await page.click(`.mapc[data-m="${map}"]`); await page.waitForTimeout(150);
  await page.evaluate(() => { startPick = 'left'; });
  await page.click('#bMapGo'); await page.waitForTimeout(300);
  await page.evaluate(() => {
    game.countdown = 0; hideCountdown(); updateIntro(); for (const s of game.sides) s.aiT = 1e9; paused = false;
    for (const id of ['tipLanes']) { const t = document.getElementById(id); if (t) t.remove(); }
    document.getElementById('toasts').innerHTML = '';
    for (const f of game.fog) { f.vis.fill(1); f.exp.fill(1); }
    window.__run = s => { for (let i = 0; i < Math.round(s * 60); i++) { for (const sd of game.sides) sd.aiT = 1e9; update(game, TICK); } refreshUI(true); };
    window.__look = (u, v) => { cam.x = u; cam.y = v * DY; clampCam(); };
  });
}

test('Ferals guard Frontier\'s contested site and its Cache; a fight with them; the bounty toast', { skip }, async () => {
  const { page, errors } = await openPage(browser, NARROW);
  await match(page);
  const n = await page.evaluate(() => { const me = myS(); // scouts out of the packs' reach, for vision
    for (const P of game.x7h.pk) { const e = spawnUnit(game, me, 'rifle', P.at[0] - 240, P.at[1] + 60); ctlHold(e, e.u, e.v); e.moving = false; }
    __run(0.2); const P = game.x7h.pk[0]; __look(P.at[0] - 60, P.at[1]); paused = true; for (const f of game.fog) f.vis.fill(1); return game.guards.filter(x => x.f7h !== undefined).length; });
  assert.strictEqual(n, 11);
  await page.waitForTimeout(250); await snap(page, 'site');
  await page.evaluate(() => { const P = game.x7h.pk[2]; __look(P.at[0] - 60, P.at[1]); });
  await page.waitForTimeout(250); await snap(page, 'cache');
  // a fight: Marines and Tanks into the site's pack
  await page.evaluate(() => { const P = game.x7h.pk[0], me = myS();
    for (let k = 0; k < 8; k++) { const e = spawnUnit(game, me, k < 5 ? 'rifle' : 'tank', P.at[0] - 150 + (k % 4) * 16, P.at[1] - 30 + Math.floor(k / 4) * 24); command(game, me, [e.id], 'attack', P.at[0], P.at[1]); }
    __look(P.at[0] - 40, P.at[1]); paused = false; __run(4.5); paused = true; for (const f of game.fog) f.vis.fill(1); });
  await page.waitForTimeout(250); await snap(page, 'fight');
  const hurt = await page.evaluate(() => game.guards.filter(x => x.f7h === 0).some(x => x.hp < x.maxHp));
  assert.ok(hurt, 'the pack is in a fight');
  // the bounty toast
  const t = await page.evaluate(() => { for (const x of game.guards) if (x.f7h === 0) damage(game, x, 1e5, 'rifle', myS()); __run(0.1); handleEvents(); game.events.length = 0; return document.getElementById('toasts').textContent; });
  assert.match(t, /Feral pack cleared/);
  assert.deepStrictEqual(errors, []);
  await page.close();
});

test('Frontier v2: the back ramp from the base plateau', { skip }, async () => {
  const { page, errors } = await openPage(browser, NARROW);
  await match(page);
  const br = await page.evaluate(() => { const p = MAP.backRamp[myS()]; __look(p[0] + 40, p[1] - 40); paused = true; for (const f of game.fog) f.vis.fill(1); return p; });
  assert.ok(br);
  await page.waitForTimeout(250); await snap(page, 'backramp');
  assert.deepStrictEqual(errors, []);
  await page.close();
});

test('the Codex\'s Neutral page shows both Ferals; How to Play explains the guardians', { skip }, async () => {
  const { page, errors } = await openPage(browser, NARROW);
  await page.evaluate(() => openCodex('neutral')); await page.waitForTimeout(400);
  const txt = await page.evaluate(() => document.getElementById('codex').textContent);
  assert.match(txt, /Feral Brute/); assert.match(txt, /Feral Howler/); assert.match(txt, /100 credits/);
  const drawn = await page.evaluate(() => [...document.querySelectorAll('canvas.cxi[data-f="neutral"]')].map(c => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) n++; return n; }));
  assert.strictEqual(drawn.length, 2); assert.ok(drawn.every(n => n > 200), 'both pictures drawn ' + drawn);
  await snap(page, 'codex');
  await page.evaluate(() => openCodex('how')); await page.waitForTimeout(200);
  assert.match(await page.evaluate(() => document.getElementById('codex').textContent), /Feral guardians/);
  assert.deepStrictEqual(errors, []);
  await page.close();
});

test('Settings: Sharpness Smooth / Sharpest on a 3× screen changes only the drawing size; the Test Range switch', { skip }, async () => {
  const { page, errors } = await openPage(browser, NARROW, { dsf: 3 });
  await page.evaluate(() => showSettings()); await page.waitForTimeout(200);
  assert.strictEqual(await page.evaluate(() => SHARP7.v), 'smooth');
  await snap(page, 'sharpness');
  await page.reload(); await page.waitForTimeout(300);
  await match(page);
  const a = await page.evaluate(() => ({ dpr: V.dpr, w: cv.width, cw: V.cw }));
  assert.strictEqual(a.dpr, 2); assert.strictEqual(a.w, Math.round(a.cw * 2));
  const h0 = await page.evaluate(() => { paused = true; const s = JSON.stringify(serialize(game)); return s.length; });
  await page.evaluate(() => sharpSet7('sharpest')); await page.waitForTimeout(150);
  const b = await page.evaluate(() => ({ dpr: V.dpr, w: cv.width, cw: V.cw, key: localStorage.getItem('extinctionEvent.sharp') }));
  assert.strictEqual(b.dpr, 3); assert.strictEqual(b.w, Math.round(b.cw * 3)); assert.strictEqual(b.key, 'sharpest');
  assert.strictEqual(await page.evaluate(() => JSON.stringify(serialize(game)).length), h0, 'the match unchanged');
  await page.evaluate(() => sharpSet7('smooth'));
  assert.strictEqual(await page.evaluate(() => V.dpr), 2);
  assert.deepStrictEqual(errors, []);
  await page.close();
  const { page: p2 } = await openPage(browser, NARROW);
  assert.ok(await p2.evaluate(() => TR_RW.some(r => r[0] === 'b7h' && /7h/.test(r[1]))));
  await p2.close();
});
