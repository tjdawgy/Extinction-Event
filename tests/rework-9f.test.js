// Batch 9f: the factions' new names (The Red Oath, The Thrum) and their own team colours. Names and colours only: the fingerprints
// (tests/determinism.test.js, tests/slow/) are what shows that play did not change.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const { findPlaywright, NARROW, openPage } = require('./browser-kit');
const { HTML_PATH } = require('./load-sim');

const pw = findPlaywright(), skip = !pw && 'playwright not installed';
let browser;
test.before(async () => { if (pw) browser = await pw.chromium.launch(); });
test.after(async () => { if (browser) await browser.close(); });
const prefs = (me, foe, color, start) => `try { localStorage.setItem('extinctionEvent.factions', '${JSON.stringify({ me, foe })}'); ${color ? `localStorage.setItem('extinctionEvent.color', '${color}');` : ''} ${start ? `localStorage.setItem('extinctionEvent.start', '${start}');` : ''} } catch (e) {}`;
const go = async page => { await page.click('#bPlay'); await page.click('#bMapGo'); await page.waitForTimeout(200); };
const OLD = /last\s*fist|bloomhost/i;

test('the built game holds the old names only in comments and as the lower-case keys', () => {
  const html = fs.readFileSync(HTML_PATH, 'utf8'); // a string or template with an old name: the name outside a comment
  const bad = [];
  let block = false;
  for (const line of html.split('\n')) {
    let l = line;
    if (block) { const e = l.indexOf('*/'); if (e < 0) continue; l = l.slice(e + 2); block = false; }
    l = l.replace(/\/\*.*?\*\//g, '').replace(/(^|[\s;,{})])\/\/ .*$/, '$1').replace(/<!--.*?-->/g, '');
    const o = l.search(/(^|\s)\/\*/); if (o >= 0) { block = true; l = l.slice(0, o); }
    if (/Last\s?Fist|LAST FIST|Bloomhost|BLOOMHOST/.test(l)) bad.push(l.slice(0, 160));
  }
  assert.deepStrictEqual(bad, []);
});

test('no old name on any screen: setup, every Codex tab, unit tips, Test Range, a match as each faction, the end screens', { skip }, async () => {
  const { page, errors } = await openPage(browser, NARROW, { teams: true });
  const see = async where => { const t = await page.evaluate(() => { const c = document.body.cloneNode(true); for (const s of c.querySelectorAll('script, style')) s.remove(); return c.textContent + ' ' + [...document.querySelectorAll('[aria-label], [title], [placeholder]')].map(e => [e.getAttribute('aria-label'), e.title, e.placeholder].join(' ')).join(' ') + document.title; }); const m = OLD.exec(t); assert.ok(!m, `${where}: ${m && t.slice(Math.max(0, m.index - 60), m.index + 60)}`); return t; };
  assert.match(await see('setup'), /Red Oath.*Thrum/s);
  const tabs = await page.evaluate(() => { openCodex(); return CX_TABS().map(t => t[0]); });
  for (const k of tabs) { await page.evaluate(k => openCodex(k), k); await see('Codex ' + k); }
  const more = await page.evaluate(() => { const out = []; for (const k in UNIT_TIPS) out.push(JSON.stringify(UNIT_TIPS[k])); for (const k in UDEF) out.push(UDEF[k].name, UDEF[k].desc); for (const k in BDEFS) for (const t in BDEFS[k]) out.push(JSON.stringify([BDEFS[k][t].name, BDEFS[k][t].desc])); for (const k of [...FACTION_KEYS, 'random']) out.push(factionDesc(k)); for (const c of TUT_CH) { out.push(c.name, c.blurb); } return out.join('\n'); });
  assert.ok(!OLD.test(more), OLD.exec(more) && more.slice(OLD.exec(more).index - 60, OLD.exec(more).index + 60));
  await page.reload(); await page.waitForTimeout(200); await page.click('#bRange'); await page.waitForTimeout(200); await see('Test Range');
  for (const f of ['lastfist', 'bloomhost']) {
    await page.reload(); await page.waitForTimeout(200); await page.click(`#meSeg [data-f="${f}"]`); await page.click('#foeSeg [data-f="bloomhost"]'); await go(page); await see('match ' + f);
    await page.evaluate(() => { game.countdown = 0; hideCountdown(); for (let i = 0; i < 120; i++) update(game, TICK); game.over = true; game.winner = 0; showEnd(); });
    for (const t of await page.evaluate(() => REP_TABS)) { await page.evaluate(t => repShow(t), t); await see('end ' + t); }
    assert.ok(!OLD.test(await page.evaluate(() => logText(game, { version: VERSION, diff: 'Normal', persona: 'x', result: 'Victory' }))), 'the copied match log');
  }
  assert.deepStrictEqual(errors, []); await page.close();
});

test('Faction is the default; a colour already saved stays; each side in its own colour, the same faction twice: one no faction owns', { skip }, async () => {
  for (const [saved, want] of [[null, 'faction'], ['random', 'random'], ['pink', 'pink'], ['nonsense', 'faction']]) {
    const { page } = await openPage(browser, NARROW, { teams: true, init: prefs('lastfist', 'bloomhost', saved) });
    assert.strictEqual(await page.evaluate(() => colorPick), want); await page.close();
  }
  const { page, errors } = await openPage(browser, NARROW, { teams: true, init: prefs('bloomhost', 'lastfist', null, 'right') });
  await go(page);
  assert.deepStrictEqual(await page.evaluate(() => [game.tc, TEAM[0].name, TEAM[1].name]), [['oath', 'thrum'], 'Oath red', 'Thrum green'], 'the player on the right as the Thrum');
  const r = await page.evaluate(() => { const own = Object.values(FAC_COLOR), bad = []; for (const a of FACTION_KEYS) for (const b of FACTION_KEYS) for (let i = 0; i < 200; i++) { const [x, y] = palFaction(a, b); if (x !== FAC_COLOR[a] || !palOk(x, y) || (a !== b ? y !== FAC_COLOR[b] : own.includes(y))) bad.push([a, b, x, y]); } return bad.slice(0, 3); });
  assert.deepStrictEqual(r, []); assert.deepStrictEqual(errors, []); await page.close();
});

for (const [start, color] of [['left', 'faction'], ['right', 'faction'], ['left', 'gold']]) test(`a Random opponent stays neutral until one of its units or buildings is seen, through a save too (${start}, ${color})`, { skip }, async () => {
  const { page, errors } = await openPage(browser, NARROW, { teams: true, init: prefs('axiarchs', 'random', color, start) });
  await go(page);
  const look = () => page.evaluate(() => { drawNow(); const f = foeS(); return { foe: TEAM[f].name, css: getComputedStyle(document.documentElement).getPropertyValue('--foe').trim(), real: PALETTE[game.tc[f]].main, mine: TEAM[myS()].name, hidden: game.tc[2] === '?', hide: TEAM_HIDE.main }; });
  assert.match(await page.evaluate(() => { game.countdown = INTRO_T + COUNTDOWN; cdShown = ''; updateIntro(); return document.querySelector('#cd small').textContent; }), /^DESTROY THE ENEMY HQ$/);
  await page.evaluate(() => { game.countdown = 0; hideCountdown(); for (const s of game.sides) s.aiT = 1e9; paused = true; for (let i = 0; i < 60; i++) update(game, TICK); });
  let a = await look(); assert.ok(a.hidden && a.foe === 'Enemy' && a.css === a.hide && a.mine === 'Gold', JSON.stringify(a));
  // an enemy unit out of sight changes nothing; the save keeps it hidden
  await page.evaluate(() => { spawnUnit(game, foeS(), 'rifle', hqU(foeS()), 0); update(game, TICK); saveGame(); }); a = await look(); assert.ok(a.hidden && a.foe === 'Enemy');
  await page.reload(); await page.waitForTimeout(250); await page.click('#bResume'); await page.waitForTimeout(150);
  a = await look(); assert.ok(a.hidden && a.foe === 'Enemy', 'still hidden after a resume');
  await page.evaluate(() => { spawnUnit(game, foeS(), 'rifle', hqU(myS()) + dirOf(myS()) * 200, 0); for (let i = 0; i < 30; i++) update(game, TICK); });
  a = await look(); assert.ok(!a.hidden && a.foe !== 'Enemy', JSON.stringify(a));
  assert.deepStrictEqual(await page.evaluate(() => game.tc.length), 2);
  assert.deepStrictEqual(errors, []); await page.close();
});

test('an opponent the player picked is never hidden; a match that ends unscouted shows its colours', { skip }, async () => {
  const { page, errors } = await openPage(browser, NARROW, { teams: true, init: prefs('lastfist', 'bloomhost') });
  await go(page); assert.deepStrictEqual(await page.evaluate(() => [game.tc.length, TEAM[1].name]), [2, 'Thrum green']);
  assert.strictEqual(await page.evaluate(() => { game.tc.push('?'); game.over = true; drawNow(); return TEAM[1].name; }), 'Thrum green');
  assert.deepStrictEqual(errors, []); await page.close();
});

test('the signals stay clear of the new colours; Oath red and Thrum green differ in brightness', { skip }, async () => {
  const { page } = await openPage(browser, NARROW);
  const r = await page.evaluate(() => {
    const lab = h => { const l = [1, 3, 5].map(i => { const c = parseInt(h.slice(i, i + 2), 16) / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }), f = t => t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116, X = f((0.4124 * l[0] + 0.3576 * l[1] + 0.1805 * l[2]) / 0.95047), Y = f(0.2126 * l[0] + 0.7152 * l[1] + 0.0722 * l[2]), Z = f((0.0193 * l[0] + 0.1192 * l[1] + 0.9505 * l[2]) / 1.08883); return [116 * Y - 16, 500 * (X - Y), 200 * (Y - Z)]; };
    const d = (a, b) => { const p = lab(a), q = lab(b); return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); }, css = k => getComputedStyle(document.documentElement).getPropertyValue(k).trim();
    const O = PALETTE.oath.main, T = PALETTE.thrum.main;
    return { L: lab(T)[0] - lab(O)[0], hp: d(hpColor(1), T), en: d(css('--energy'), T), bad: d(css('--bad'), O), low: d(hpColor(0.1), O) };
  });
  assert.ok(r.L > 30, `lightness apart ${r.L}`); for (const [k, min] of [['hp', 40], ['en', 40], ['bad', 25], ['low', 25]]) assert.ok(r[k] > min, `${k}: ${r[k]}`); // the reds share a hue: brightness and the white edge on markers and pings keep them apart
  await page.close();
});
