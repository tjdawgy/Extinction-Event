// v2.82 (docs/FACTION_REWORK.md batch 2a) in headless Chromium at 667×375, with real taps: a Gorebore placed in every
// Test Range row, the Codex showing the Gorebore and Severance, and no page errors while the new units fight (burrow,
// eruption, exile, markers). The per-row rework switches are gone (v3.09: batch 2a is permanent).
const test = require('node:test');
const assert = require('node:assert');
const { findPlaywright, NARROW, openPage } = require('./browser-kit');

const pw = findPlaywright();
const skip = !pw && 'playwright not installed';
let browser;
test.before(async () => { if (pw) browser = await pw.chromium.launch(); });
test.after(async () => { if (browser) await browser.close(); });

test('Test Range: the new units fight without errors in every row; Codex lists the new units', { skip }, async () => {
  const { page, errors } = await openPage(browser, NARROW);
  await page.click('#bRange'); await page.waitForTimeout(200);
  await page.click('#trCr button[data-k="3"]'); await page.waitForTimeout(100);
  // place a Gorebore in every row (Every row), then the Infantry blob
  await page.click('#trPr button[data-k="1"]'); await page.click('#trPf button[data-k="bloomhost"]'); await page.click('#trPn button[data-k="3"]');
  await page.click('#trU button[data-type="gorebore"]');
  const y = await page.evaluate(() => { const T = trView(0); return T.y0 + (T.y1 - T.y0) * 0.7; });
  await page.mouse.click(240, y); await page.waitForTimeout(100);
  assert.ok(await page.evaluate(() => TR.games.every(g => g.ents.filter(e => e.side === 0).map(e => e.type)[0] === 'gorebore')), 'every row places a Gorebore');
  await page.click('#trTool'); await page.click('#trQ button[data-i="0"]');
  await page.click('#trGo'); await page.waitForTimeout(6000);
  assert.ok(await page.evaluate(() => TR.games.every(g => g.t > 3 && rangeRead(g).dmg[0] > 0)), 'the fight runs in every row');
  // the Codex shows the new units, not the old
  await page.evaluate(() => { trOff(); showStart(); }); await page.waitForTimeout(100);
  await page.click('#bCodex'); await page.waitForTimeout(100);
  await page.click('#cxTabs [data-t="bloomhost"]'); await page.waitForTimeout(100);
  assert.ok(await page.evaluate(() => !!document.getElementById('cx-u-gorebore') && !document.getElementById('cx-u-bilelobber') && $('cxBody').textContent.includes('Burrowing Evolution')));
  await page.click('#cxTabs [data-t="axiarchs"]'); await page.waitForTimeout(100);
  assert.ok(await page.evaluate(() => !!document.getElementById('cx-u-severance') && !document.getElementById('cx-u-riftmortar')));
  assert.deepStrictEqual(errors, []);
  await page.close();
});
