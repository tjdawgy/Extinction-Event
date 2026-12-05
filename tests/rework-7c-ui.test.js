// v3.10 (batch 7c) in a real browser at 667×375: Rift Canyon on the map select (with its preview), a match start, a passage in
// use, the rockslides at the Warning and Stages 1-3, rubble being cleared (a tap on a pile with units selected), a buried node, the
// Attack lane picker with the Floor blocked, the 30:00 Draw, the Test Range's Rework switches label above its switches and its
// event preview on Rift Canyon; with batch 7c off Rift Canyon is not listed.
// Screenshots: tests/screenshots/map7c-*.png (docs/screenshots with EE_DOC_SHOTS=1).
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
const snap = async (page, name) => { fs.mkdirSync(OUT, { recursive: true }); await page.screenshot({ path: path.join(OUT, `map7c-${name}.png`) }); };

async function match(me, foe) {
  const { page, errors } = await openPage(browser, NARROW);
  await page.click(`#meSeg [data-f="${me}"]`); await page.click(`#foeSeg [data-f="${foe}"]`); await page.click('#bPlay');
  await page.click('.mapc[data-m="riftcanyon"]'); await page.click('#bMapGo'); await page.waitForTimeout(300);
  await page.evaluate(() => { game.countdown = 0; hideCountdown(); updateIntro(); for (const s of game.sides) s.aiT = 1e9; paused = true; const t = document.getElementById('tipLanes'); if (t) t.remove(); });
  return { page, errors };
}
const STEP = `secs => { for (let i = 0; i < secs * 60; i++) { for (const s of game.sides) s.aiT = 1e9; update(game, TICK); for (const e of game.events) { if (e.type === 'ev7b') ev7bUi(e); if (e.type === 'ev7bNode') ev7bNodeUi(e); if (e.type.startsWith('ev7c')) ev7cUi(e); } game.events.length = 0; } }`;
const view = `(u, v) => { for (const f of game.fog) { f.vis.fill(1); f.exp.fill(1); } $('toasts').innerHTML = ''; camJump(u, v); refreshUI(true); render(ctx, game, game.t, null, -1); }`;
// a few units of each side on the Floor and the Rim near the middle
const ARMY = `() => { const g = game, ty = ['rifle', 'tank', 'skitterling']; for (let s = 0; s < 2; s++) for (let k = 0; k < 2; k++) for (let i = 0; i < 4; i++) {
  const u = 1150 + (s ? 1 : -1) * (140 + i * 26), v = laneY(MAP.lanes[k], u) + (i % 2 ? 12 : -12); const e = spawnUnit(g, s, ty[i % 3], u, v); e.lane = k; e.holdU = e.u; e.holdV = e.v; e.moving = false; } }`;

test('map select: Rift Canyon has a card with its preview; with batch 7c off it is not listed', { skip }, async () => {
  const { page, errors } = await openPage(browser, NARROW);
  await page.click('#bPlay'); await page.click('.mapc[data-m="riftcanyon"]'); await page.waitForTimeout(150);
  const r = await page.evaluate(() => { const c = document.querySelector('.mapc[data-m="riftcanyon"]'), cv = c.querySelector('canvas'); return { on: c.classList.contains('on'), txt: c.textContent, cv: !!cv && cv.width > 0 }; });
  assert.ok(r.on && /Rift Canyon/.test(r.txt) && r.cv, JSON.stringify(r));
  await page.evaluate(() => document.querySelector('.mapc[data-m="riftcanyon"]').scrollIntoView({ inline: 'center' }));
  await snap(page, 'select');
  const off = await page.evaluate(() => { REWORK.b7c = false; showMapSelect(); const n = !!document.querySelector('.mapc[data-m="riftcanyon"]'); REWORK.b7c = true; return n; });
  assert.strictEqual(off, false);
  assert.deepStrictEqual(errors, []);
  await page.close();
});

test('a match on Rift Canyon: the start, the canyon, a passage in use', { skip }, async () => {
  const { page, errors } = await match('bloomhost', 'lastfist');
  await page.evaluate(`(${view})(420, 0)`); await snap(page, 'start');
  const r = await page.evaluate(([STEP, view]) => {
    const P = MAP.canyon.pass[0]; for (let i = 0; i < 5; i++) { const e = spawnUnit(game, 0, i < 2 ? 'gorebore' : 'skitterling', P.x - 30 + i * 6, 120 + i * 14); e.lane = 1; e.holdU = undefined; }
    directControl(game, 0); const us = game.ents.filter(e => e.kind === 'u' && e.side === 0); command(game, 0, us.map(e => e.id), 'go', P.x, -230);
    eval(STEP)(4.5); eval(view)(P.x, -40);
    return { in: us.filter(e => pass7c(e.u, e.v) >= 0).length, n: us.length };
  }, [STEP, view]);
  assert.ok(r.in >= 1, JSON.stringify(r));
  await snap(page, 'passage');
  assert.deepStrictEqual(errors, []);
  await page.close();
});

const STAGES = [['warn', 'warning', 1], ['s1', 'stage1', 2], ['s2', 'stage2', 3], ['s3', 'stage3', 4]];
test('the Warning and Stages 1-3: banner, cue, markers and rubble on the field and the minimap; screenshots', { skip }, async () => {
  const { page, errors } = await match('lastfist', 'axiarchs');
  await page.evaluate(`(${ARMY})()`);
  for (const [key, name, k] of STAGES) {
    const r = await page.evaluate(([STEP, view, key]) => {
      const T = EV7B.T[MAP.id], snd = []; const sp = sndPlay; sndPlay = x => { snd.push(x); };
      game.t = T[key] - 0.2; eval(STEP)(0.4); eval(STEP)(key === 'warn' ? 3 : 2.2);
      sndPlay = sp;
      const X = game.x7b; eval(view)(key === 's2' || key === 's3' ? 1150 : 920, 0); UI7B.until = game.t + 5; refreshUI(true);
      return { st: X.st, ext: $('ext').textContent, vis: !$('ext').classList.contains('hide'), snd, mt: X.mt.length, rb: X.rb.map(p => p.k) };
    }, [STEP, view, key]);
    assert.strictEqual(r.st, k, `${key}: ${JSON.stringify(r)}`);
    assert.ok(r.vis && r.ext.length > 10, `${key}: the banner: ${JSON.stringify(r)}`);
    assert.ok(r.snd.includes(k === 1 ? 'siren' : 'rumble'), `${key}: the cue: ${r.snd}`);
    if (k >= 2) assert.ok(r.mt > 0, `${key}: rockfall markers`);
    if (k === 3) assert.strictEqual(r.rb.length, 2); if (k === 4) { assert.strictEqual(r.rb.length, 4); assert.match(r.ext, /25% more damage/); }
    await snap(page, name);
  }
  assert.deepStrictEqual(errors, []);
  await page.close();
});

test('rubble: a tap on a pile with units selected clears it; the buried Supply Cache is dormant and comes back', { skip }, async () => {
  const { page, errors } = await match('lastfist', 'bloomhost');
  const r0 = await page.evaluate(([STEP, view]) => {
    game.t = EV7B.T.riftcanyon.s3 - 0.2; eval(STEP)(0.4); for (const s of game.sides) s.aiT = 1e9; game.x7b.mt = [];
    const p = game.x7b.rb.find(q => q.k === 'm'), n = game.nodes[1];
    const us = []; for (let i = 0; i < 12; i++) { const e = spawnUnit(game, 0, 'rifle', p.u - 120 - (i % 4) * 14, p.v - 24 + Math.floor(i / 4) * 22); e.lane = 1; e.holdU = e.u; e.holdV = e.v; e.moving = false; us.push(e); }
    eval(view)(p.u, p.v); selSet(us, true);
    // the screen point over the pile (toWorld's inverse by search)
    const r = cv.getBoundingClientRect(); let at = null;
    for (let y = 120; y < r.height - 80 && !at; y += 4) for (let x = 120; x < r.width - 60; x += 4) { const w = toWorld(x, y); if (Math.hypot(w.x - p.u, w.y / DY - p.v) < 20) { at = [x, y]; break; } }
    return { at, dm: n.dm7, owner: n.owner, pid: p.i };
  }, [STEP, view]);
  assert.ok(r0.at, 'the pile on screen'); assert.strictEqual(r0.dm, 1, 'the Cache is buried');
  await snap(page, 'buried');
  const r1 = await page.evaluate(([x, y, STEP, view, pid]) => {
    const ok = ctlFieldTap(x, y); const us = myUnits(); const ord = us.filter(e => e.po && e.po.o === 'clear' && e.po.id === pid).length;
    eval(STEP)(6); game.x7b.mt = []; const p = game.x7b.rb.find(q => q.i === pid); eval(view)(p.u, p.v);
    return { ok, ord, hp: p.hp, max: p.max };
  }, [...r0.at, STEP, view, r0.pid]);
  assert.ok(r1.ok && r1.ord === 12 && r1.hp < r1.max, JSON.stringify(r1));
  await snap(page, 'clearing');
  const r2 = await page.evaluate(([STEP, pid]) => { for (let i = 0; i < 80 && game.x7b.rb.some(q => q.i === pid); i++) { eval(STEP)(0.5); game.x7b.mt = []; } return { gone: !game.x7b.rb.some(q => q.i === pid), dm: game.nodes[1].dm7, clr: game.x7b.clr[0] }; }, [STEP, r0.pid]);
  assert.ok(r2.gone && !r2.dm && r2.clr === 1, JSON.stringify(r2));
  assert.deepStrictEqual(errors, []);
  await page.close();
});

test('the Attack lane picker: the Floor warned before a slide, greyed out and closed while rubble blocks it; the Rim open', { skip }, async () => {
  const { page, errors } = await match('lastfist', 'bloomhost');
  await page.evaluate(`(${ARMY})()`);
  const pick = async () => {
    await page.evaluate(() => { paused = false; game.speed = 0; }); await page.click('#lanes [data-k="all"]'); await page.click('#cmdbar [data-c="attack"]');
    return page.evaluate(() => [...document.querySelectorAll('#lpick button')].map(b => ({ k: +b.dataset.k, cls: b.className, dis: b.disabled, txt: b.textContent })));
  };
  await page.evaluate(([STEP]) => { game.t = EV7B.T.riftcanyon.s2 - 20; eval(STEP)(0.2); }, [STEP]);
  let bs = await pick();
  assert.ok(/warn7/.test(bs[1].cls) && !bs[1].dis && /rockslide/.test(bs[1].txt), JSON.stringify(bs));
  await page.evaluate(() => closePick());
  await page.evaluate(([STEP]) => { game.t = EV7B.T.riftcanyon.s2 + 1; eval(STEP)(0.3); $('toasts').innerHTML = ''; }, [STEP]);
  bs = await pick(); await page.evaluate(() => refreshUI(true));
  assert.ok(/shut7/.test(bs[1].cls) && bs[1].dis && /blocked/.test(bs[1].txt), JSON.stringify(bs));
  assert.ok(!bs[0].dis);
  await snap(page, 'lanepick-blocked');
  await page.click('#lpick button[data-k="1"]', { force: true });
  assert.ok(await page.isVisible('#lpick'), 'a tap on the blocked lane does nothing');
  assert.deepStrictEqual(errors, []);
  await page.close();
});

test('30:00 on Rift Canyon is a Draw from either side', { skip }, async () => {
  const { page, errors } = await openPage(browser, NARROW);
  for (const me of [0, 1]) {
    const r = await page.evaluate(me => {
      useMap('riftcanyon'); game = newGame('normal', { map: 'riftcanyon', ...(me ? { me: 1 } : {}), factions: ['bloomhost', 'axiarchs'] }); game.countdown = 0; for (const s of game.sides) s.aiT = 1e9;
      game.t = EV7B.limit - 0.5; for (let i = 0; i < 120 && !game.over; i++) update(game, TICK);
      showEnd(); const h = document.querySelector('#box h1');
      return { over: game.over, w: game.winner, how: (game.result || {}).how, title: h && h.textContent };
    }, me);
    assert.ok(r.over && r.w === -1 && r.how === 'draw' && /Draw/.test(r.title), `side ${me}: ${JSON.stringify(r)}`);
  }
  assert.deepStrictEqual(errors, []);
  await page.close();
});

test('the Test Range: the Rework switches label sits above its switches, Batch 7c has a switch, the event preview runs Rift Canyon', { skip }, async () => {
  const { page, errors } = await openPage(browser, NARROW);
  await page.click('#bRange'); await page.waitForTimeout(200);
  await page.evaluate(() => trSetup && trSetup());
  const r = await page.evaluate(() => {
    const lb = [...document.querySelectorAll('.trg .lbl')].find(x => x.textContent === 'Rework switches'), rw = lb && lb.nextElementSibling;
    const a = lb.getBoundingClientRect(), b = rw.getBoundingClientRect();
    return { above: a.bottom <= b.top + 2, has7c: !!document.querySelector('[id^="trRw0b7c"]'), ev: [...document.querySelectorAll('#trEm button')].map(x => x.textContent) };
  });
  assert.ok(r.above, 'label above'); assert.ok(r.has7c, 'the 7c switch'); assert.ok(r.ev.includes('Rift Canyon'), r.ev.join());
  const r2 = await page.evaluate(() => { TR7B.map = 'riftcanyon'; TR7B.at = 's3'; startEvent7b(); for (let i = 0; i < 60; i++) update(game, TICK); return { map: MAP.id, st: game.x7b && game.x7b.st, rb: game.x7b.rb.length }; });
  assert.strictEqual(r2.map, 'riftcanyon'); assert.strictEqual(r2.st, 4); assert.ok(r2.rb >= 3, JSON.stringify(r2));
  assert.deepStrictEqual(errors, []);
  await page.close();
});
