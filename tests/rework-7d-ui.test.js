// v3.11 (batch 7d) in a real browser at 667×375: Shattered Isles on the map select (with its preview), a match start, aircraft
// capturing a cliff island, high and low tide in each stage (banner, minimap tide line, the water), the Attack lane picker with the
// south lane warned and then closed, the 30:00 Draw, the Test Range's Batch 7d switch and event preview, and Rift Canyon v2's wider
// passage; with batch 7d off Shattered Isles is not listed.
// Screenshots: tests/screenshots/map7d-*.png (docs/screenshots with EE_DOC_SHOTS=1).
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
const snap = async (page, name) => { fs.mkdirSync(OUT, { recursive: true }); await page.screenshot({ path: path.join(OUT, `map7d-${name}.png`) }); };

async function match(me, foe, map = 'isles') {
  const { page, errors } = await openPage(browser, NARROW);
  await page.click(`#meSeg [data-f="${me}"]`); await page.click(`#foeSeg [data-f="${foe}"]`); await page.click('#bPlay');
  await page.click(`.mapc[data-m="${map}"]`); await page.click('#bMapGo'); await page.waitForTimeout(300);
  await page.evaluate(() => { game.countdown = 0; hideCountdown(); updateIntro(); for (const s of game.sides) s.aiT = 1e9; paused = true; const t = document.getElementById('tipLanes'); if (t) t.remove(); });
  return { page, errors };
}
const STEP = `secs => { for (let i = 0; i < secs * 60; i++) { for (const s of game.sides) s.aiT = 1e9; update(game, TICK); for (const e of game.events) { if (e.type === 'ev7b') ev7bUi(e); if (e.type === 'ev7bNode') ev7bNodeUi(e); if (e.type === 'ev7dTide') ev7dUi(e); } game.events.length = 0; } }`;
const view = `(u, v) => { for (const f of game.fog) { f.vis.fill(1); f.exp.fill(1); } $('toasts').innerHTML = ''; camJump(u, v); refreshUI(true); render(ctx, game, game.t, null, -1); }`;
// the event clock to event time t (the Test Range preview's shift)
const AT = `t => { game.x7b.sh = t - game.t; }`;

test('map select: Shattered Isles has a card with its preview; with batch 7d off it is not listed', { skip }, async () => {
  const { page, errors } = await openPage(browser, NARROW);
  await page.click('#bPlay'); await page.click('.mapc[data-m="isles"]'); await page.waitForTimeout(150);
  const r = await page.evaluate(() => { const c = document.querySelector('.mapc[data-m="isles"]'), cv = c.querySelector('canvas'); return { on: c.classList.contains('on'), txt: c.textContent, cv: !!cv && cv.width > 0 }; });
  assert.ok(r.on && /Shattered Isles/.test(r.txt) && r.cv, JSON.stringify(r));
  await page.evaluate(() => document.querySelector('.mapc[data-m="isles"]').scrollIntoView({ inline: 'center' }));
  await snap(page, 'select');
  const off = await page.evaluate(() => { REWORK.b7d = false; showMapSelect(); const n = !!document.querySelector('.mapc[data-m="isles"]'); REWORK.b7d = true; return n; });
  assert.strictEqual(off, false);
  assert.deepStrictEqual(errors, []);
  await page.close();
});

test('a match on Shattered Isles: the start; aircraft capture a cliff island; ground units stay off it', { skip }, async () => {
  const { page, errors } = await match('lastfist', 'axiarchs');
  await page.evaluate(`(${view})(420, 0)`); await snap(page, 'start');
  const r = await page.evaluate(([STEP, view]) => {
    const n = game.nodes.find(x => x.air7 && x.u < 1000);
    const air = [0, 1].map(i => { const e = spawnUnit(game, 0, 'aircraft', 640 + i * 20, -20 + i * 30); return e; });
    const gr = [0, 1, 2].map(i => spawnUnit(game, 0, 'rifle', 620, -40 + i * 20));
    directControl(game, 0); command(game, 0, air.map(e => e.id), 'go', n.u, n.v); command(game, 0, gr.map(e => e.id), 'go', n.u, n.v);
    eval(STEP)(9); eval(view)(n.u, n.v);
    return { prog: n.prog, owner: n.owner, onCliff: gr.filter(e => isleAt(MAP, e.u, e.v) === 2).length };
  }, [STEP, view]);
  assert.ok(r.prog > 0 || r.owner === 0, JSON.stringify(r)); assert.strictEqual(r.onCliff, 0);
  await snap(page, 'aircapture');
  assert.deepStrictEqual(errors, []);
  await page.close();
});

// [stage key, name, event time offsets for low and high tide in that stage]
const T7 = { warn: 855, s1: 900, s2: 1140, s3: 1380 };
const SHOTS = [['stage1', T7.s1 + 20, T7.s1 + 70], ['stage2', T7.s2 + 50, T7.s2 + 20], ['stage3', T7.s3 + 5, T7.s3 + 40]];
test('high and low tide in each stage: the banner names the next high and low tide, the minimap pill too; the water drawn flat', { skip }, async () => {
  const { page, errors } = await match('bloomhost', 'axiarchs');
  const r0 = await page.evaluate(([STEP, AT]) => { eval(AT)(854); eval(STEP)(2); UI7B.until = game.t + 5; refreshUI(true); return { st: game.x7b.st, ext: $('ext').textContent }; }, [STEP, AT]);
  assert.strictEqual(r0.st, 1); assert.match(r0.ext, /sea rises/i);
  for (const [name, lo, hi] of SHOTS) {
    for (const [tag, t] of [['low', lo], ['high', hi]]) {
      const r = await page.evaluate(([STEP, view, AT, t]) => {
        eval(AT)(t - 12); eval(STEP)(12); // let the water settle
        const td = tide7d(EV7B.T.isles, te7b(game)); UI7B.txt = tideText7d({ hi: td.hi, st: game.x7b.st, toHi: td.toHi, toLo: td.toLo }); UI7B.until = game.t + 5;
        eval(view)(1000, 290); refreshUI(true);
        return { hi: td.hi, L: game.x7b.L, st: game.x7b.st, ext: $('ext').textContent, dm: game.nodes.filter(n => n.dm7).map(n => n.id) };
      }, [STEP, view, AT, t]);
      assert.strictEqual(r.hi, tag === 'high', `${name} ${tag}: ${JSON.stringify(r)}`);
      assert.match(r.ext, /High tide in|high again in/, r.ext); assert.match(r.ext, /Low tide in|low again in/, r.ext);
      if (name === 'stage2') assert.strictEqual(r.dm.length > 0, tag === 'high', `Stage 2 nodes dormant only at high tide: ${r.dm}`);
      await snap(page, `${name}-${tag}`);
    }
  }
  assert.deepStrictEqual(errors, []);
  await page.close();
});

test('the Attack lane picker: the south lane warned before Stage 3\'s high tide, greyed out and closed during it; the north open', { skip }, async () => {
  const { page, errors } = await match('lastfist', 'bloomhost');
  await page.evaluate(() => { for (let k = 0; k < 2; k++) for (let i = 0; i < 4; i++) { const e = spawnUnit(game, 0, 'rifle', 500 + i * 20, k ? 60 : -60); e.lane = k; e.holdU = e.u; e.holdV = e.v; e.moving = false; } });
  const pick = async () => {
    await page.evaluate(() => { paused = false; game.speed = 0; }); await page.click('#lanes [data-k="all"]'); await page.click('#cmdbar [data-c="attack"]');
    return page.evaluate(() => [...document.querySelectorAll('#lpick button')].map(b => ({ k: +b.dataset.k, cls: b.className, dis: b.disabled, txt: b.textContent })));
  };
  await page.evaluate(([STEP, AT, t]) => { eval(AT)(t); eval(STEP)(0.3); }, [STEP, AT, T7.s3 + 2]);
  let bs = await pick();
  assert.ok(/warn7/.test(bs[1].cls) && !bs[1].dis && /high tide/.test(bs[1].txt), JSON.stringify(bs));
  await page.evaluate(() => closePick());
  await page.evaluate(([STEP, AT, t]) => { eval(AT)(t); eval(STEP)(0.3); $('toasts').innerHTML = ''; }, [STEP, AT, T7.s3 + 35]);
  bs = await pick(); await page.evaluate(([view]) => { eval(view)(1200, 200); }, [view]); await page.evaluate(() => refreshUI(true));
  assert.ok(/shut7/.test(bs[1].cls) && bs[1].dis && /closed/.test(bs[1].txt), JSON.stringify(bs));
  assert.ok(!bs[0].dis);
  await snap(page, 'south-closed');
  await page.click('#lpick button[data-k="1"]', { force: true });
  assert.ok(await page.isVisible('#lpick'), 'a tap on the closed lane does nothing');
  assert.deepStrictEqual(errors, []);
  await page.close();
});

test('30:00 on Shattered Isles is a Draw from either side', { skip }, async () => {
  const { page, errors } = await openPage(browser, NARROW);
  for (const me of [0, 1]) {
    const r = await page.evaluate(me => {
      useMap('isles'); game = newGame('normal', { map: 'isles', ...(me ? { me: 1 } : {}), factions: ['bloomhost', 'axiarchs'] }); game.countdown = 0; for (const s of game.sides) s.aiT = 1e9;
      game.t = EV7B.limit - 0.5; for (let i = 0; i < 120 && !game.over; i++) update(game, TICK);
      showEnd(); const h = document.querySelector('#box h1');
      return { over: game.over, w: game.winner, how: (game.result || {}).how, title: h && h.textContent };
    }, me);
    assert.ok(r.over && r.w === -1 && r.how === 'draw' && /Draw/.test(r.title), `side ${me}: ${JSON.stringify(r)}`);
  }
  assert.deepStrictEqual(errors, []);
  await page.close();
});

test('the Test Range: Batch 7d has a switch, the event preview runs Shattered Isles', { skip }, async () => {
  const { page, errors } = await openPage(browser, NARROW);
  await page.click('#bRange'); await page.waitForTimeout(200);
  await page.evaluate(() => trSetup && trSetup());
  const r = await page.evaluate(() => ({ has7d: !!document.querySelector('[id^="trRw0b7d"]'), ev: [...document.querySelectorAll('#trEm button')].map(x => x.textContent) }));
  assert.ok(r.has7d, 'the 7d switch'); assert.ok(r.ev.includes('Shattered Isles'), r.ev.join());
  const r2 = await page.evaluate(() => { TR7B.map = 'isles'; TR7B.at = 's3'; startEvent7b(); for (let i = 0; i < 60; i++) update(game, TICK); return { map: MAP.id, st: game.x7b && game.x7b.st, m: game.x7b && game.x7b.m }; });
  assert.strictEqual(r2.map, 'isles'); assert.strictEqual(r2.st, 4); assert.strictEqual(r2.m, 'sea');
  assert.deepStrictEqual(errors, []);
  await page.close();
});

test('Rift Canyon v2: the wider passage with units crossing two abreast', { skip }, async () => {
  const { page, errors } = await match('bloomhost', 'lastfist', 'riftcanyon');
  const r = await page.evaluate(([STEP, view]) => {
    const P = MAP.canyon.pass[0]; const us = [];
    for (let i = 0; i < 8; i++) { const e = spawnUnit(game, 0, i % 2 ? 'ravager' : 'skitterling', P.x - 20 + (i % 2) * 40, 110 + i * 10); e.lane = 1; us.push(e); }
    directControl(game, 0); command(game, 0, us.map(e => e.id), 'go', P.x, -230);
    eval(STEP)(3.5); eval(view)(P.x, -30);
    return { v: MAP.v, w: P.w, in: us.filter(e => pass7c(e.u, e.v) >= 0).length };
  }, [STEP, view]);
  assert.strictEqual(r.v, 2); assert.strictEqual(r.w, 40); assert.ok(r.in >= 2, JSON.stringify(r));
  await snap(page, 'rift-passage');
  assert.deepStrictEqual(errors, []);
  await page.close();
});
