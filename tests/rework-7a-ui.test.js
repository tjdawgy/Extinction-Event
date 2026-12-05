// v3.07 (batch 7a) in a real browser at 667×375: node types on every map (badges, props, the minimap), the info card a tap on a
// node opens, the Relay's button per faction and a Relay arrival per faction, the Shuffle nodes option on the battlefield screen,
// the Codex's Node Types page (absent with b7a off), the Test Range's two switches, and the draw screen on every map from both
// sides (Part F). Screenshots: tests/screenshots/map7a-*.png (docs/screenshots with EE_DOC_SHOTS=1).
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
const snap = async (page, name) => { fs.mkdirSync(OUT, { recursive: true }); await page.screenshot({ path: path.join(OUT, `map7a-${name}.png`) }); };

async function match(me, foe, map = 'classic', shuffle = false) {
  const { page, errors } = await openPage(browser, NARROW);
  await page.click(`#meSeg [data-f="${me}"]`); await page.click(`#foeSeg [data-f="${foe}"]`); await page.click('#bPlay');
  await page.click(`.mapc[data-m="${map}"]`);
  const on = await page.evaluate(() => !!shuf7); if (on !== shuffle) await page.click('#shuf7 button');
  await page.click('#bMapGo'); await page.waitForTimeout(300);
  await page.evaluate(() => { game.countdown = 0; hideCountdown(); updateIntro(); for (const s of game.sides) s.aiT = 1e9; paused = true; const t = document.getElementById('tipLanes'); if (t) t.remove(); });
  return { page, errors };
}
const lit = `() => { for (const f of game.fog) { f.vis.fill(1); f.exp.fill(1); } }`;
// steps the page's SIM (the AIs idle)
const STEP = `secs => { for (let i = 0; i < secs * 60; i++) { for (const s of game.sides) s.aiT = 1e9; update(game, TICK); game.events.length = 0; } }`;
const view = `(u, v) => { for (const f of game.fog) { f.vis.fill(1); f.exp.fill(1); } $('toasts').innerHTML = ''; camJump(u, v); render(ctx, game, game.t, null, -1); }`;

test('b7a and b7ring are on in a new match; the Test Range lists both switches', { skip }, async () => {
  const { page, errors } = await match('lastfist', 'bloomhost');
  const r = await page.evaluate(() => ({ a: !!game.rw.b7a, r: !!game.rw.b7ring, n7: !!game.n7, tr: ['b7a', 'b7ring'].every(k => TR_RW.some(x => x[0] === k)), ver: VERSION >= '3.07' }));
  assert.deepStrictEqual(r, { a: true, r: true, n7: true, tr: true, ver: true });
  assert.deepStrictEqual(errors, []);
  await page.close();
});

for (const map of ['classic', 'twolane', 'threelane']) {
  test(`${map}: every typed node has its badge; the layout is shown at the start; screenshot of the layout`, { skip }, async () => {
    const { page, errors } = await match('lastfist', 'bloomhost', map);
    const r = await page.evaluate(([view]) => {
      const g = game, ns = g.nodes.filter(n => n.t7), W = MAP.size.w;
      const u = map => map === 'classic' ? W / 2 : W / 2; eval(view)(W / 2, 0);
      return { n: ns.length, types: [...new Set(ns.map(n => n.t7))], line: layoutLine7(g), home: home7(g).map(n => n.t7) };
    }, [view]);
    assert.ok(r.n >= 7 && r.types.length >= 4 && r.types.length <= 6, JSON.stringify(r));
    assert.deepStrictEqual(r.home, ['ref', 'ref']);
    assert.match(r.line, /^Nodes: Refinery ×/);
    await snap(page, `field-${map}`);
    // the whole map's layout: a diagram of the map (its lanes, walls and bases) with each node's badge, drawn over the page
    await page.evaluate(() => {
      const W = MAP.size.w, H = MAP_2D ? MAP.size.h : 2 * LANE_V + 60, cw = innerWidth, ch = innerHeight, k = Math.min((cw - 40) / W, (ch - 70) / H);
      const c2 = document.createElement('canvas'); c2.id = 'lay7'; c2.width = cw * 2; c2.height = ch * 2; Object.assign(c2.style, { position: 'fixed', left: 0, top: 0, width: cw + 'px', height: ch + 'px', zIndex: 99 });
      document.body.appendChild(c2); const c = c2.getContext('2d'); c.scale(2, 2);
      c.fillStyle = '#0c0f18'; c.fillRect(0, 0, cw, ch);
      const X = u => 20 + u * k, Y = v => 50 + (v + H / 2) * k;
      c.fillStyle = '#1b2130'; c.fillRect(X(0), Y(-H / 2), W * k, H * k);
      if (MAP.blockers) { c.fillStyle = '#3a4357'; for (const b of MAP.blockers) if (b.poly) { c.beginPath(); b.poly.forEach(([x, y], i) => i ? c.lineTo(X(x), Y(y)) : c.moveTo(X(x), Y(y))); c.closePath(); c.fill(); } }
      for (let s = 0; s < 2; s++) { const [hx, hy] = MAP.bases[s].hq; c.fillStyle = TEAM[s].main; c.fillRect(X(hx) - 7, Y(hy) - 7, 14, 14); }
      c.font = '600 10px sans-serif'; c.textAlign = 'center';
      for (const n of game.nodes) { if (n.t7) { badge7(c, n.t7, X(n.u), Y(n.v || 0), null, false, 1.15); c.fillStyle = '#cfd6e6'; c.fillText(N7[n.t7].name, X(n.u), Y(n.v || 0) + 22); }
        else { c.fillStyle = '#6b7389'; c.beginPath(); c.arc(X(n.u), Y(n.v || 0), 4, 0, 7); c.fill(); } }
      c.font = '700 14px sans-serif'; c.fillStyle = '#e8ecf6'; c.textAlign = 'left'; c.fillText(`${(MAP.display && MAP.display.name) || MAP.id}: ${layoutLine7(game)}`, 20, 28);
    });
    await snap(page, `layout-${map}`);
    await page.evaluate(() => document.getElementById('lay7').remove());
    assert.deepStrictEqual(errors, []);
    await page.close();
  });
}

test('a tap on a node opens its card: type, holder, capture time, effect', { skip }, async () => {
  const { page, errors } = await match('lastfist', 'bloomhost', 'twolane');
  const xy = await page.evaluate(([view]) => {
    const n = game.nodes.find(x => x.t7 === 'gun'); eval(view)(n.u, n.v); SELN && SELN.clear && SELN.clear();
    const w = P(n.u, n.v, 62), r = cv.getBoundingClientRect(); paused = false; game.speed = 0;
    return { x: r.left + (w.x - cam.x) * V.S + V.cw / 2, y: r.top + (w.y - YB()) * V.S + V.A };
  }, [view]);
  await page.mouse.click(xy.x, xy.y); await page.waitForTimeout(150);
  const card = await page.evaluate(() => ({ vis: !$('info').classList.contains('hide'), name: $('infoName').textContent, sub: $('infoSub').textContent, body: $('infoBody').textContent }));
  assert.ok(card.vis, JSON.stringify(card)); assert.strictEqual(card.name, 'Gun Emplacement');
  assert.match(card.sub, /Neutral · capture 25 s/); assert.match(card.body, /range 200, 40 damage every 2 s/);
  await snap(page, 'card-gun');
  assert.deepStrictEqual(errors, []);
  await page.close();
});

test('each node icon (badges drawn over the field, one of each type)', { skip }, async () => {
  const { page, errors } = await match('axiarchs', 'lastfist', 'classic');
  await page.evaluate(([view]) => {
    // a row of one node of each type (drawn only: the SIM's nodes are put back after)
    const g = game, keep = g.nodes; g.nodes = N7_KEYS.map((t, i) => ({ id: 90 + i, u: 640 + i * 70, v: 0, prog: i % 2 ? 100 : 0, owner: i % 3 === 0 ? null : i % 3 === 1 ? 0 : 1, c: [0, 0], r: 40, x7: 1, t7: t, ...(t === 'tower' ? { sight: 350 } : {}) }));
    eval(view)(850, 0); g.nodes = keep;
  }, [view]);
  await snap(page, 'icons');
  assert.deepStrictEqual(errors, []);
  await page.close();
});

for (const [fac, foe] of [['lastfist', 'bloomhost'], ['axiarchs', 'lastfist'], ['bloomhost', 'axiarchs']]) {
  test(`${fac}: a Relay arrival is visible (the Relay's button, then units arriving there)`, { skip }, async () => {
    const { page, errors } = await match(fac, foe, 'twolane');
    const r = await page.evaluate(([STEP, view, fac]) => {
      const g = game, s = myS(), sd = g.sides[s], n = g.nodes.filter(x => x.t7 === 'relay').sort((a, b) => Math.abs(a.u - hqU(s)) - Math.abs(b.u - hqU(s)))[0];
      n.owner = s; n.prog = s ? -100 : 100; sd.res.c = sd.res.e = 9000;
      showNode7(n); const btn = !!$('relay7'), txt = btn ? $('relay7').textContent : ''; if (btn) $('relay7').click(); hideInfo();
      let what = '';
      if (fac === 'lastfist') { const b = mkBuilding(g, s, 'barracks', 0); b.built = true; b.bt = 1; b.hp = b.maxHp; tryTrain(g, s, 'rifle'); tryTrain(g, s, 'rifle');
        for (let i = 0; i < 60 * 30 && !(g.pods7 && g.pods7.length); i++) eval(STEP)(1 / 60); eval(STEP)(2.5); what = 'pods ' + g.pods7.length; }
      else if (fac === 'axiarchs') { const t = Object.keys(UDEF).find(k => UDEF[k].fac === 'axiarchs' && UDEF[k].from === 'barracks' && !UDEF[k].path); startWarp(g, s, t, {}); startWarp(g, s, t, {}); eval(STEP)(1.5); what = 'warps ' + g.warps.filter(w => w.r7).length; }
      else { const hq = g.ents.find(e => e.type === 'hq' && e.side === s); eval(STEP)(5); const us = [0, 1, 2, 3].map(k => spawnUnit(g, s, 'skitterling', hq.u + 10, hq.v + (k - 1.5) * 6)); eval(STEP)(0.1);
        tunnel7(g, s, us); eval(STEP)(tunnelT7(us[0], n) + 0.2); what = 'out ' + us.filter(e => !e.tn7 && Math.hypot(e.u - n.u, e.v - n.v) < 60).length; }
      eval(view)(n.u, n.v);
      return { btn, txt, what };
    }, [STEP, view, fac]);
    assert.ok(r.btn, JSON.stringify(r)); assert.match(r.what, /^(pods|warps|out) [1-9]/, JSON.stringify(r));
    await snap(page, `relay-${fac}`);
    assert.deepStrictEqual(errors, []);
    await page.close();
  });
}

test('Shuffle nodes: off by default, remembered, and the match deals a mirrored mix', { skip }, async () => {
  const { page, errors } = await openPage(browser, NARROW);
  await page.click('#bPlay'); await page.click('.mapc[data-m="twolane"]');
  const r0 = await page.evaluate(() => ({ on: shuf7, txt: $('shuf7').textContent }));
  assert.strictEqual(r0.on, false); assert.match(r0.txt, /Shuffle nodes/);
  await page.click('#shuf7 button');
  assert.strictEqual(await page.evaluate(() => localStorage.getItem('extinctionEvent.shuffle')), '1');
  await snap(page, 'shuffle-option');
  await page.click('#bMapGo'); await page.waitForTimeout(300);
  const r = await page.evaluate(() => ({ sh: game.n7.sh, line: layoutLine7(game) }));
  assert.strictEqual(r.sh, 1); assert.match(r.line, /^Shuffled nodes: Refinery/);
  assert.deepStrictEqual(errors, []);
  await page.close();
});

test('the Codex has a Node Types page (icon, effect, capture time, each faction\'s Relay use)', { skip }, async () => {
  const { page, errors } = await openPage(browser, NARROW);
  await page.evaluate(() => openCodex('nodes'));
  const r = await page.evaluate(() => ({ tab: CX.tab, cards: document.querySelectorAll('#cxBody .cxcard').length, icons: document.querySelectorAll('#cxBody canvas.cxn7').length, txt: $('cxBody').textContent }));
  assert.strictEqual(r.tab, 'nodes'); assert.strictEqual(r.cards, 7); assert.strictEqual(r.icons, 7);
  for (const s of ['Supply Cache · capture 37.5 s', 'Gun Emplacement · capture 25 s', 'Last Fist:', 'Axiarchs:', 'Bloomhost:']) assert.ok(r.txt.includes(s), s);
  await snap(page, 'codex');
  assert.deepStrictEqual(errors, []);
  await page.close();
});

test('with b7a off: no node types, no Node Types page, the battlefield screen has no shuffle', { skip }, async () => {
  const { page, errors } = await openPage(browser, NARROW);
  await page.evaluate(() => { REWORK.b7a = false; REWORK.b7ring = false; $('cxTabs').innerHTML = ''; openCodex('how'); });
  const r = await page.evaluate(() => ({ tabs: CX_TABS().map(t => t[0]), how: !!document.getElementById('cx-nodes7') }));
  assert.ok(!r.tabs.includes('nodes') && !r.how, JSON.stringify(r));
  await page.evaluate(() => closeCodex());
  await page.click('#bPlay'); await page.click('.mapc[data-m="classic"]');
  assert.ok(!(await page.isVisible('#shuf7 button')));
  await page.click('#bMapGo'); await page.waitForTimeout(300);
  assert.deepStrictEqual(await page.evaluate(() => [!!game.n7, game.nodes.length]), [false, 3]);
  assert.deepStrictEqual(errors, []);
  await page.close();
});

test('Part F: a storm or time-limit ending is a Draw on every map, from either side', { skip }, async () => {
  const { page, errors } = await openPage(browser, NARROW);
  for (const map of ['classic', 'twolane', 'threelane']) for (const me of [0, 1]) for (const kind of ['limit', 'storm', 'both']) {
    const r = await page.evaluate(([m, me, kind]) => {
      useMap(m); game = newGame('normal', { map: m, ...(me ? { me: 1 } : {}), factions: ['lastfist', 'axiarchs'], rework: Object.assign({}, REWORK, { b7b: false }) }); game.countdown = 0; // v3.08: the storm ending, held with b7b off (its counterpart: the 30:00 Draw in tests/rework-7b-ui.test.js)
      if (kind === 'limit') game.t = EXT.limit;
      else { game.t = EXT.start + 30; if (kind === 'both') { for (const s of game.sides) { s.hq.hp = 0; s.hqBy = -1; } } else { const sd = game.sides[1 - me]; sd.hq.hp = 0; sd.hqBy = -1; } }
      for (let i = 0; i < 60 * 8 && !game.over; i++) update(game, TICK);
      showEnd(); const h = document.querySelector('#box h1');
      return { over: game.over, w: game.winner, how: (game.result || {}).how, title: h && h.textContent, hist: statsSummary(game).sides.map(x => x.res).join() };
    }, [map, me, kind]);
    assert.ok(r.over && r.w === -1 && r.how === 'draw' && /Draw/.test(r.title) && r.hist === 'draw,draw', `${map} side ${me} ${kind}: ${JSON.stringify(r)}`);
    if (map === 'twolane' && me === 1 && kind === 'storm') await snap(page, 'draw');
  }
  assert.deepStrictEqual(errors, []);
  await page.close();
});
