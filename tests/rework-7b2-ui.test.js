// v3.09 (batch 7b2) in a real browser at 667×375: the Test Range's "Batch 7b2 fixes" switch (on by default, off plays v3.08's
// meteors and Lancer), and a Classic meteor landing on a shielded Axiarch unit (health hit, shields untouched).
// Screenshots: tests/screenshots/map7b2-*.png (docs/screenshots with EE_DOC_SHOTS=1).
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
const snap = async (page, name) => { fs.mkdirSync(OUT, { recursive: true }); await page.screenshot({ path: path.join(OUT, `map7b2-${name}.png`) }); };

test('the Test Range shows the Batch 7b2 switch, on by default; off gives v3.08 numbers for that row', { skip }, async () => {
  const { page, errors } = await openPage(browser, NARROW);
  await page.click('#bRange'); await page.waitForTimeout(200);
  if (await page.evaluate(() => document.getElementById('ov').classList.contains('hide'))) await page.click('#trTool');
  const txt = await page.evaluate(() => document.getElementById('ov').innerText);
  assert.match(txt, /Rework switches/); assert.match(txt, /Batch 7b2 fixes on/);
  assert.ok(await page.evaluate(() => trRw(0).b7b2 === true), 'on by default');
  await page.evaluate(() => { const el = document.querySelector('#trRw0b7b2'); if (el) el.scrollIntoView({ block: 'center' }); });
  await snap(page, 'testrange-switch');
  await page.click('#trRw0b7b2 [data-k="0"], #trRw0b7b2 button:last-child');
  const off = await page.evaluate(() => ({ sw: trRw(0).b7b2, lancer: rwD(game, 'lancer').dmg }));
  assert.deepStrictEqual(off, { sw: false, lancer: 14 });
  assert.deepStrictEqual(errors, []);
  await page.close();
});

test('Classic: a meteor on a shielded Lancer takes health (50 + 8%), shields untouched; screenshot', { skip }, async () => {
  const { page, errors } = await openPage(browser, NARROW);
  await page.evaluate(() => { REWORK.b7c = false; REWORK.b7d = false; }); // v3.10: b7c held off (its meteor: tests/rework-7c.test.js); v3.11: b7d too (tests/rework-7d.test.js)
  await page.click('#meSeg [data-f="axiarchs"]'); await page.click('#foeSeg [data-f="lastfist"]'); await page.click('#bPlay');
  await page.click('.mapc[data-m="classic"]'); await page.click('#bMapGo'); await page.waitForTimeout(300);
  const r = await page.evaluate(() => {
    game.countdown = 0; hideCountdown(); updateIntro(); for (const s of game.sides) s.aiT = 1e9; paused = true;
    const u = spawnUnit(game, 0, 'lancer', 800, 20), sh = u.shp, hp = u.hp;
    impact7b(game, { u: 800, v: 20, r: EV7B.meteor.r });
    for (const f of game.fog) { f.vis.fill(1); f.exp.fill(1); } camJump(800, 20); refreshUI(true); render(ctx, game, game.t, null, -1);
    return { on: !!game.rw.b7b2, shKept: u.shp === sh && sh > 0, lost: Math.round(hp - u.hp), want: Math.round(50 + 0.08 * u.maxHp) };
  });
  await snap(page, 'classic-lancer-hit');
  assert.deepStrictEqual(r, { on: true, shKept: true, lost: 62, want: 62 }); // a Lancer: 150 health, 50 + 12
  assert.deepStrictEqual(errors, []);
  await page.close();
});
