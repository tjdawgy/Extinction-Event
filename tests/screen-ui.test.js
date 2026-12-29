// v3.31: the title pictures, and the iPhone's short page (src/ui/screen.js, WebKit bugs 336512 and 313800) with faked sizes: a phone that
// says it is an iPhone in the Home Screen app, a page 59 points shorter than its screen. iOS's own answer can't be tested here: the test
// plays it (the page grows to the full height). v3.32: the document taller than the page (Screen fix A, B, C, Off). Screenshots title31-*.png (docs/screenshots with EE_DOC_SHOTS=1).
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { findPlaywright, openPage } = require('./browser-kit');

const pw = findPlaywright();
const skip = !pw && 'playwright not installed';
const OUT = process.env.EE_DOC_SHOTS ? path.join(__dirname, '..', 'docs', 'screenshots') : path.join(__dirname, 'screenshots');
let browser;
test.before(async () => { if (pw) { browser = await pw.chromium.launch(); fs.mkdirSync(OUT, { recursive: true }); fs.mkdirSync(path.join(__dirname, 'screenshots'), { recursive: true }); } });
test.after(async () => { if (browser) await browser.close(); });

const TALL = { top: 59, bottom: 34, left: 0, right: 0 }, WIDE = { top: 0, bottom: 21, left: 59, right: 59 };
const dev = (width, height, insets = height > width ? TALL : WIDE) => ({ width, height, insets });
// an iPhone's Home Screen app whose screen says w × h (iOS keeps portrait's numbers whichever way it is held); app false: in Safari
const iphone = (w, h, app = true) => `(() => { const g = (o, k, v) => Object.defineProperty(o, k, { get: () => v, configurable: true });
  g(Navigator.prototype, 'userAgent', 'Mozilla/5.0 (iPhone; CPU iPhone OS 26_0 like Mac OS X)'); g(Navigator.prototype, 'standalone', ${app});
  g(Screen.prototype, 'width', ${w}); g(Screen.prototype, 'height', ${h}); })();`;
const info = page => page.evaluate(() => ({ strip: document.documentElement.classList.contains('strip'), gap: scrGap(), fix: document.documentElement.dataset.fix || 'Off', on: SCRF.on, txt: scrInfo(), h: innerHeight, doc: document.documentElement.offsetHeight }));
const saved = v => `localStorage.setItem('extinctionEvent.screenFix', '${v}');`;
// a finger dragged across the page, as real touch events
async function dragger(page) { const cdp = await page.context().newCDPSession(page), T = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  return async (x, y, dx, dy) => { await T('touchStart', x, y); for (let i = 1; i <= 10; i++) { await T('touchMove', x + dx * i / 10, y + dy * i / 10); await page.waitForTimeout(16); } await T('touchEnd'); await page.waitForTimeout(150); }; }

const LOOK = [[667, 375], [844, 390], [932, 430], [430, 932], [1024, 768], [768, 1024], [1000, 900], [720, 760], [360, 800], [1000, 400]];
test('title: the right picture alone, the text in place, the Marine\'s head in view and uncovered on every shape', { skip }, async () => {
  const strips = [[932, 371, 'strip-932x430'], [430, 873, 'strip-430x932']];
  for (const [w, h, name] of [...LOOK, ...strips]) {
    const got = [], { page, errors } = await openPage(browser, dev(w, h), { title: true, menu: 'main', init: name ? iphone(430, 932) : null });
    page.on('request', r => got.push(r.url())); await page.reload(); await page.waitForTimeout(500); // (a second picture would have been asked for by now)
    const land = w > h, pics = got.filter(u => /title-(wide|tall)-clean\.jpg/.test(u));
    assert.ok(pics.length && pics.every(u => u.includes(land ? 'wide' : 'tall')), `${w}x${h}: only its own picture: ${pics}`);
    await page.addStyleTag({ content: '#title b{animation:none!important}' });
    if (name) await page.waitForFunction(() => document.documentElement.classList.contains('strip'));
    const r = await page.evaluate(() => { const box = e => { const b = e.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; }, t = $('title');
      return { h1: box(t.querySelector('h1')), b: box(t.querySelector('b')), ver: box(t.querySelector('.tver')), pos: getComputedStyle(t).backgroundPosition.split(/,\s*/).pop().split(' ').map(parseFloat), fade: getComputedStyle(t, '::after').content }; });
    const [W, H] = land ? [2796, 1290] : [1290, 2796], k = Math.max(w / W, h / H), at = ([x, y]) => [x * k + (w - W * k) * r.pos[0] / 100, y * k + (h - H * k) * r.pos[1] / 100];
    const rect = (x0, y0, x1, y1) => [...at([x0, y0]), ...at([x1, y1])], hit = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
    const head = land ? rect(1915, 680, 2110, 845) : rect(710, 1660, 985, 1900), L = `${w}x${h} ${JSON.stringify({ ...r, head })}`;
    assert.ok(head[0] >= 0 && head[1] >= 0 && head[2] <= w && head[3] <= h, 'head in view ' + L);
    for (const t of [r.h1, r.b, r.ver]) assert.ok(!hit(t, head) && t[0] >= 0 && t[1] >= 0 && t[2] <= w && t[3] <= h, 'text clear of the head and on the screen ' + L);
    assert.ok(!hit(r.b, r.ver) && !hit(r.b, r.h1), 'texts apart ' + L);
    if (land) { assert.ok(r.h1[0] < w * 0.12 && r.h1[1] < h * 0.1, 'title at the top left ' + L); assert.ok((r.b[0] + r.b[2]) / 2 < w * 0.4, 'TAP TO PLAY left of centre ' + L);
      for (const [n, o] of [['Marine', rect(1645, 680, 2235, 1280)], ['rifle', rect(1210, 1030, 1720, 1125)]]) assert.ok(!hit(r.b, o), `TAP TO PLAY off the ${n} ` + L); }
    else assert.ok(Math.abs((r.h1[0] + r.h1[2]) / 2 - w / 2) < 2 && r.h1[1] < h * 0.2, 'title centred near the top ' + L);
    assert.strictEqual(r.fade !== 'none', !!name, 'the fade only with the strip');
    if (name) { // the phone's whole screen: the short page, and the page's background under it
      const png = (await page.screenshot()).toString('base64'), s = await browser.newPage({ viewport: { width: w, height: h + 59 }, deviceScaleFactor: 2 });
      await s.setContent(`<body style="margin:0;background:#060914"><img style="display:block;width:${w}px;height:${h}px" src="data:image/png;base64,${png}">`); await s.screenshot({ path: path.join(OUT, `title31-${name}.png`) }); await s.close();
    } else await page.screenshot({ path: path.join(['667x375', '844x390', '932x430', '430x932'].includes(`${w}x${h}`) ? OUT : path.join(__dirname, 'screenshots'), `title31-${w}x${h}.png`) });
    assert.deepStrictEqual(errors, []); await page.close();
  }
});

test('screen fix: C at first, set before the first paint, a taller document, nowhere but the Home Screen app', { skip }, async () => {
  for (const v of ['', 'A', 'B', 'C', 'Off', 'junk']) for (const [w, h] of [[430, 873], [932, 371]]) {
    const { page, errors } = await openPage(browser, dev(w, h), { title: true, menu: 'main', init: iphone(430, 932) + (v ? saved(v) : '') + "document.addEventListener('DOMContentLoaded', () => { window.early = document.documentElement.dataset.fix; }); new MutationObserver((m, o) => { if (document.body) { window.atBody = document.documentElement.dataset.fix; o.disconnect(); } }).observe(document, { childList: true, subtree: true });" });
    const a = await info(page), want = /^[ABC]$|Off/.test(v) ? v : 'C', L = `${v} ${w} ${JSON.stringify(a)}`;
    assert.ok(a.strip && a.gap === 59 && a.fix === want, L); assert.ok(a.txt.endsWith(`screen fix ${want}, still 59 short`), L);
    assert.strictEqual(await page.evaluate(() => window.atBody || 'Off'), want, 'there when <body> begins');
    if (/[BC]/.test(want) && h > w) assert.strictEqual(a.doc, 932, 'the document asks for the whole screen ' + L); // (A: iOS alone says what 100vh is there)
    // everything as without the fix: the same places on the screen
    const at = () => page.evaluate(() => ['cv', 'app', 'hud', 'field', 'panel', 'title', 'ov', 'box'].map(k => { const b = $(k).getBoundingClientRect(); return [k, b.left, b.top, b.width, b.height].map(x => typeof x === 'number' ? Math.round(x) : x).join(); }).filter(t => !t.startsWith('app')).join(' '));
    const x = await at(); await page.evaluate(() => { document.documentElement.removeAttribute('data-fix'); }); assert.strictEqual(x, await at(), 'the layout is the same');
    assert.deepStrictEqual(errors, []); await page.close();
  }
  for (const [init, w, h, on] of [[iphone(430, 932, false), 430, 780], [null, 844, 390], [iphone(1024, 1366), 700, 1300, true]]) { // Safari, a desktop, an iPad window
    const { page } = await openPage(browser, dev(w, h), { menu: 'main', init }); await page.click('#bSettings', { force: true }).catch(() => {}); await page.evaluate(() => showSettings(showStart));
    const q = await info(page); assert.ok(!q.strip && q.on === !!on && q.fix === (on ? 'C' : 'Off'), JSON.stringify(q)); assert.strictEqual(await page.evaluate(() => !!$('t_scr')), !!on, 'Screen fix only there'); await page.close();
  }
});

test('screen fix: when iOS grows the page the fade goes and the title fits; it never scrolls; lists still do', { skip }, async () => {
  for (const v of ['A', 'B', 'C']) for (const [w, h] of [[430, 932], [932, 430]]) {
    const { page, errors } = await openPage(browser, dev(w, h - 59, h > w ? TALL : WIDE), { title: true, menu: 'main', init: iphone(430, 932) + saved(v) });
    assert.ok((await info(page)).strip); await page.setViewportSize({ width: w, height: h }); await page.waitForTimeout(300);
    const s = await info(page), t = await page.evaluate(() => [$('title').getBoundingClientRect().height, getComputedStyle($('title'), '::after').content, cv.getBoundingClientRect().height, V.ch]);
    assert.ok(!s.strip && /was 59 short, full after \d+\.\d s$/.test(s.txt), JSON.stringify(s)); assert.deepStrictEqual(t, [h, 'none', h, h]);
    const drag = await dragger(page);
    const still = async m => { const r = await page.evaluate(() => [scrollX, scrollY, document.body.scrollTop, $('cv').getBoundingClientRect().top]); assert.deepStrictEqual(r, [0, 0, 0, 0], `${v} ${w} ${m}`); };
    await drag(w / 2, h / 2, 0, -200); await still('a drag on the title'); await page.mouse.move(w / 2, h / 2); await page.mouse.wheel(0, 200); await page.waitForTimeout(150); await still('a wheel');
    await page.evaluate(() => { scrollTo(0, 50); }); await page.waitForTimeout(100); await still('a jump');
    await page.evaluate(() => { $('title').remove(); $('rotate').remove(); openCodex('stats'); }); await page.waitForTimeout(200);
    await page.evaluate(() => { openCodex('lastfist'); }); await page.waitForTimeout(200);
    await drag(w / 2, h * 0.7, 0, -200); const c = await page.evaluate(() => $('cxBody').scrollTop); assert.ok(c > 100, `${v} ${w}: the Codex scrolls (${c})`); await still('the Codex list');
    await page.evaluate(() => { $('cxBody').scrollTop = 1e6; }); await drag(w / 2, h * 0.7, 0, -200); await still('past the end of the list');
    assert.deepStrictEqual(errors, []); await page.close();
  }
});

test('screen fix: the same finger does scroll a taller page that has neither the touch rules nor the guard (so the check above means something)', { skip }, async () => {
  const { page } = await openPage(browser, dev(430, 932), { menu: 'main', init: iphone(430, 932) + saved('Off') });
  await page.addStyleTag({ content: 'html{min-height:calc(100% + 59px)}html,body{overflow:visible!important}' });
  await page.evaluate(() => { $('ov').remove(); $('rotate').remove(); $('cv').remove(); $('app').remove(); }); await (await dragger(page))(215, 700, 0, -200);
  assert.ok(await page.evaluate(() => scrollY) > 20); await page.close();
});

test('a match, the minimap and Solo Op refit when the page grows', { skip }, async () => {
  const { page, errors } = await openPage(browser, dev(932, 371), { init: iphone(430, 932) });
  await page.click('#bPlay'); await page.click('#bMapGo'); await page.waitForTimeout(3300);
  await page.setViewportSize({ width: 932, height: 430 }); await page.waitForTimeout(400);
  const m = await page.evaluate(() => ({ ch: V.ch, cv: cv.height / V.dpr, panel: $('panel').getBoundingClientRect().bottom, mm: Math.abs(mm.width / V.dpr - mm.getBoundingClientRect().width) < 1, running, paused, strip: document.documentElement.classList.contains('strip') }));
  assert.ok(m.ch === 430 && m.cv === 430 && m.panel > 400 && m.mm && m.running && !m.paused && !m.strip, JSON.stringify(m));
  const c = await page.evaluate(() => { const c = $('cards'); return c.scrollWidth > c.clientWidth; });
  if (c) { const b = await page.locator('#cards').boundingBox(); await (await dragger(page))(b.x + b.width * 0.7, b.y + b.height / 2, -120, 0); assert.ok(await page.evaluate(() => $('cards').scrollLeft > 20), 'the cards scroll'); }
  await page.close();
  const { page: q, errors: e2 } = await openPage(browser, dev(932, 371), { menu: 'main', init: iphone(430, 932) });
  await q.route('**/ground-assault/**', x => x.fulfill({ contentType: 'text/html', body: "<body><script>window.sz=0;window.ins=0;addEventListener('resize',()=>sz=innerHeight);addEventListener('message',e=>{if(e.data.ga==='insets')ins++});parent.postMessage({ga:'ready'},location.origin)</script>" }));
  await q.click('#bGA'); await q.waitForFunction(() => GA.ready); await q.evaluate(() => { GA.el.contentWindow.ins = 0; });
  await q.setViewportSize({ width: 932, height: 430 }); await q.waitForTimeout(400);
  const g = await q.evaluate(() => [GA.el.getBoundingClientRect().height, GA.el.contentWindow.sz, GA.el.contentWindow.ins > 0]); assert.deepStrictEqual(g, [430, 430, true]);
  assert.deepStrictEqual([...errors, ...e2], []); await q.close();
});

test('Settings: Screen fix saves the choice for the next launch, beside Screen info, without a scroll bar', { skip }, async () => {
  for (const [w, h] of [[667, 375], [844, 390], [932, 430]]) {
    const { page: q, errors } = await openPage(browser, dev(w, h), { menu: 'main', init: iphone(430, 932) });
    await q.click('#bSettings'); const s = await q.evaluate(() => ({ t: $('scrInf').textContent, on: $('t_scr').querySelector('.on').textContent, say: $('box').textContent.includes('Close the app fully and open it again to test'), over: $('box').scrollHeight - $('box').clientHeight }));
    assert.match(s.t, /^Screen info: inner \d+×\d+ · visual \d+ · screen 430×932 · document \d+ · landscape · safe area T0 R59 B21 L59 · screen fix C, /); assert.ok(s.over <= 1 && s.on === 'C' && s.say, `${w}: ${JSON.stringify(s)}`);
    await q.screenshot({ path: path.join(w === 667 ? OUT : path.join(__dirname, 'screenshots'), `title32-settings-${w}x${h}.png`) });
    if (w === 932) { for (const v of ['B', 'Off', 'A']) { await q.click(`#t_scr [data-v="${v}"]`); assert.deepStrictEqual(await q.evaluate(() => [localStorage.getItem('extinctionEvent.screenFix'), document.documentElement.dataset.fix, $('t_scr').querySelector('.on').textContent]), [v, 'C', v]); }
      await q.reload(); await q.waitForTimeout(300); assert.strictEqual((await info(q)).fix, 'A', 'after opening again'); }
    assert.deepStrictEqual(errors, []); await q.close();
  }
});
