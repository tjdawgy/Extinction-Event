// v3.13 (batch 7e) in a real browser at 667×375: the new main menu (Campaign and Multiplayer "Coming soon", Military Command,
// Ground Assault, Settings), the Military Command menu (Play, Test Range, Codex, Back; a saved match still resumes), The Citadel on
// the map select (with its preview), a match start, a gate siege, aircraft and burrowers inside the walls, the Stage 2 breach, the
// Stage 3 collapse, the 10 s ripple line and high-tide banner on Shattered Isles, and the Test Range's Batch 7e switch.
// Screenshots: tests/screenshots/map7e-*.png (docs/screenshots with EE_DOC_SHOTS=1).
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
const snap = async (page, name) => { fs.mkdirSync(OUT, { recursive: true }); await page.screenshot({ path: path.join(OUT, `map7e-${name}.png`) }); };
const fits = page => page.evaluate(() => { const b = document.getElementById('box'), btn = [...b.querySelectorAll('.mmenu button, .mrow button')].filter(x => x.offsetParent), r = btn.map(x => x.getBoundingClientRect());
  return { sh: b.scrollHeight, ch: b.clientHeight, sw: document.documentElement.scrollWidth, w: innerWidth, h: innerHeight, minH: Math.min(...r.map(q => q.height)), inView: r.every(q => q.top >= 0 && q.bottom <= innerHeight && q.left >= 0 && q.right <= innerWidth) }; });

async function match(me, foe, map = 'citadel') {
  const { page, errors } = await openPage(browser, NARROW);
  await page.click(`#meSeg [data-f="${me}"]`); await page.click(`#foeSeg [data-f="${foe}"]`); await page.click('#bPlay');
  await page.click(`.mapc[data-m="${map}"]`); await page.click('#bMapGo'); await page.waitForTimeout(300);
  await page.evaluate(() => { game.countdown = 0; hideCountdown(); updateIntro(); for (const s of game.sides) s.aiT = 1e9; paused = true; const t = document.getElementById('tipLanes'); if (t) t.remove(); });
  return { page, errors };
}
const STEP = `secs => { for (let i = 0; i < secs * 60; i++) { for (const s of game.sides) s.aiT = 1e9; update(game, TICK); for (const e of game.events) { if (e.type === 'ev7b') ev7bUi(e); if (e.type === 'ev7dTide') ev7dUi(e); if (/^ev7e/.test(e.type)) ev7eUi(e); } game.events.length = 0; } }`;
const view = `(u, v) => { for (const f of game.fog) { f.vis.fill(1); f.exp.fill(1); } $('toasts').innerHTML = ''; camJump(u, v); refreshUI(true); render(ctx, game, game.t, null, -1); }`;
const AT = `t => { game.x7b.sh = t - game.t; }`;

test('the main menu: Campaign, Multiplayer, Military Command, Ground Assault, Settings, in that order; fits 667x375; Coming soon does nothing else', { skip }, async () => {
  const { page, errors } = await openPage(browser, NARROW, { menu: 'main' });
  const ids = await page.evaluate(() => [...document.querySelectorAll('#box .mmenu button')].map(b => [b.id, b.firstChild.textContent.trim()]));
  assert.deepStrictEqual(ids, [['bCampaign', 'Campaign'], ['bMulti', 'Multiplayer'], ['bMC', 'Military Command'], ['bGA', 'Ground Assault'], ['bSettings', 'Settings']]);
  assert.match(await page.textContent('#box h1'), /Extinction\s*Event/, 'the title kept');
  const f = await fits(page); assert.ok(f.sh <= f.ch + 1 && f.sw <= f.w && f.inView, 'no scrolling: ' + JSON.stringify(f)); assert.ok(f.minH >= 40, 'easy to tap: ' + f.minH);
  await snap(page, 'menu');
  for (const id of ['bCampaign', 'bMulti']) {
    const r = await page.evaluate(id => { const b = document.getElementById(id); return { dim: parseFloat(getComputedStyle(b).opacity) < 0.8, tag: b.querySelector('.tag') && b.querySelector('.tag').textContent }; }, id);
    assert.ok(r.dim && r.tag === 'Coming soon', JSON.stringify(r));
    await page.click('#' + id, { force: true }); await page.waitForTimeout(150); // (aria-disabled: Playwright would wait for it to be enabled; a tap still works)
    const s = await page.evaluate(() => ({ toast: document.getElementById('toasts').textContent, menu: !!document.getElementById('bMC'), game: !!game, url: location.href }));
    assert.match(s.toast, /coming soon/i); assert.ok(s.menu && !s.game, 'still on the main menu, no match'); assert.ok(!/ground-assault/.test(s.url));
    if (id === 'bCampaign') await snap(page, 'soon');
    await page.evaluate(() => { document.getElementById('toasts').innerHTML = ''; });
  }
  // Settings unchanged: opens and comes back to the main menu
  await page.click('#bSettings'); await page.waitForTimeout(200); assert.ok(await page.isVisible('#bSetBack')); await page.click('#bSetBack');
  assert.ok(await page.isVisible('#bMC'), 'back at the main menu');
  assert.deepStrictEqual(errors, []);
  await page.close();
});

test('Ground Assault: the button points at its start page (ground-assault/)', { skip }, async () => {
  const { page, errors } = await openPage(browser, NARROW, { menu: 'main' });
  await page.route('**/ground-assault/**', r => r.fulfill({ status: 200, contentType: 'text/html', body: '<!doctype html><title>stub</title>' })); // the folder is not part of this test
  assert.strictEqual(await page.evaluate(() => GA_HREF), 'ground-assault/');
  const url = page.url();
  await page.click('#bGA'); // v3.15: opens its start page in a frame on top of the RTS page (tests/ga-frame-ui.test.js)
  await page.waitForFunction(() => GA.el && /\/ground-assault\/$/.test(GA.el.src));
  assert.strictEqual(page.url(), url, 'the RTS page stays');
  assert.deepStrictEqual(errors, []);
  await page.close();
});

test('Military Command: Play, Test Range, Codex and Back; the setup; fits 667x375; a saved match still resumes', { skip }, async () => {
  const { page, errors } = await openPage(browser, NARROW, { menu: 'main' });
  await page.click('#bMC'); await page.waitForTimeout(150);
  assert.match(await page.textContent('#box h1'), /Military\s*Command/);
  const ids = await page.evaluate(() => [...document.querySelectorAll('#box .mrow button')].map(b => b.id));
  assert.deepStrictEqual(ids, ['bPlay', 'bRange', 'bCodex', 'bBack']);
  assert.ok(await page.isVisible('#diffSeg') && await page.isVisible('#meSeg') && await page.isVisible('#foeSeg'), 'the match setup');
  const f = await fits(page); assert.ok(f.sh <= f.ch + 1 && f.sw <= f.w && f.inView, 'no scrolling: ' + JSON.stringify(f)); assert.ok(f.minH >= 34, 'easy to tap: ' + f.minH);
  await snap(page, 'command');
  // Play: the battlefield screen; its Back returns here
  await page.click('#bPlay'); await page.waitForTimeout(150); assert.ok(await page.isVisible('#bMapGo')); await page.click('#bMapBack'); await page.waitForTimeout(100);
  assert.ok(await page.isVisible('#bRange'), 'back at Military Command');
  // Codex: opens over the menu, closes back to it
  await page.click('#bCodex'); await page.waitForTimeout(200); assert.ok(await page.isVisible('#codex')); await page.click('#cxX'); assert.ok(await page.isVisible('#bRange'));
  // Test Range: opens, its exit returns here
  await page.click('#bRange'); await page.waitForTimeout(300); assert.ok(await page.evaluate(() => TR.on)); await page.evaluate(() => document.getElementById('trExit').click()); await page.waitForTimeout(200);
  assert.ok(await page.isVisible('#bRange') && await page.evaluate(() => !TR.on), 'the Test Range exits to Military Command');
  // Back: the main menu
  await page.click('#bBack'); assert.ok(await page.isVisible('#bMC'));
  // a saved match and the difficulty still load
  await page.evaluate(() => { showMC(); document.getElementById('bPlay').click(); }); await page.click('#bMapGo'); await page.waitForTimeout(200);
  await page.evaluate(() => { game.countdown = 0; for (let i = 0; i < 120; i++) update(game, TICK); saveGame(); running = false; game = null; });
  await page.reload(); await page.waitForTimeout(300);
  await page.click('#bMC'); assert.ok(await page.isVisible('#bResume'), 'Resume match');
  await page.click('#bResume'); await page.waitForTimeout(300); assert.strictEqual(await page.textContent('#box h1'), 'Match restored');
  assert.deepStrictEqual(errors, []);
  await page.close();
});

test('map select: The Citadel has a card with its preview; with batch 7e off it is not listed', { skip }, async () => {
  const { page, errors } = await openPage(browser, NARROW);
  await page.click('#bPlay'); await page.click('.mapc[data-m="citadel"]'); await page.waitForTimeout(150);
  const r = await page.evaluate(() => { const c = document.querySelector('.mapc[data-m="citadel"]'), cv = c.querySelector('canvas'); return { on: c.classList.contains('on'), txt: c.textContent, cv: !!cv && cv.width > 0 }; });
  assert.ok(r.on && /The Citadel/.test(r.txt) && r.cv, JSON.stringify(r));
  await page.evaluate(() => document.querySelector('.mapc[data-m="citadel"]').scrollIntoView({ inline: 'center' }));
  await snap(page, 'select');
  const off = await page.evaluate(() => { REWORK.b7e = false; showMapSelect(); const n = !!document.querySelector('.mapc[data-m="citadel"]'); REWORK.b7e = true; return n; });
  assert.strictEqual(off, false);
  assert.deepStrictEqual(errors, []);
  await page.close();
});

test('a match on The Citadel: the start, a gate siege, aircraft and burrowers inside, the Stage 2 breach, the Stage 3 collapse', { skip }, async () => {
  const { page, errors } = await match('bloomhost', 'lastfist');
  await page.evaluate(`(${view})(1150, 0)`); await snap(page, 'start');
  // the gate siege: side 1 holds the Gun; side 0's ground army masses outside its reach at the west gate
  const sg = await page.evaluate(([STEP, view]) => {
    const G = game.nodes.find(n => n.t7 === 'gun'); G.owner = 1; G.prog = -100; const s0 = game.sides[0]; s0.persona = { kind: 'aggressor' }; s0.stance = 'attack'; s0.stanceAt = game.t; s0.direct = false;
    const army = []; for (let i = 0; i < 14; i++) { const e = spawnUnit(game, 0, i % 3 ? 'skitterling' : 'spitter', 420 + (i % 5) * 18, -40 + Math.floor(i / 5) * 30); e.lane = 1; army.push(e); }
    for (let i = 0; i < 4; i++) spawnUnit(game, 1, 'rifle', 1150 + (i - 1.5) * 30, -10);
    siege7e(game, 0, army, 1); eval(STEP)(12); eval(view)(880, 0);
    return { sg: army.filter(u => u.c7e && u.c7e.k === 'sg').length, out: army.every(u => Math.hypot(u.u - G.u, u.v - G.v) > N7.gun.range) };
  }, [STEP, view]);
  assert.ok(sg.sg >= 10 && sg.out, JSON.stringify(sg)); await snap(page, 'siege');
  // aircraft over and Gorebores under the walls
  const inn = await page.evaluate(([STEP, view]) => {
    for (const e of game.ents) if (e.kind === 'u') e.hp = 0; game.ents = game.ents.filter(e => e.kind !== 'u');
    const V = game.nodes.find(n => n.t7 === 'vault'); directControl(game, 0);
    const air = [0, 1, 2].map(i => spawnUnit(game, 0, 'razor6', 1150 + (i - 1) * 24, -230)), bur = [0, 1].map(i => spawnUnit(game, 0, 'gorebore', 1110 + i * 60, -210));
    command(game, 0, air.map(e => e.id), 'go', V.u, V.v - 30); command(game, 0, bur.map(e => e.id), 'go', V.u + 30, V.v);
    eval(STEP)(5); eval(view)(1150, 0);
    return { air: air.filter(e => inFort7e(MAP, e.u, e.v)).length, bur: bur.filter(e => inFort7e(MAP, e.u, e.v)).length, under: bur.filter(e => e.bur).length };
  }, [STEP, view]);
  assert.ok(inn.air >= 2 && inn.bur + inn.under >= 1, JSON.stringify(inn)); await snap(page, 'inside');
  // Stage 2: the banner 30 s ahead, then the breach
  const s2 = await page.evaluate(([STEP, view, AT]) => {
    for (const e of game.ents) if (e.kind === 'u') e.hp = 0; game.ents = game.ents.filter(e => e.kind !== 'u');
    const T = EV7B.T.citadel; eval(AT)(T.s2 - 31); eval(STEP)(2); eval(view)(1150, 0); const ann = $('ext').textContent;
    return { ann, a2: game.x7b && game.x7e.a2 };
  }, [STEP, view, AT]);
  assert.match(s2.ann, /giant meteor breaks the citadel's (north|south) wall/); await snap(page, 'breach-warn');
  const br = await page.evaluate(([STEP, view]) => { eval(STEP)(31); const X = game.x7e; eval(view)(1150, X.bk === 's' ? 60 : -60); return { br: X.br.slice(), txt: $('ext').textContent }; }, [STEP, view]);
  assert.strictEqual(br.br.length, 2, JSON.stringify(br)); assert.match(br.txt, /wall is broken|storm grows/); await snap(page, 'breach');
  // Stage 3: the collapse
  const s3 = await page.evaluate(([STEP, view, AT]) => { const T = EV7B.T.citadel; eval(AT)(T.s3 - 31); eval(STEP)(2); refreshUI(true); const ann = $('ext').textContent; eval(STEP)(31); eval(view)(1150, 0); return { ann, col: game.x7e.col, walls: wallsUp7e(game).length }; }, [STEP, view, AT]);
  assert.match(s3.ann, /walls collapse/); assert.ok(s3.col && s3.walls === 0, JSON.stringify(s3)); await snap(page, 'collapse');
  assert.deepStrictEqual(errors, []);
  await page.close();
});

test('the 10 s water warning on Shattered Isles: the ripple line where the water will be in 10 s; the high-tide banner 10 s before', { skip }, async () => {
  const { page, errors } = await match('lastfist', 'axiarchs', 'isles');
  const r = await page.evaluate(([STEP, view, AT]) => {
    const T = EV7B.T.isles; eval(AT)(T.s1 + 390); eval(STEP)(5.5); // a low tide; the next high tide in 10 s (announced at 10 s; 9.5 s now)
    eval(view)(1000, -200); const td = tide7d(T, te7b(game)), txt = $('ext').textContent;
    return { toHi: td.toHi, txt, Lt: game.x7b.Lt, L: game.x7b.L, ahead: level7d(T, te7b(game) + 10) };
  }, [STEP, view, AT]);
  assert.ok(Math.abs(r.toHi - 9.5) < 0.2, JSON.stringify(r)); assert.match(r.txt, /High tide in 10 s/); assert.ok(Math.abs(r.Lt - r.ahead) < 1e-6 && r.Lt >= r.L);
  await snap(page, 'ripple');
  assert.deepStrictEqual(errors, []);
  await page.close();
});

test('the Test Range: Batch 7e has a switch, the event preview runs The Citadel', { skip }, async () => {
  const { page, errors } = await openPage(browser, NARROW);
  await page.click('#bRange'); await page.waitForTimeout(200);
  await page.evaluate(() => trSetup && trSetup());
  const r = await page.evaluate(() => ({ has7e: !!document.querySelector('[id^="trRw0b7e"]'), ev: [...document.querySelectorAll('#trEm button')].map(x => x.textContent) }));
  assert.ok(r.has7e, 'the 7e switch'); assert.ok(r.ev.includes('The Citadel'), r.ev.join());
  const r2 = await page.evaluate(() => { TR7B.map = 'citadel'; TR7B.at = 's3'; startEvent7b(); for (let i = 0; i < 60; i++) update(game, TICK); return { map: MAP.id, st: game.x7b && game.x7b.st, col: game.x7e && game.x7e.col }; });
  assert.strictEqual(r2.map, 'citadel'); assert.strictEqual(r2.st, 4); assert.ok(r2.col, 'the walls down in the Stage 3 preview');
  assert.deepStrictEqual(errors, []);
  await page.close();
});
