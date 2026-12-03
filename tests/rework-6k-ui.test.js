// v3.05 (batch 6k) in a real browser at 667×375: units settle in the page (the SIM's b6k, drawn by the game's own render).
// Each scene runs in a match on the page's own SIM (the AIs idle, the frame loop paused, ticks stepped in the page), then the
// test checks the settled units hardly move over the last second and draws the field. Screenshots: tests/screenshots/rework6k-*.png
// (docs/screenshots with EE_DOC_SHOTS=1): marines (40 Marines after one move order, 20 s idle), skitterlings (60 Skitterlings
// round a Tank: each its own contact spot, the rest queued), hold-twolane and hold-threelane (30 mixed units holding the
// crossing and the north wall's gap). Also: the Test Range lists the "Batch 6k settling" switch.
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
const snap = async (page, name) => { fs.mkdirSync(OUT, { recursive: true }); await page.screenshot({ path: path.join(OUT, `rework6k-${name}.png`) }); };

async function match(me, foe, map = 'classic') {
  const { page, errors } = await openPage(browser, NARROW);
  await page.click(`#meSeg [data-f="${me}"]`); await page.click(`#foeSeg [data-f="${foe}"]`); await page.click('#bPlay');
  await page.click(`.mapc[data-m="${map}"]`); await page.click('#bMapGo'); await page.waitForTimeout(300);
  await page.evaluate(() => { game.countdown = 0; hideCountdown(); updateIntro(); for (const s of game.sides) s.aiT = 1e9; $('toasts').innerHTML = ''; paused = true; });
  return { page, errors };
}
// steps the page's SIM n seconds; the mean speed (screen px/s) of the units ids over the last second, and their facing flips
const RUN = `(ids, secs) => { const g = game, us = g.ents.filter(e => ids.includes(e.id)); let dist = 0, flips = 0, n = 0;
  for (let i = 0; i < secs * 60; i++) { const pre = us.map(e => [e.u, e.v, e.face]); update(g, TICK); g.events.length = 0;
    if (i >= (secs - 1) * 60) us.forEach((e, k) => { if (e.hp <= 0) return; n++; dist += Math.hypot(e.u - pre[k][0], (e.v - pre[k][1]) * DY); if (e.face !== pre[k][2]) flips++; }); }
  return { speed: n ? dist / n * 60 : 0, flips, alive: us.filter(e => e.hp > 0).length }; }`;
const show = `(u, v) => { for (const f of game.fog) { f.vis.fill(1); f.exp.fill(1); } camJump(u, v); render(ctx, game, game.t, null, -1); }`;

test('b6k is on in a new match, and the Test Range lists its switch', { skip }, async () => {
  const { page, errors } = await match('lastfist', 'bloomhost');
  const r = await page.evaluate(() => ({ on: !!game.rw.b6k, def: REWORK.b6k, tr: TR_RW.some(x => x[0] === 'b6k' && /6k/.test(x[1])), ver: VERSION >= '3.05' }));
  assert.deepStrictEqual(r, { on: true, def: true, tr: true, ver: true }); // v3.06: any version from 3.05 on
  assert.deepStrictEqual(errors, []);
  await page.close();
});

test('40 Marines given one move order settle at the point and stand still', { skip }, async () => {
  const { page, errors } = await match('lastfist', 'bloomhost');
  const r = await page.evaluate(([RUN, show]) => {
    const g = game, s = myS(), us = []; directControl(g, s);
    for (let i = 0; i < 40; i++) us.push(spawnUnit(g, s, 'rifle', 520 + (i % 8) * 6, -40 + Math.floor(i / 8) * 8));
    for (const e of us) ctlHold(e, e.u, e.v);
    command(g, s, us.map(e => e.id), 'go', 760, 10);
    const going = () => us.filter(e => e.po && e.po.o === 'go').map(e => e.id);
    eval(RUN)(us.map(e => e.id), 34); const left = going(), arrived = us.filter(e => !left.includes(e.id)).map(e => e.id);
    const out = { ...eval(RUN)(arrived, 1), going: left.length }; eval(show)(760, 10); return out;
  }, [RUN, show]);
  // the arrived stand still; a few behind the block may still be working round it (6h's bodies, as with b6k off: KNOWN_ISSUES.md)
  assert.ok(r.speed < 0.05 && r.flips === 0 && r.going <= 6, JSON.stringify(r));
  await snap(page, 'marines');
  assert.deepStrictEqual(errors, []);
  await page.close();
});

test('60 Skitterlings attacking one Tank take their own spots round it (the rest queue) and stand still', { skip }, async () => {
  const { page, errors } = await match('bloomhost', 'lastfist');
  const r = await page.evaluate(([RUN, show]) => {
    const g = game, s = myS(), f = foeS(), us = []; directControl(g, s);
    const T = spawnUnit(g, f, 'tank', 820, 0); T.hp = T.maxHp = 1e9; g.sides[f].hush = true; // a target that neither dies nor fires
    for (let i = 0; i < 60; i++) us.push(spawnUnit(g, s, 'skitterling', 560 + (i % 10) * 10, -50 + Math.floor(i / 10) * 18));
    for (const fg of g.fog) { fg.vis.fill(1); fg.exp.fill(1); } command(g, s, us.map(e => e.id), 'target', T.id); // the Tank seen (a target order needs it)
    const out = eval(RUN)(us.map(e => e.id), 25);
    out.inReach = us.filter(e => e.tgt === T.id).length; out.stacked = 0;
    for (const a of us) for (const b of us) if (a.id < b.id && Math.hypot(a.u - b.u, (a.v - b.v) * DY) < 7) out.stacked++;
    eval(show)(780, 0); return out;
  }, [RUN, show]);
  assert.ok(r.speed < 3 && r.flips <= 2 && r.inReach >= 5, JSON.stringify(r));
  await snap(page, 'skitterlings');
  assert.deepStrictEqual(errors, []);
  await page.close();
});

for (const [map, at, from] of [['twolane', [1100, 0], [1100, -260]], ['threelane', [1125, -210], [1125, -420]]]) {
  test(`30 mixed units hold the choke on ${map} and stand still`, { skip }, async () => {
    const { page, errors } = await match('bloomhost', 'lastfist', map);
    const r = await page.evaluate(([RUN, show, at, from]) => {
      const g = game, s = myS(), us = []; directControl(g, s);
      const MIX = [['skitterling', 10], ['rifle', 6], ['tank', 6], ['bulwark', 4], ['titan', 2], ['dreadthorn', 2]]; let k = 0;
      for (const [t, n] of MIX) for (let i = 0; i < n; i++, k++) { const e = spawnUnit(g, s, t, from[0] + ((k % 6) - 2.5) * 18, from[1] + (Math.floor(k / 6) - 2) * 22); ctlHold(e, e.u, e.v); us.push(e); }
      command(g, s, us.map(e => e.id), 'go', at[0], at[1]); eval(RUN)(us.map(e => e.id), 20);
      command(g, s, us.map(e => e.id), 'hold'); const out = eval(RUN)(us.map(e => e.id), 15);
      eval(show)(at[0], at[1]); return out;
    }, [RUN, show, at, from]);
    assert.ok(r.speed < 0.5 && r.flips <= 1 && r.alive === 30, JSON.stringify(r));
    await snap(page, 'hold-' + map);
    assert.deepStrictEqual(errors, []);
    await page.close();
  });
}
