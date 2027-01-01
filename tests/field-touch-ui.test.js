// v3.38: the field must never stop answering (src/ui/panel-alerts-input.js, gestOff): touches whose end never comes, an error inside a tap, a stuck
// minimap drag. iOS itself can't be tested here: the lost touch is a pointerdown with no pointerup after it.
const test = require('node:test'), assert = require('node:assert');
const { findPlaywright, openPage } = require('./browser-kit');
const DEV = { width: 844, height: 390, insets: { top: 0, bottom: 21, left: 47, right: 47 } };
const START = {
  'mission 2': () => { m2Start('again'); },
  'a normal match on the same map': () => { mapPick = 'classic'; startGame(); },
  'an open map': () => { mapPick = 'dustbasin'; startGame(); },
};
for (const name in START) test(`a lost touch, 10 times: ${name}`, { skip: !findPlaywright() && 'playwright not installed' }, async () => {
  const b = await findPlaywright().chromium.launch(), { page, errors } = await openPage(b, DEV, {});
  try {
    const c = await page.context().newCDPSession(page); await c.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
    const T = (type, ...pts) => c.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], id) => ({ x, y, id })) });
    const tap = async (x, y) => { await T('touchStart', [x, y]); await T('touchEnd'); };
    const drag = async (x0, y0, x1, y1, hold = 0) => { await T('touchStart', [x0, y0]); if (hold) await page.waitForTimeout(hold); for (let i = 1; i <= 4; i++) await T('touchMove', [x0 + (x1 - x0) * i / 4, y0 + (y1 - y0) * i / 4]); await T('touchEnd'); };
    await page.evaluate(START[name]);
    await page.evaluate(() => { const g = game; g.countdown = 0; hideCountdown(); updateIntro(); for (const s of g.sides) s.aiT = 1e9; if (g.m2) g.m2.next = 1e9; homeCamera(); camTouched = true;
      const w = toWorld(430, 210); window.__u = spawnUnit(g, 0, 'tank', w.x, w.y / DY); ctlStay(g, __u, __u.u, __u.v); __u.hp = __u.maxHp = 1e6; for (const e of g.ents) if (e.kind === 'u' && e !== __u && e.type !== 'rbbarn' /* v3.40: its fall would start mission 2's push, and a rebel would stand where the test taps */) { e.hp = 0; e.dead = true; }
      window.__show = () => { ctlStay(game, __u, __u.u, __u.v); cam.x = P(__u.u, __u.v).x; cam.vx = 0; if (MAP.open) cam.y = P(__u.u, __u.v).y - Y_BOT - (200 - V.A) / V.S; clampCam(); selClear(); closePanel(); const p = uScreen(__u); return [p.x, p.y]; }; });
    const lost = ['press', 'drag', 'two fingers', 'minimap'];
    for (let i = 0; i < 10; i++) {
      const how = lost[i % 4], why = `${name}, round ${i + 1} (${how})`;
      await page.evaluate(([how, i]) => {
        const at = (el, t, id, x, y, prim) => el.dispatchEvent(new PointerEvent(t, { pointerId: 900 + id, pointerType: 'touch', isPrimary: prim, clientX: x, clientY: y, bubbles: true }));
        if (how === 'minimap') { const r = mm.getBoundingClientRect(); at(mm, 'pointerdown', i * 2, r.left + 50, r.top + 10, true); if (!mmDrag) throw new Error('the minimap is not held'); return; }
        at(cv, 'pointerdown', i * 2, 400, 200, true); if (how === 'drag') at(cv, 'pointermove', i * 2, 340, 200, true);
        if (how === 'two fingers') at(cv, 'pointerdown', i * 2 + 1, 500, 200, false);
        if (!gest && !P7F.on) throw new Error('nothing is held');
      }, [how, i]);
      if (i % 3 === 0) await page.waitForTimeout(620); // long enough for its box and long press
      let p = await page.evaluate(() => __show()); await tap(...p);
      assert.strictEqual(await page.evaluate(() => SELN.size), 1, why + ': a tap on a unit selects it');
      await tap(560, 215); assert.ok(await page.evaluate(() => SELN.size === 0 && !!__u.po && __u.po.o === 'go'), why + ': a tap on the ground sends it');
      const x0 = await page.evaluate(() => { cam.x = 700; cam.vx = 0; return cam.x; }); await drag(520, 120, 400, 120); assert.ok(await page.evaluate(x => cam.x > x + 40, x0), why + ': a drag moves the view');
      p = await page.evaluate(() => __show()); await drag(p[0] - 70, p[1] - 60, p[0] + 70, p[1] + 60, 330); assert.strictEqual(await page.evaluate(() => SELN.size), 1, why + ': hold and drag still draws the box');
      await page.evaluate(() => { __show(); atk7fEnd(); SELN.add(__u.id); refreshCtl(); atk7fStart(); }); await tap(600, 200); assert.ok(await page.evaluate(() => !atk7f && __u.po.o === 'attack'), why + ': the spot for Attack');
      const pad = await page.evaluate(() => { homeCamera(); closePanel(); selClear(); const k = [4, 5, 6, 7, 0, 1, 2, 3].find(k => !game.sides[0].slots[k]), q = slotPos(0, k), w = P(q.u, q.v); cam.x = w.x; if (MAP.open) cam.y = w.y - Y_BOT - (200 - V.A) / V.S; clampCam(); return [(w.x - cam.x) * V.S + V.cw / 2, (w.y - YB()) * V.S + V.A]; });
      await tap(...pad); assert.ok(await page.evaluate(() => selPad !== null), why + ': a pad opens'); await page.evaluate(() => closePanel());
    }
    if (name === 'an open map') { // two fingers still pan
      const y0 = await page.evaluate(() => { cam.x = 900; cam.y = 0; clampCam(); return cam.x; }); await T('touchStart', [400, 200]); await T('touchStart', [400, 200], [480, 200]); for (let k = 1; k < 5; k++) await T('touchMove', [400 - 20 * k, 200], [480 - 20 * k, 200]); await T('touchEnd'); assert.ok(await page.evaluate(x => cam.x > x + 40 && !P7F.on, y0));
    }
    // press and hold: every unit of the type
    await page.evaluate(() => { const e = spawnUnit(game, 0, 'tank', __u.u + 300, __u.v); ctlStay(game, e, e.u, e.v); }); const p = await page.evaluate(() => __show()); await T('touchStart', p); await page.waitForTimeout(650); await T('touchEnd'); assert.strictEqual(await page.evaluate(() => SELN.size), 2);
    // an error inside a tap: the next one works
    await page.evaluate(() => { window.__h = handleTap; handleTap = () => { handleTap = __h; throw new Error('planted'); }; }); await tap(500, 150); await tap(...await page.evaluate(() => __show())); assert.strictEqual(await page.evaluate(() => SELN.size), 1, 'after an error inside a tap');
    // let go by the page itself: a menu, the page hidden, the Campaign page
    for (const how of ['pauseGame()', 'openCodex("how")', 'document.dispatchEvent(new Event("visibilitychange"))', 'gaOpen("campaign")']) { assert.ok(await page.evaluate(how => { paused = false; hideOverlay(); cv.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 950, isPrimary: true, clientX: 400, clientY: 200 })); const was = !!gest; eval(how); const r = was && !gest; if (CX.open) closeCodex(); gaDrop(); paused = false; hideOverlay(); return r; }, how), how); }
    // nothing invisible on top of the field
    const top = await page.evaluate(() => { closePanel(); selClear(); $('toasts').textContent = ''; $('alerts').textContent = ''; const out = new Set(); for (let x = 130; x < 720; x += 30) for (let y = 70; y < 290; y += 20) { const e = document.elementFromPoint(x, y); if (e !== cv && !e.closest('#abil,#mm7f')) out.add(e.id || e.tagName); } return [...out]; }); assert.deepStrictEqual(top, []);
    assert.deepStrictEqual(errors.filter(e => e !== 'planted'), []);
  } finally { await b.close(); }
});
