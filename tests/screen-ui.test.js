// v3.31: the title pictures, and the iPhone's short page (src/ui/screen.js, WebKit bugs 336512 and 313800) with faked sizes: a phone that
// says it is an iPhone in the Home Screen app, a page 59 points shorter than its screen. iOS's own answer can't be tested here: `heal`
// plays it (the page grows to the full height after the n-th try). Screenshots title31-*.png (docs/screenshots with EE_DOC_SHOTS=1).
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
const info = page => page.evaluate(() => ({ strip: document.documentElement.classList.contains('strip'), gap: scrGap(), tries: SCR.tries, res: SCR.res, txt: scrInfo(), h: innerHeight }));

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

test('short page: tries, stops, stays quiet; works when iOS answers; nothing runs outside the Home Screen app', { skip }, async () => {
  for (const [w, h] of [[430, 873], [932, 371]]) { // iOS never answers
    const { page, errors } = await openPage(browser, dev(w, h), { title: true, menu: 'main', init: iphone(430, 932) });
    await page.waitForTimeout(3600);
    const a = await info(page); assert.ok(a.strip && a.gap === 59 && a.res === 'ran, still 59 short' && a.tries >= 3 && a.tries <= 12, JSON.stringify(a));
    await page.waitForTimeout(1500); assert.strictEqual((await info(page)).tries, a.tries, 'the tries stop');
    assert.deepStrictEqual(errors, []); await page.close();
  }
  const { page } = await openPage(browser, dev(430, 873), { menu: 'main', init: iphone(430, 932) }); // it answers the next try
  const before = (await info(page)).tries;
  await page.waitForFunction(n => SCR.tries > n, before); await page.setViewportSize({ width: 430, height: 932 }); await page.waitForTimeout(300);
  let s = await info(page); assert.ok(!s.strip && s.gap === 0 && s.res === 'ran, worked', JSON.stringify(s));
  const n = s.tries; await page.waitForTimeout(3200); assert.strictEqual((await info(page)).tries, n, 'right: no more tries');
  // short again after coming back to the app: a new run; put right by a rotation: no credit for the correction
  await page.setViewportSize({ width: 430, height: 873 }); await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent('pageshow'))); await page.waitForTimeout(400);
  s = await info(page); assert.ok(s.strip && s.tries > n, 'pageshow runs it ' + JSON.stringify(s));
  await page.setViewportSize({ width: 932, height: 430 }); await page.evaluate(() => window.dispatchEvent(new Event('orientationchange'))); await page.waitForTimeout(400);
  s = await info(page); assert.ok(!s.strip && s.gap === 0, 'landscape read against the unswapped screen ' + JSON.stringify(s)); await page.close();
  for (const [init, w, h] of [[iphone(430, 932, false), 430, 780], [null, 844, 390], [iphone(430, 932), 430, 932], [iphone(1024, 1366), 700, 1300]]) { // Safari, a desktop, a page that is right, an iPad window
    const { page: p } = await openPage(browser, dev(w, h), { menu: 'main', init }); await p.waitForTimeout(700);
    const q = await info(p); assert.ok(!q.strip && q.tries === 0, JSON.stringify(q)); await p.close();
  }
});

test('a match: a try changes nothing in it, and a corrected size refits the battlefield, the minimap and Solo Op', { skip }, async () => {
  const { page, errors } = await openPage(browser, dev(932, 371), { init: iphone(430, 932) });
  await page.click('#bPlay'); await page.click('#bMapGo'); await page.waitForTimeout(3300);
  const r = await page.evaluate(() => { const c = $('cards'); c.scrollLeft = 40; const f = () => [c.scrollLeft, game.t, running, paused, cv.width, cv.height, mm.width, cam.x, V.fb].join(), a = f(); scrNudge(); return [a, f(), $('app').style.display, document.body.style.display]; });
  assert.strictEqual(r[0], r[1], 'the match is as it was'); assert.deepStrictEqual(r.slice(2), ['', '']);
  await page.setViewportSize({ width: 932, height: 430 }); await page.waitForTimeout(400);
  const m = await page.evaluate(() => ({ ch: V.ch, cv: cv.height / V.dpr, panel: $('panel').getBoundingClientRect().bottom, mm: Math.abs(mm.width / V.dpr - mm.getBoundingClientRect().width) < 1, running, paused, strip: document.documentElement.classList.contains('strip') }));
  assert.ok(m.ch === 430 && m.cv === 430 && m.panel > 400 && m.mm && m.running && !m.paused && !m.strip, JSON.stringify(m));
  await page.close();
  const { page: q, errors: e2 } = await openPage(browser, dev(932, 371), { menu: 'main', init: iphone(430, 932) });
  await q.route('**/ground-assault/**', x => x.fulfill({ contentType: 'text/html', body: "<body><script>window.sz=0;window.ins=0;addEventListener('resize',()=>sz=innerHeight);addEventListener('message',e=>{if(e.data.ga==='insets')ins++});parent.postMessage({ga:'ready'},location.origin)</script>" }));
  await q.click('#bGA'); await q.waitForFunction(() => GA.ready); await q.evaluate(() => { GA.el.contentWindow.ins = 0; });
  await q.setViewportSize({ width: 932, height: 430 }); await q.waitForTimeout(400);
  const g = await q.evaluate(() => [GA.el.getBoundingClientRect().height, GA.el.contentWindow.sz, GA.el.contentWindow.ins > 0]); assert.deepStrictEqual(g, [430, 430, true]);
  assert.deepStrictEqual([...errors, ...e2], []); await q.close();
});

test('a try on the title and in Settings keeps scrolling and the pulse; Settings shows Screen info without a scroll bar', { skip }, async () => {
  const { page, errors } = await openPage(browser, dev(932, 371), { title: true, menu: 'main', init: iphone(430, 932) });
  const p = await page.evaluate(() => { const a = () => $('title').querySelector('b').getAnimations()[0]; a().currentTime = 1000; scrNudge(); return a().currentTime; });
  assert.ok(p >= 1000 && p < 1200, 'the pulse goes on: ' + p); await page.close();
  for (const [w, h] of [[667, 375], [932, 430]]) {
    const { page: q } = await openPage(browser, dev(w, h), { menu: 'main', init: iphone(430, 932) });
    await q.click('#bSettings'); const s = await q.evaluate(() => ({ t: $('scrInf').textContent, over: $('box').scrollHeight - $('box').clientHeight }));
    assert.match(s.t, /^Screen info: inner \d+×\d+ · visual \d+ · screen 430×932 · landscape · safe area T0 R59 B21 L59 · correction (not needed|waiting|ran)/); assert.ok(s.over <= 1, `${w}: ${JSON.stringify(s)}`);
    await q.screenshot({ path: path.join(w === 667 ? OUT : path.join(__dirname, 'screenshots'), `title31-settings-${w}x${h}.png`) }); await q.close();
  }
  assert.deepStrictEqual(errors, []);
});
