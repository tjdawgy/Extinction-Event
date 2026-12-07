// v3.17 (batch 7g) in a real browser at 667×375: Frontier on map select (the Experimental tag, the preview); a claim from the site's
// panel, the structure building, a pad's build panel, a Barracks there, the structure falling and its Barracks shut down; the three
// expansion structures; the flood at Stage 3 (flat water, the high ground dry) and its banner; the Codex entry and How to Play line;
// the Test Range switch and the event preview's Frontier entry.
// Screenshots: tests/screenshots/map7g-*.png (docs/screenshots with EE_DOC_SHOTS=1).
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
const snap = async (page, name) => { fs.mkdirSync(OUT, { recursive: true }); await page.screenshot({ path: path.join(OUT, `map7g-${name}.png`) }); };

async function match(page, me = 'lastfist', foe = 'bloomhost', shot) {
  await page.click(`#meSeg [data-f="${me}"]`); await page.click(`#foeSeg [data-f="${foe}"]`); await page.click('#bPlay');
  await page.click('.mapc[data-m="frontier"]'); await page.waitForTimeout(150);
  if (shot) await snap(page, shot);
  await page.evaluate(() => { startPick = 'left'; });
  await page.click('#bMapGo'); await page.waitForTimeout(300);
  await page.evaluate(() => {
    game.countdown = 0; hideCountdown(); updateIntro(); for (const s of game.sides) s.aiT = 1e9; paused = false;
    for (const id of ['tipLanes']) { const t = document.getElementById(id); if (t) t.remove(); }
    document.getElementById('toasts').innerHTML = '';
    for (const f of game.fog) { f.vis.fill(1); f.exp.fill(1); }
    window.__gscr = (u, v) => { const r = cv.getBoundingClientRect(), w = P(u, v); return [r.left + (w.x - cam.x) * V.S + V.cw / 2, r.top + (w.y - YB()) * V.S + V.A]; };
    window.__run = s => { for (let i = 0; i < Math.round(s * 60); i++) { for (const sd of game.sides) sd.aiT = 1e9; update(game, TICK); } game.events.length = 0; refreshUI(true); };
    window.__look = (u, v) => { cam.x = u; cam.y = v * DY; clampCam(); };
    const S = game.sides[myS()]; S.res.c = 5000; S.res.e = 2000;
  });
}

test('Frontier on map select: listed with the Experimental tag and a preview', { skip }, async () => {
  const { page, errors } = await openPage(browser, NARROW);
  await page.click('#bPlay');
  const card = await page.$('.mapc[data-m="frontier"]'); assert.ok(card, 'listed');
  assert.match(await card.textContent(), /Experimental/);
  await card.click(); await page.waitForTimeout(150);
  const drawn = await page.evaluate(() => { const c = document.querySelector('.mapc[data-m="frontier"] canvas'); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) n++; return n; });
  assert.ok(drawn > 500, 'the preview is drawn');
  await snap(page, 'select');
  assert.deepStrictEqual(errors, []);
  await page.close();
});

test('claim a site, build the Outpost, a Barracks on its pad; the Outpost falls and the Barracks shuts down', { skip }, async () => {
  const { page, errors } = await openPage(browser, NARROW);
  await match(page, 'lastfist', 'bloomhost');
  const i = await page.evaluate(() => { const me = myS(), i = MAP.sites.findIndex(S => S.kind === 'safe' && S.near === me), S = MAP.sites[i];
    const m = spawnUnit(game, me, 'rifle', S.at[0] + 50, S.at[1] + 20); ctlHold(m, m.u, m.v); m.moving = false; __look(...S.at); refreshUI(true); return i; });
  await page.waitForTimeout(150);
  let [x, y] = await page.evaluate(i => __gscr(...MAP.sites[i].at), i);
  await page.mouse.click(x, y); await page.waitForTimeout(200);
  const p = await page.evaluate(() => ({ name: $('bpName').textContent, up: $('bpUp').textContent }));
  assert.match(p.name, /High-ground site/); assert.match(p.up, /Claim · 200\/50/);
  await snap(page, 'claim');
  await page.click('#bpUp'); await page.waitForTimeout(100);
  assert.ok(await page.evaluate(i => { const b = exB7g(game, i); return b && b.type === 'exp7' && !b.built; }, i), 'the Outpost is building');
  await page.evaluate(() => __run(12)); await page.waitForTimeout(150); await snap(page, 'building');
  await page.evaluate(i => { __run(20); __look(...MAP.sites[i].at); }, i); await page.waitForTimeout(150);
  assert.ok(await page.evaluate(i => exB7g(game, i).built, i), 'built');
  [x, y] = await page.evaluate(i => { const q = exPos7(EXP7 + i * 5 + 1); return __gscr(q.u, q.v); }, i);
  await page.mouse.click(x, y); await page.waitForTimeout(200);
  assert.strictEqual(await page.evaluate(() => $('bpName').textContent), 'Expansion pad');
  const c = await page.$('.card[data-type="barracks"]'); assert.ok(c, 'a Barracks card'); await c.click(); await page.waitForTimeout(100);
  await page.evaluate(() => __run(40)); await page.waitForTimeout(150);
  const B = await page.evaluate(i => game.ents.filter(e => e.kind === 'b' && e.slot > EXP7 + i * 5 && e.slot <= EXP7 + i * 5 + 4).map(e => [e.type, e.built]), i);
  assert.deepStrictEqual(B, [['barracks', true]]);
  await snap(page, 'built');
  await page.evaluate(i => { exB7g(game, i).hp = 0; __run(1); __look(...MAP.sites[i].at); refreshUI(true); }, i); await page.waitForTimeout(200);
  assert.ok(await page.evaluate(i => { const b = game.ents.find(e => e.slot === EXP7 + i * 5 + 1); return b && b.hp > 0 && b.off7 === 1; }, i), 'the Barracks stands, shut down');
  await snap(page, 'off');
  assert.deepStrictEqual(errors, []);
  await page.close();
});

test('the three expansion structures: the Outpost, the Hive Bud, the Power Anchor', { skip }, async () => {
  for (const f of ['lastfist', 'bloomhost', 'axiarchs']) {
    const { page, errors } = await openPage(browser, NARROW);
    await match(page, f, f === 'lastfist' ? 'axiarchs' : 'lastfist');
    await page.evaluate(() => { const me = myS(), i = MAP.sites.findIndex(S => S.kind === 'safe' && S.near === me), S = MAP.sites[i];
      const b = mkBuilding(game, me, 'exp7', EXP7 + 5 * i); b.ex7 = i; b.built = true; b.progress = 1; b.hp = b.maxHp; if (b.maxShp) b.shp = b.maxShp;
      const r = mkBuilding(game, me, 'refinery', EXP7 + 5 * i + 2); r.built = true; r.progress = 1; r.hp = r.maxHp;
      __run(0.5); __look(...S.at); refreshUI(true); });
    await page.waitForTimeout(200);
    await snap(page, 'struct-' + f);
    assert.deepStrictEqual(errors, []);
    await page.close();
  }
});

test('the flood at Stage 3: flat water over the basin and the contested sites, the high ground dry; the banner', { skip }, async () => {
  const { page, errors } = await openPage(browser, NARROW);
  await match(page, 'axiarchs', 'bloomhost');
  const r = await page.evaluate(() => { game.t = EV7B.T.frontier.s3 + 12; __run(0.5); const c = MAP.sites.find(S => S.kind === 'contested'); __look(c.at[0] + 60, c.at[1] + 300); refreshUI(true);
    const z = game.x7b.z[0]; return { z, ban: (document.getElementById('ev7b') || {}).textContent || '' }; });
  assert.ok(r.z && r.z.d, 'deep water');
  await page.waitForTimeout(200);
  await snap(page, 'flood');
  assert.deepStrictEqual(errors, []);
  await page.close();
});

test('the Codex has the expansion structures and How to Play has the Expansions section; the Test Range has its switch', { skip }, async () => {
  const { page, errors } = await openPage(browser, NARROW);
  const t = await page.evaluate(() => { openCodex('how'); const how = document.getElementById('cx-expand7'); const a = !!how && /Claim/.test(how.nextElementSibling.textContent);
    const names = []; for (const f of ['lastfist', 'bloomhost', 'axiarchs']) { openCodex(f, 'building:exp7'); names.push(/Outpost|Hive Bud|Power Anchor/.test(document.body.textContent) ? BD(f, 'exp7').name : null); }
    return { a, names, tr: TR_RW.some(([k]) => k === 'b7g'), ev: EV7B_ALL.includes('frontier') }; });
  assert.ok(t.a, 'How to Play: Expansions');
  assert.deepStrictEqual(t.names, ['Outpost', 'Hive Bud', 'Power Anchor']);
  assert.ok(t.tr && t.ev, 'the Test Range switch and the event preview');
  assert.deepStrictEqual(errors, []);
  await page.close();
});
