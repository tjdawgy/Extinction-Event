// v3.04 production badges on the Build cards, in a real browser (headless Chromium): every faction's buildings carry the
// badge their data calls for (credits, energy, army size, infantry, vehicles, aircraft, defence, signature star), in the
// card's top-left corner, clear of the picture's drawn pixels, the name, the cost, the count badge and the "SIG PAD" label;
// the long-press info card shows the same badge. Screenshots of the Build tab for all three factions at 667×375 and
// 858×396: tests/screenshots/badges-<faction>-<width>.png (-end: scrolled to the last card; badges-info-<faction>.png: the info card) (docs/screenshots with EE_DOC_SHOTS=1).
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { findPlaywright, PHONE, NARROW, openPage } = require('./browser-kit');

const pw = findPlaywright();
const skip = !pw && 'playwright not installed';
const OUT = process.env.EE_DOC_SHOTS ? path.join(__dirname, '..', 'docs', 'screenshots') : path.join(__dirname, 'screenshots');
let browser;
test.before(async () => { if (pw) { browser = await pw.chromium.launch(); fs.mkdirSync(OUT, { recursive: true }); } });
test.after(async () => { if (browser) await browser.close(); });

// what each role gives: the same for every faction (the roles are shared; the names differ)
const WANT = { refinery: 'c', reactor: 'e', habitat: 'p', barracks: 'inf', factory: 'arm', techlab: 'air', turret: 'def', sigA: 'sig', sigB: 'sig' };
const FACS = ['lastfist', 'bloomhost', 'axiarchs'];

const startAs = (page, fac) => page.evaluate(fac => {
  facPick.me = fac; facPick.foe = 'lastfist'; startGame();
  game.countdown = 0; hideCountdown(); paused = true; updateIntro(); refreshUI(true);
}, fac);

// every card's boxes, and the picture's drawn pixels (alpha over 24) in page coordinates
const measure = page => page.evaluate(() => [...document.querySelectorAll('#cards .card')].map(el => {
  const R = e => { if (!e) return null; const r = e.getBoundingClientRect(); return r.width && r.height ? { x0: r.left, y0: r.top, x1: r.right, y1: r.bottom } : null; };
  const b = el.querySelector('.badge'), was = [b.textContent, b.className]; b.textContent = '3'; b.classList.add('show'); // the count badge, shown
  const cv = el.querySelector('.ic'), cr = cv.getBoundingClientRect(), px = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data;
  let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
  for (let y = 0; y < cv.height; y++) for (let x = 0; x < cv.width; x++) if (px[(y * cv.width + x) * 4 + 3] > 24) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const kx = cr.width / cv.width, ky = cr.height / cv.height;
  const o = { type: el.dataset.type, name: el.querySelector('.nm').textContent, kind: (el.querySelector('.pb') || { className: '' }).className.replace(/^pb pb-/, ''),
    n: el.querySelectorAll('.pb').length, card: R(el), pb: R(el.querySelector('.pb')), cost: R(el.querySelector('.cost')), nm: R(el.querySelector('.nm')), count: R(b), sig: R(el.querySelector('.path.sg')),
    art: x1 < 0 ? null : { x0: cr.left + x0 * kx, y0: cr.top + y0 * ky, x1: cr.left + (x1 + 1) * kx, y1: cr.top + (y1 + 1) * ky } };
  b.textContent = was[0]; b.className = was[1];
  return o;
}));
const hit = (a, b) => a && b && a.x0 < b.x1 - 0.5 && b.x0 < a.x1 - 0.5 && a.y0 < b.y1 - 0.5 && b.y0 < a.y1 - 0.5;

test('production badges: prodKind reads every faction\'s buildings from their data', { skip }, async () => {
  const { page, errors } = await openPage(browser, PHONE);
  const r = await page.evaluate(F => Object.fromEntries(F.map(f => [f, Object.fromEntries(BUILD_ORDER.filter(t => BD(f, t)).map(t => [t, prodKind(f, t)]))])), FACS);
  for (const f of FACS) assert.deepStrictEqual(r[f], WANT, f);
  assert.deepStrictEqual(errors, []);
  await page.close();
});

for (const dev of [NARROW, PHONE]) test(`production badges on every Build card, all three factions, ${dev.width}×${dev.height}`, { skip }, async () => {
  for (const fac of FACS) {
    const { page, errors } = await openPage(browser, dev);
    await startAs(page, fac);
    const cards = await measure(page);
    await page.screenshot({ path: path.join(OUT, `badges-${fac}-${dev.width}.png`) });
    if (await page.evaluate(() => { const w = document.getElementById('cards'); if (w.scrollWidth <= w.clientWidth) return false; w.scrollLeft = w.scrollWidth; return true; })) {
      await page.waitForTimeout(100);
      await page.screenshot({ path: path.join(OUT, `badges-${fac}-${dev.width}-end.png`) });
    }
    assert.deepStrictEqual(cards.map(c => c.type).sort(), Object.keys(WANT).sort(), fac + ': one card per building');
    for (const c of cards) {
      const at = `${fac} ${c.name} (${c.type})`;
      assert.strictEqual(c.n, 1, at + ': one badge');
      assert.strictEqual(c.kind, WANT[c.type], at + ': the right badge');
      assert.ok(c.pb.x1 - c.pb.x0 >= 17 && c.pb.y1 - c.pb.y0 >= 17, at + ': readable size');
      assert.ok(c.pb.x0 >= c.card.x0 && c.pb.y0 >= c.card.y0 && c.pb.x0 - c.card.x0 < 8 && c.pb.y0 - c.card.y0 < 8, at + ': in the top-left corner');
      assert.ok(c.art, at + ': picture drawn');
      for (const [k, box] of [['picture', c.art], ['name', c.nm], ['cost', c.cost], ['count badge', c.count], ['SIG PAD label', c.sig]]) assert.ok(!hit(c.pb, box), `${at}: badge clear of the ${k} ${JSON.stringify([c.pb, box])}`);
    }
    // a signature card never shows the count badge (one of each at a time: with one built it reads "Already built"), so
    // the SIG PAD label may use that corner; checked by building one
    const sg = await page.evaluate(() => { const s = myS(); game.sides[s].res.c = game.sides[s].res.e = 9999; const ok = tryBuild(game, s, 'sigA'); refreshUI(true);
      const el = document.querySelector('#cards .card[data-type="sigA"]'); return { ok: !!ok, shown: el.querySelector('.badge').classList.contains('show'), cost: el.querySelector('.cost').textContent }; });
    assert.ok(sg.ok && !sg.shown && /Already built/.test(sg.cost), fac + ': no count badge on a signature card ' + JSON.stringify(sg));
    // the info card (long press) carries the same badge
    await page.evaluate(() => showInfo('b', 'refinery'));
    assert.strictEqual(await page.evaluate(() => document.querySelector('#infoPb .pb').className), 'pb pb-c');
    if (dev === PHONE) await page.screenshot({ path: path.join(OUT, `badges-info-${fac}.png`) });
    await page.evaluate(() => showInfo('b', 'techlab'));
    assert.strictEqual(await page.evaluate(() => document.querySelector('#infoPb .pb').className), 'pb pb-air');
    await page.evaluate(() => showInfo('u', UNIT_ORDER[0]));
    assert.ok(await page.evaluate(() => document.getElementById('infoPb').classList.contains('hide')), 'no badge on a unit card');
    await page.evaluate(() => hideInfo());
    assert.deepStrictEqual(errors, []);
    await page.close();
  }
});
