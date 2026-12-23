// v3.21 (batch 9b) in a real browser at 667×375: the computer's personality comes from its faction's roster, is never shown during the
// match, and is named on the end screen; How to Play's lines on AI personalities; the Test Range switch.
// Screenshots: tests/screenshots/b9b-*.png (docs/screenshots with EE_DOC_SHOTS=1).
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const { findPlaywright, NARROW, openPage } = require('./browser-kit');
const pw = findPlaywright(), skip = !pw && 'Playwright not installed';
let browser;
test.before(async () => { if (pw) browser = await pw.chromium.launch(); });
test.after(async () => { if (browser) await browser.close(); });
const OUT = process.env.EE_DOC_SHOTS ? path.join(__dirname, '..', 'docs', 'screenshots') : path.join(__dirname, 'screenshots');
const snap = async (page, name) => { fs.mkdirSync(OUT, { recursive: true }); await page.screenshot({ path: path.join(OUT, `b9b-${name}.png`) }); };

test('the end screen names the personality; nothing names it before', { skip }, async () => {
  const { page, errors } = await openPage(browser, NARROW);
  await page.evaluate(() => { facPick.foe = 'bloomhost'; }); await page.click('#bPlay'); await page.click('.mapc[data-m="classic"]'); await page.waitForTimeout(120); await page.click('#bMapGo'); await page.waitForTimeout(250);
  const A = await page.evaluate(() => { const P = game.sides[foeS()].persona; game.countdown = 0; hideCountdown(); updateIntro(); for (let i = 0; i < 60 * 20; i++) update(game, TICK); refreshUI(true); drawNow(); return { who: P.who9, name: personaName(P), known: Object.keys(ROSTER9.bloomhost).includes(P.who9), text: document.body.innerText }; });
  assert.ok(A.known && A.name, JSON.stringify(A.who)); assert.ok(!A.text.includes(A.name) && !/You faced/.test(A.text), 'not shown during the match');
  await page.evaluate(() => { game.sides[foeS()].hq.hp = 0; game.over = true; game.winner = myS(); game.result = { how: 'hq' }; showEnd(); }); await page.waitForTimeout(150);
  const t = await page.evaluate(() => document.body.innerText); assert.ok(t.includes(`You faced ${A.name}`), t.slice(0, 300)); await snap(page, 'end'); assert.deepStrictEqual(errors, []); await page.close();
});
test('How to Play explains the personalities and lists every faction\'s', { skip }, async () => {
  const { page, errors } = await openPage(browser, NARROW);
  const R = await page.evaluate(() => { openCodex('how'); const h = document.getElementById('cx-ai9'); h.scrollIntoView(); return { t: h.nextElementSibling.innerText, names: Object.values(ROSTER9).flatMap(r => Object.keys(r).map(k => WHO9[k].replace('The ', '').replace(' Commander', ''))) }; });
  for (const n of R.names) assert.ok(R.t.includes(n), n); await page.waitForTimeout(100); await snap(page, 'howto'); assert.deepStrictEqual(errors, []); await page.close();
});
