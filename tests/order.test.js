// v3.44 / GA v0.42: the written Order before each mission (src/ui/order.js; the same block in ground-assault/index.html), and the way from the capped drill through the closing scene "White" to the Campaign screen.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), http = require('http');
const { findPlaywright } = require('./browser-kit');
const ROOT = path.join(__dirname, '..'), rd = (...p) => fs.readFileSync(path.join(ROOT, ...p), 'utf8'), pw = findPlaywright(), skip = !pw && 'playwright not installed';
const OUT = process.env.EE_DOC_SHOTS ? path.join(ROOT, 'ground-assault', 'screenshots') : path.join(__dirname, 'screenshots');
const TEXT = [['Canaan Clinic. Tithe Day.', 'Every adult gives blood. It ships to the Czar Thursday.', 'See Gideon. Check security for the shipment.'], ['Rebel farm. Two hours north.', 'They have water the Czar doesn\'t own.', 'About 200 armed. Destroy them. Shut off the water.']];

test('one part, the same in both pages; both texts word for word', () => {
  const cut = s => { const m = /\/\*<order>\*\/[\s\S]*?\/\*<\/order>\*\//.exec(s); assert.ok(m); return m[0]; }, a = rd('src', 'ui', 'order.js'), g = rd('ground-assault', 'index.html');
  assert.strictEqual(cut(g), cut(a)); const q = s => `'${s.replace(/'/g, '\\\'')}'`, sq = s => s.replace(/', '/g, '\',\'');
  assert.ok(sq(g).includes('[' + TEXT[0].map(q).join(',') + ']')); assert.ok(sq(rd('src', 'ui', 'mission2.js')).includes('[' + TEXT[1].map(q).join(',') + ']'));
});

const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.mp3': 'audio/mpeg' };
async function site(fn, size = { width: 667, height: 375 }, no = null) {
  const server = http.createServer((q, r) => { const u = decodeURIComponent(new URL(q.url, 'http://x').pathname); let f = path.join(ROOT, u); if (f.endsWith('/')) f += 'index.html'; if (no && no.test(u) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
  await new Promise(r => server.listen(0, '127.0.0.1', r)); const b = await pw.chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  try { const ctx = await b.newContext({ viewport: size, hasTouch: true, isMobile: true }); await ctx.addInitScript(() => { try { localStorage.setItem('extinctionEvent.tutorial', '{"seen":1}'); } catch (e) {} }); const page = await ctx.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message)); await page.goto(`http://127.0.0.1:${server.address().port}/`); await page.click('#title'); await page.waitForTimeout(300); await fn(page, errors); } finally { await b.close(); server.close(); }
}
const fits = page => page.evaluate(() => { const s = document.getElementById('orderS'), p = s.firstElementChild, r = p.getBoundingClientRect(), b = s.querySelector('button').getBoundingClientRect(); return { in: r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight && p.scrollHeight <= p.clientHeight + 1, b: b.height >= 44 && b.bottom <= r.bottom, px: parseFloat(getComputedStyle(p).fontSize), t: [...p.querySelectorAll('p')].map(e => e.textContent), up: getComputedStyle(p.querySelector('p')).textTransform }; });

test('mission 2: the Order over the wide view; the battle and the camera wait; not with Try again or Continue; the pause menu shows it again', { skip }, async () => {
  for (const size of [{ width: 667, height: 375 }, { width: 844, height: 390 }]) await site(async (page, errors) => {
    await page.evaluate(() => m2Start('new')); assert.ok(!await page.$('#orderS'), 'the map stands alone first'); await page.waitForSelector('#orderS', { timeout: 15000 });
    const f = await fits(page); assert.ok(f.in && f.b && f.px >= 16, JSON.stringify(f)); assert.deepStrictEqual([f.t, f.up], [TEXT[1], 'uppercase']);
    if (size.width === 844) { await page.waitForTimeout(200); fs.mkdirSync(OUT, { recursive: true }); await page.screenshot({ path: path.join(OUT, 'order-2.png') }); }
    // too early: nothing; then it waits as long as he likes; a pause underneath changes nothing
    assert.deepStrictEqual(await page.evaluate(() => { orderUp(M2_ORDER, { done() { window.early = 1; } }); document.getElementById('orderS').click(); return [!!document.getElementById('orderS'), !!window.early]; }), [true, false]);
    await page.evaluate(() => { document.getElementById('orderS').remove(); M2V.sheet = null; M2V.ord = 1; }); await page.waitForSelector('#orderS');
    const now = () => page.evaluate(() => [game.t, cam.x, M2V.it, paused]), a = await now(); await page.evaluate(() => pauseGame()); await page.waitForTimeout(1300); assert.deepStrictEqual(await now(), a, 'battle and camera stand still'); assert.ok(await page.evaluate(() => document.getElementById('ov').classList.contains('hide')));
    await page.touchscreen.tap(30, 340); assert.ok(!await page.$('#orderS'), 'a tap anywhere'); await page.waitForFunction(() => !M2V.intro && game.t > 0.3, null, { timeout: 20000 }); assert.strictEqual(await page.evaluate(() => !!M2V.sheet || M2V.ord > 0), false);
    // the pause menu
    await page.evaluate(() => pauseGame()); await page.click('#bOrd'); assert.strictEqual(await page.textContent('#orderS button'), 'Back'); await page.waitForTimeout(700); await page.click('#orderS button'); assert.ok(!await page.$('#orderS') && await page.evaluate(() => paused && !!document.getElementById('bRes').offsetParent));
    if (size.width === 667) { for (const how of ['again', 'continue']) { await page.evaluate(h => { m2Start('again'); if (h === 'continue') { m2Save(); m2Start(h); } }, how).catch(async () => page.evaluate(() => m2Start('continue'))); await page.waitForTimeout(1600); assert.ok(!await page.$('#orderS'), how); } await page.evaluate(() => pauseGame()); await page.click('#bRe'); await page.waitForSelector('#orderS', { timeout: 15000 }); }
    assert.deepStrictEqual(errors, []);
  }, size);
});

test('"They\'re not running." once, when the home guard is first seen after the push, before the drill\'s lines; nobody over another', { skip }, async () => {
  await site(async (page, errors) => {
    await page.evaluate(() => { m2Start('again'); window.said = []; window.both = 0; setInterval(() => { const t = document.getElementById('m2r').textContent; if (t && said[said.length - 1] !== t) said.push(t); }, 30); const m = game.m2, e = myUnits()[0]; m.next = 1e9; m.q = []; for (const x of game.ents) if (x.side === 1 && !x.m2h && x.type !== 'rbbarn') { x.hp = 0; x.dead = true; } e.hp = e.maxHp = 1e7; e.cd = 1e9; e.u = game.ents.find(x => x.m2h).u - 120; e.v = 0; for (const x of game.ents) if (x.m2h) { x.hp = x.maxHp = 1e7; } for (const k in M2L) if (k !== 'run' && k !== 'drill') m.said[k] = 1; m.said.drill = 1; });
    await page.waitForTimeout(1200); assert.deepStrictEqual(await page.evaluate(() => said), [], 'not before the push'); await page.evaluate(() => { delete game.m2.said.drill; game.m2.push = 1; });
    await page.waitForFunction(() => said.length >= 1, null, { timeout: 15000 }); await page.evaluate(() => { for (const x of game.ents) if (x.m2h) { x.hp = 0; x.dead = true; } const e = myUnits()[0]; e.u = 1330; e.v = 0; command(game, 0, [e.id], 'hold'); }); // the drill's lines wait until it is quiet
    await page.waitForFunction(() => said.length >= 5, null, { timeout: 30000 }).catch(async () => { throw new Error(JSON.stringify(await page.evaluate(() => [said, game.m2.said, game.m2.push, game.m2.q.length, paused, M2V.q.length, myUnits().slice(0, 1).map(e => [e.u, e.v, e.hp]), game.ents.filter(x => x.m2h).slice(0, 2).map(x => [x.u, x.v, x.hp, visibleTo(game, 0, x)])]))); }); await page.waitForTimeout(3000);
    assert.deepStrictEqual(await page.evaluate(() => said), ['Petrov: They\'re not running.', 'Soldier: That\'s a drill.', 'Dunn: They found ice.', 'Soldier: That allowed?', 'Dunn: No.']); assert.deepStrictEqual(errors, []);
  });
});

const win = page => page.evaluate(() => { m2Start('again'); for (const t in game.m2.pool) game.m2.pool[t] = 0; game.m2.q = []; for (const k in M2L) game.m2.said[k] = 1; for (let i = 0; i < 4; i++) { for (const e of game.ents) if (e.side === 1) { e.hp = 0; e.dead = true; } for (let j = 0; j < 30; j++) update(game, TICK); } });
const ga = page => page.frames().find(f => /ground-assault\//.test(f.url()));

test('the capped drill -> black -> "White" -> the Campaign screen with its check mark and "Watch ending"', { skip }, async () => {
  await site(async (page, errors) => {
    await win(page); await page.waitForSelector('#m2c:not(.hide)', { timeout: 20000 }); await page.waitForFunction(() => GA.el && GA.ready && M2V.prep === GA.el, null, { timeout: 30000 }); await page.click('#m2c'); assert.strictEqual(await page.evaluate(() => JSON.parse(localStorage.getItem('ga-camp')).m2.done), 1, 'finished at the tap');
    await page.waitForFunction(() => +document.getElementById('m2bk').style.opacity >= 1 || GA.screen === 'white', null, { timeout: 40000, polling: 16 }); const t0 = Date.now(); await page.waitForFunction(() => GA.screen === 'white', null, { polling: 16 }); const f = ga(page);
    await f.waitForFunction(() => { const X = document.getElementById('cmp'); return X && X.style.display !== 'none' && X.querySelector('.bk') && +getComputedStyle(X.querySelector('.bk')).opacity < 0.98; }, null, { timeout: 30000, polling: 16 }); console.log('# black before the first picture: ' + (Date.now() - t0) + ' ms (software drawing)');
    await page.waitForFunction(() => GA.on !== false && GA.el.classList.contains('on')); assert.ok(await page.evaluate(() => GA.match), 'no menu music'); await page.waitForTimeout(500);
    await f.evaluate(() => document.getElementById('cmp').dispatchEvent(new PointerEvent('pointerup', { bubbles: true }))); await f.click('#cmp .sk'); await f.waitForSelector('#camp', { state: 'visible' });
    assert.ok(await f.evaluate(() => !document.getElementById('cmp') && !!document.getElementById('cpE2').offsetParent && document.getElementById('cpN').textContent === '')); assert.match(await f.textContent('.m1:nth-of-type(2)'), /Keeping Order.*Play.*Watch ending/s); await page.waitForFunction(() => !GA.match, null, { timeout: 3000 });
    await f.click('#cpE2'); await f.waitForSelector('#cmp', { timeout: 30000 }); assert.deepStrictEqual(errors, []);
  });
});

test('the scene can\'t load: the Campaign screen', { skip }, async () => {
  await site(async page => {
    await win(page); await page.waitForSelector('#m2c:not(.hide)', { timeout: 20000 }); await page.click('#m2c'); await page.waitForFunction(() => GA.screen === 'white', null, { timeout: 40000 });
    await page.waitForFunction(() => GA.el && GA.el.classList.contains('on'), null, { timeout: 30000 }); const f = ga(page); await f.waitForFunction(() => getComputedStyle(document.getElementById('camp')).display !== 'none' && !document.getElementById('cmp') && !!document.getElementById('cpE2'), null, { timeout: 15000 });
  }, undefined, /\/m2e\//);
});
