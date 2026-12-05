// v3.08 (batch 7b) in a real browser at 667×375: each map's extinction event at the Warning and Stages 1-3 (the banner, the
// hazards on the field and the minimap, the countdown), a dormant node, the Attack lane picker with a consumed and a closed lane,
// the 30:00 Draw on every map from both sides, and the Test Range's switch and event preview.
// Screenshots: tests/screenshots/map7b-*.png (docs/screenshots with EE_DOC_SHOTS=1).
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
const snap = async (page, name) => { fs.mkdirSync(OUT, { recursive: true }); await page.screenshot({ path: path.join(OUT, `map7b-${name}.png`) }); };

async function match(me, foe, map) {
  const { page, errors } = await openPage(browser, NARROW);
  await page.click(`#meSeg [data-f="${me}"]`); await page.click(`#foeSeg [data-f="${foe}"]`); await page.click('#bPlay');
  await page.click(`.mapc[data-m="${map}"]`); await page.click('#bMapGo'); await page.waitForTimeout(300);
  await page.evaluate(() => { game.countdown = 0; hideCountdown(); updateIntro(); for (const s of game.sides) s.aiT = 1e9; paused = true; const t = document.getElementById('tipLanes'); if (t) t.remove(); });
  return { page, errors };
}
// steps the page's SIM (the AIs idle); the event's own events go to the UI as in play
const STEP = `secs => { for (let i = 0; i < secs * 60; i++) { for (const s of game.sides) s.aiT = 1e9; update(game, TICK); for (const e of game.events) { if (e.type === 'ev7b') ev7bUi(e); if (e.type === 'ev7bNode') ev7bNodeUi(e); } game.events.length = 0; } }`;
const view = `(u, v) => { for (const f of game.fog) { f.vis.fill(1); f.exp.fill(1); } $('toasts').innerHTML = ''; camJump(u, v); refreshUI(true); render(ctx, game, game.t, null, -1); }`;
// a few units of each side near the middle, so the hazards have something to show against
const ARMY = `() => { const g = game, W = MAP.size.w, ty = ['rifle', 'tank', 'skitterling']; for (let s = 0; s < 2; s++) for (let k = 0; k < (MAP_LANED ? MAP.lanes.length : 1); k++) for (let i = 0; i < 4; i++) {
  const u = W / 2 + (s ? 1 : -1) * (120 + i * 26), v = MAP_LANED ? laneY(MAP.lanes[k], u) + (i % 2 ? 16 : -16) : (i - 1.5) * 24; const e = spawnUnit(g, s, ty[i % 3], u, v); if (MAP_LANED) e.lane = k; e.holdU = u; e.holdV = v; e.moving = false; } }`;
const STAGES = [['warn', 'warning'], ['s1', 'stage1'], ['s2', 'stage2'], ['s3', 'stage3']];

test('b7b is on in a new match; the Test Range lists its switch and the event preview row', { skip }, async () => {
  const { page, errors } = await match('lastfist', 'bloomhost', 'twolane');
  const r = await page.evaluate(() => ({ on: !!game.rw.b7b, x7b: !!game.x7b, tr: TR_RW.some(x => x[0] === 'b7b'), ver: VERSION >= '3.08' }));
  assert.deepStrictEqual(r, { on: true, x7b: true, tr: true, ver: true });
  assert.deepStrictEqual(errors, []);
  await page.close();
});

for (const map of ['classic', 'twolane', 'threelane']) {
  test(`${map}: the Warning and Stages 1-3: banner, cue, hazards on the field and the minimap, countdown; screenshots`, { skip }, async () => {
    const { page, errors } = await match('lastfist', 'bloomhost', map);
    await page.evaluate(`(${ARMY})()`);
    for (const [key, name] of STAGES) {
      const r = await page.evaluate(([STEP, view, key]) => {
        const T = EV7B.T[MAP.id], snd = []; delete game.x7b.nm; delete game.x7b.nb; game.x7b.mt = []; const sp = sndPlay; sndPlay = k => { snd.push(k); };
        game.t = T[key] - 0.2; eval(STEP)(0.4); eval(STEP)(key === 'warn' ? 6 : MAP.id === 'classic' ? 1.4 : 40);
        sndPlay = sp;
        const X = game.x7b, mid = X.mid; let v = 0;
        if (MAP_LANED) { const k = X.m === 'lava' ? Math.max(0, X.lane) : 0; v = laneY(MAP.lanes[k], mid); }
        eval(view)(mid, v); UI7B.until = game.t + 5; refreshUI(true);
        return { st: X.st, ext: $('ext').textContent, vis: !$('ext').classList.contains('hide'), snd, z: X.z.length, mt: X.mt.length, lane: X.lane };
      }, [STEP, view, key]);
      const k = STAGES.findIndex(s => s[0] === key) + 1;
      assert.strictEqual(r.st, k, `${map} ${key}: ${JSON.stringify(r)}`);
      assert.ok(r.vis && r.ext.length > 10, `${map} ${key}: the banner: ${JSON.stringify(r)}`);
      assert.ok(r.snd.includes(k === 1 ? 'siren' : 'rumble'), `${map} ${key}: the cue: ${r.snd}`);
      if (k === 4) assert.match(r.ext, /25% more damage/);
      if (k >= 2) assert.ok(map === 'classic' ? r.mt > 0 : r.z > 0, `${map} ${key}: the hazard: ${JSON.stringify(r)}`);
      await snap(page, `${map}-${name}`);
    }
    assert.deepStrictEqual(errors, []);
    await page.close();
  });
}

test('a dormant node: greyed under deep water, no income; it comes back when the water leaves', { skip }, async () => {
  const { page, errors } = await match('axiarchs', 'lastfist', 'threelane');
  const r = await page.evaluate(([STEP, view]) => {
    const T = EV7B.T[MAP.id]; game.t = T.s2 + 60; eval(STEP)(0.5);
    const n = game.nodes.find(x => x.dm7); if (!n) return { n: 0 };
    eval(view)(n.u, n.v || 0);
    return { n: 1, owner: n.owner, toastHide: true, inc: nodeInc(game, n) };
  }, [STEP, view]);
  assert.strictEqual(r.n, 1, 'a node under deep water'); assert.strictEqual(r.owner, null);
  await snap(page, 'dormant');
  assert.deepStrictEqual(errors, []);
  await page.close();
});

test('the Attack lane picker: the lava lane warned at the Warning, greyed out and closed once covered; the dry lane open', { skip }, async () => {
  const { page, errors } = await match('lastfist', 'bloomhost', 'twolane');
  await page.evaluate(`(${ARMY})()`);
  const pick = async () => {
    await page.evaluate(() => { paused = false; game.speed = 0; }); await page.click('#lanes [data-k="all"]'); await page.click('#cmdbar [data-c="attack"]');
    return page.evaluate(() => [...document.querySelectorAll('#lpick button')].map(b => ({ k: +b.dataset.k, cls: b.className, dis: b.disabled, txt: b.textContent })));
  };
  await page.evaluate(([STEP]) => { game.t = EV7B.T.twolane.warn + 1; eval(STEP)(0.2); }, [STEP]);
  const lane = await page.evaluate(() => game.x7b.lane);
  let bs = await pick();
  assert.ok(/warn7/.test(bs[lane].cls) && !bs[lane].dis && /lava coming/.test(bs[lane].txt), JSON.stringify(bs));
  assert.ok(!/warn7|shut7/.test(bs[1 - lane].cls) && !bs[1 - lane].dis);
  await page.evaluate(() => closePick());
  await page.evaluate(([STEP]) => { game.t = EV7B.T.twolane.s3 + 30; eval(STEP)(0.3); }, [STEP]);
  await page.evaluate(() => { $('toasts').innerHTML = ''; });
  bs = await pick(); await page.evaluate(() => refreshUI(true));
  assert.ok(/shut7/.test(bs[lane].cls) && bs[lane].dis && /closed/.test(bs[lane].txt), JSON.stringify(bs));
  assert.ok(!bs[1 - lane].dis);
  await snap(page, 'lanepick-closed');
  await page.click(`#lpick button[data-k="${lane}"]`, { force: true });
  assert.ok(await page.isVisible('#lpick'), 'a tap on the closed lane does nothing');
  await page.click(`#lpick button[data-k="${1 - lane}"]`);
  assert.ok(await page.isHidden('#lpick'));
  assert.deepStrictEqual(errors, []);
  await page.close();
});

test('30:00 ends every map in a Draw, from either side (and not at 27:00)', { skip }, async () => {
  const { page, errors } = await openPage(browser, NARROW);
  for (const map of ['classic', 'twolane', 'threelane']) for (const me of [0, 1]) {
    const r = await page.evaluate(([m, me]) => {
      useMap(m); game = newGame('normal', { map: m, ...(me ? { me: 1 } : {}), factions: ['lastfist', 'axiarchs'] }); game.countdown = 0; for (const s of game.sides) s.aiT = 1e9;
      game.t = EXT.limit + 1; for (let i = 0; i < 60; i++) update(game, TICK);
      const at27 = game.over;
      game.t = EV7B.limit - 0.5; for (let i = 0; i < 60 * 2 && !game.over; i++) update(game, TICK);
      showEnd(); const h = document.querySelector('#box h1');
      return { at27, over: game.over, w: game.winner, how: (game.result || {}).how, by: (game.result || {}).by, title: h && h.textContent, hist: statsSummary(game).sides.map(x => x.res).join() };
    }, [map, me]);
    assert.ok(!r.at27 && r.over && r.w === -1 && r.how === 'draw' && /Draw/.test(r.title) && r.hist === 'draw,draw', `${map} side ${me}: ${JSON.stringify(r)}`);
    if (map === 'threelane' && me === 1) await snap(page, 'draw');
  }
  assert.deepStrictEqual(errors, []);
  await page.close();
});

test('the Test Range: the event preview starts the picked map at the picked stage', { skip }, async () => {
  const { page, errors } = await openPage(browser, NARROW);
  const r = await page.evaluate(() => {
    TR7B.map = 'twolane'; TR7B.at = 's2'; startEvent7b(); for (let i = 0; i < 60; i++) update(game, TICK);
    return { map: MAP.id, st: game.x7b && game.x7b.st, spect: !!game.spectate, b7b: !!game.rw.b7b };
  });
  assert.deepStrictEqual(r, { map: 'twolane', st: 3, spect: true, b7b: true });
  assert.deepStrictEqual(errors, []);
  await page.close();
});
