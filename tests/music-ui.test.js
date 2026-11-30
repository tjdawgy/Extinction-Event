// v3.01 title music, v3.02 battle playlist and Settings, in a real browser (headless Chromium): the title theme on the menus
// only; the battle songs in matches and the Test Range, crossfaded, shuffled (never twice in a row) or in order, per-song
// switches, Skip, Now Playing; only the playing and the next song load; Master / Music / Sound Effects gains, applied while
// dragging and independent of each other; paused in the background; every setting kept after a reload; Settings from the
// main menu, the pause menu and the Test Range without disturbing the match. Screenshots: tests/screenshots/settings-*.png
// (docs/screenshots with EE_DOC_SHOTS=1).
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { findPlaywright, PHONE, NARROW, openPage } = require('./browser-kit');

const pw = findPlaywright();
const skip = !pw && 'playwright not installed';
const OUT = process.env.EE_DOC_SHOTS ? path.join(__dirname, '..', 'docs', 'screenshots') : path.join(__dirname, 'screenshots');
let browser;
test.before(async () => { if (pw) { browser = await pw.chromium.launch(); fs.mkdirSync(OUT, { recursive: true }); } });
test.after(async () => { if (browser) await browser.close(); });

const st = page => page.evaluate(() => ({
  now: musicNow(), cur: MUSIC.cur ? MUSIC.cur.track.id : null,
  title: { live: MUSIC.title.live, paused: MUSIC.title.el.paused, t: MUSIC.title.el.currentTime, loop: MUSIC.title.el.loop, src: MUSIC.title.el.src, g: MUSIC.title.gain ? MUSIC.title.gain.gain.value : null },
  decks: MUSIC.deck.map(d => ({ live: d.live, paused: d.el.paused, src: (d.el.getAttribute('src') || '').split('/').pop(), t: d.el.currentTime, g: d.gain ? d.gain.gain.value : null })),
  bus: SND.ctx ? { master: SND.out.gain.value, music: SND.musBus.gain.value, sfx: SND.sfxBus.gain.value } : null,
}));
const playing = s => s.decks.filter(d => d.live && !d.paused);
const toMatch = async page => { await page.click('#bPlay'); await page.click('#bMapGo'); await page.waitForFunction(() => MUSIC.cur && !MUSIC.cur.el.paused && MUSIC.cur.el.currentTime > 0.1, null, { timeout: 8000 }); };

test('the files sit in assets/audio, one list names every track', () => {
  const root = path.join(__dirname, '..'), html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  for (const f of ['title-theme', 'battle-song-1', 'battle-song-2', 'battle-song-metal', 'battle-song-viking']) {
    assert.ok(fs.existsSync(path.join(root, `assets/audio/${f}.mp3`)), f);
    assert.ok(!fs.existsSync(path.join(root, `${f}.mp3`)), 'no copy at the root: ' + f);
    assert.match(html, new RegExp(`src: 'assets/audio/${f}\\.mp3'`));
  }
  const list = html.slice(html.indexOf('const MUSIC_TRACKS = ['), html.indexOf('];', html.indexOf('const MUSIC_TRACKS = [')));
  assert.deepStrictEqual([...list.matchAll(/name: '([^']+)'/g)].map(m => m[1]), ['Title Theme', 'Battle Song 1', 'Battle Song 2', 'Metal', 'Viking']);
});

test('music: title on the menu after the first tap, fades out as a match starts while a battle song fades in, back at the menu', { skip }, async () => {
  const requests = [];
  const { page, errors } = await openPage(browser, PHONE, { title: true });
  page.on('request', r => { const m = r.url().match(/audio\/([\w-]+)\.mp3/); if (m) requests.push(m[1]); });
  await page.waitForTimeout(500);
  assert.strictEqual((await st(page)).title.live, false, 'no music before the first tap (headless Chromium blocks autoplay)');
  assert.deepStrictEqual([...new Set(requests)].filter(f => f.startsWith('battle')), [], 'no battle song loads at startup');
  await page.click('#title');
  await page.waitForFunction(() => MUSIC.title.live && !MUSIC.title.el.paused && MUSIC.title.el.currentTime > 0.2, null, { timeout: 8000 });
  await page.waitForTimeout(500);
  let s = await st(page);
  assert.ok(s.title.loop === true && /title-theme\.mp3$/.test(s.title.src), JSON.stringify(s.title));
  assert.strictEqual(s.now, 'Title Theme');
  assert.ok(Math.abs(s.title.g * s.bus.music * s.bus.master - 0.5) < 0.02, 'about 50% (the Music default): ' + JSON.stringify(s));
  assert.strictEqual(playing(s).length, 0);
  await page.click('#bPlay'); await page.waitForTimeout(300);
  assert.ok(!(await st(page)).title.paused, 'map select keeps the title');
  // sample inside the page from the tap on Play until the title pauses
  await page.evaluate(() => { window.__mus = []; const t0 = performance.now();
    const id = setInterval(() => { const T = MUSIC.title, c = MUSIC.cur; const r = [performance.now() - t0, T.gain.gain.value, T.el.paused, T.live, c ? c.gain && c.gain.gain.value : -1]; window.__mus.push(r); if (r[2] || r[0] > 6000) clearInterval(id); }, 20); });
  await page.click('#bMapGo');
  await page.waitForFunction(() => window.__mus.some(r => r[2]), null, { timeout: 6000 });
  const tr = await page.evaluate(() => window.__mus);
  const off = tr.find(r => !r[3]), end = tr.find(r => r[2]);
  assert.ok(off && end, 'the title stopped and paused');
  const fade = end[0] - off[0];
  assert.ok(fade > 800 && fade < 2000, 'about a 1 s fade: ' + fade.toFixed(0) + ' ms');
  assert.ok(tr.some(r => !r[2] && r[1] > 0.1 && r[1] < 0.9), 'the title went down gradually, not cut');
  assert.ok(tr.some(r => r[4] > 0.1 && r[4] < 0.9), 'the battle song came up gradually');
  await page.waitForFunction(() => MUSIC.cur && MUSIC.cur.el.currentTime > 0.1, null, { timeout: 8000 });
  s = await st(page);
  assert.strictEqual(playing(s).length, 1, 'one battle song playing');
  assert.ok(['Battle Song 1', 'Battle Song 2', 'Metal', 'Viking'].includes(s.now), s.now);
  const loaded = [...new Set(requests)].filter(f => f.startsWith('battle'));
  assert.ok(loaded.length <= 2, 'only the playing song and the next one load: ' + loaded);
  // back to the main menu: the battle song fades out, the title restarts from the top
  await page.evaluate(() => showStart());
  await page.waitForFunction(() => MUSIC.title.live && !MUSIC.title.el.paused && MUSIC.deck.every(d => d.el.paused), null, { timeout: 4000 });
  s = await st(page);
  assert.ok(s.title.t < 1.5, 'restarted from the top: ' + s.title.t);
  assert.strictEqual(s.cur, null);
  assert.deepStrictEqual(errors, []);
  await page.close();
});

test('playlist: crossfade near the end, shuffle never repeats, in order follows the list, per-song switches, skip, all off', { skip }, async () => {
  const { page, errors } = await openPage(browser, PHONE);
  await page.mouse.click(5, 200);
  await toMatch(page);
  // shuffle (the default): many picks, never the song just played
  const rep = await page.evaluate(() => { let n = 0, seen = new Set(); for (const t of battleTracks()) for (let i = 0; i < 200; i++) { const p = musPick(t); if (p === t) n++; seen.add(p.id); } return { n, seen: seen.size }; });
  assert.deepStrictEqual(rep, { n: 0, seen: 4 }, 'shuffle never picks the same song twice in a row');
  // crossfade: put the current song 3 s from its end
  await page.evaluate(() => { const a = MUSIC.cur.el; a.currentTime = Math.max(0, a.duration - 3); });
  const first = (await st(page)).cur;
  await page.evaluate(() => { window.__xf = []; const t0 = performance.now(); const id = setInterval(() => { window.__xf.push([performance.now() - t0, ...MUSIC.deck.map(d => [d.live, d.el.paused, d.gain ? d.gain.gain.value : 0])]); if (performance.now() - t0 > 5000) clearInterval(id); }, 25); });
  await page.waitForFunction(() => window.__xf.length && window.__xf[window.__xf.length - 1][0] > 4800, null, { timeout: 8000 });
  const xf = await page.evaluate(() => window.__xf);
  const both = xf.filter(r => !r[1][1] && !r[2][1] && r[1][2] > 0.05 && r[2][2] > 0.05);
  assert.ok(both.length * 25 > 1000, 'both songs audible together for a while (about 2 s): ' + both.length * 25 + ' ms');
  let s = await st(page);
  assert.notStrictEqual(s.cur, first, 'the next song is playing');
  assert.strictEqual(playing(s).length, 1, 'the old one stopped');
  // in order
  await page.evaluate(() => audSet({ shuffle: false }));
  assert.deepStrictEqual(await page.evaluate(() => { const o = []; let t = battleTracks()[0]; for (let i = 0; i < 5; i++) { t = musPick(t); o.push(t.id); } return o; }), ['battle2', 'metal', 'viking', 'battle1', 'battle2']);
  // per-song switches: only Metal and Viking
  await page.evaluate(() => audSet({ off: ['battle1', 'battle2'] }));
  await page.waitForTimeout(1500);
  s = await st(page);
  assert.ok(['metal', 'viking'].includes(s.cur), 'a song switched off gives way to one that is on: ' + s.cur);
  // Skip through the pause menu's Settings; Now Playing follows
  await page.click('#bPause'); await page.click('#bSettings');
  for (let i = 0; i < 3; i++) {
    const before = await page.textContent('#npName');
    await page.click('#bSkip'); await page.waitForTimeout(1300);
    const after = await page.textContent('#npName');
    assert.ok(['Metal', 'Viking'].includes(after) && after !== before, `skip ${before} → ${after}`);
    assert.strictEqual(after, await page.evaluate(() => musicNow()));
  }
  // the switches in Settings: everything off, no battle music
  await page.click('#trkList button[data-id="metal"]'); await page.click('#trkList button[data-id="viking"]');
  await page.waitForTimeout(1600);
  s = await st(page);
  assert.strictEqual(s.cur, null, 'all songs off: no battle music');
  assert.strictEqual(playing(s).length, 0);
  assert.strictEqual(await page.textContent('#npName'), 'Nothing');
  await page.click('#trkList button[data-id="viking"]');
  await page.waitForFunction(() => MUSIC.cur && MUSIC.cur.track.id === 'viking' && !MUSIC.cur.el.paused, null, { timeout: 5000 });
  assert.deepStrictEqual(errors, []);
  await page.close();
});

test('settings: sliders apply while dragging; Music Off keeps the effects, Effects Off keeps the music; kept after a reload; reset', { skip }, async () => {
  const { page, errors } = await openPage(browser, PHONE);
  await page.mouse.click(5, 200);
  await toMatch(page);
  await page.click('#bPause'); await page.click('#bSettings');
  // drag the Master slider with the mouse: the gain follows on the way, not only on release
  const box = await page.locator('#s_master').boundingBox(), y = box.y + box.height / 2;
  await page.mouse.move(box.x + box.width - 4, y); await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.6, y, { steps: 4 });
  const mid = await page.evaluate(() => SND.out.gain.value);
  await page.mouse.move(box.x + box.width * 0.3, y, { steps: 4 });
  const mid2 = await page.evaluate(() => SND.out.gain.value);
  await page.mouse.up();
  assert.ok(mid < 0.75 && mid > 0.45 && mid2 < 0.4 && mid2 > 0.15, `master follows the drag: ${mid}, ${mid2}`);
  assert.strictEqual(await page.textContent('#n_master'), Math.round(mid2 * 100) + '%');
  const setRange = (id, v) => page.evaluate(([id, v]) => { const s = document.getElementById(id); s.value = v; s.dispatchEvent(new Event('input', { bubbles: true })); }, [id, v]);
  await setRange('s_music', 80); await setRange('s_sfx', 35);
  let s = await st(page);
  assert.ok(Math.abs(s.bus.music - 0.8) < 1e-6 && Math.abs(s.bus.sfx - 0.35) < 1e-6, JSON.stringify(s.bus));
  // Music Off: the music stops, the effects play on
  await page.click('#t_music button[data-v="0"]'); await page.waitForTimeout(1300);
  s = await st(page);
  assert.strictEqual(playing(s).length, 0, 'music off');
  assert.strictEqual(s.bus.music, 0);
  assert.strictEqual(await page.textContent('#npName'), 'Music is off');
  assert.strictEqual(await page.evaluate(() => { SND.last = {}; SND.tok = 4; return sndPlay('built'); }), true, 'effects still play');
  assert.ok(s.bus.sfx > 0.3);
  // Effects Off and Music On: the music comes back, no effects
  await page.click('#t_sfx button[data-v="0"]'); await page.click('#t_music button[data-v="1"]');
  await page.waitForFunction(() => MUSIC.cur && !MUSIC.cur.el.paused, null, { timeout: 5000 });
  s = await st(page);
  assert.strictEqual(s.bus.sfx, 0); assert.ok(Math.abs(s.bus.music - 0.8) < 1e-6);
  assert.strictEqual(await page.evaluate(() => { SND.last = {}; SND.tok = 4; return sndPlay('built'); }), false, 'effects off');
  await page.click('#t_order button[data-v="0"]'); await page.click('#trkList button[data-id="metal"]');
  // a reload keeps every setting
  await page.reload(); await page.waitForTimeout(300);
  await page.click('#bSettings');
  const ui = await page.evaluate(() => ({ m: document.getElementById('n_master').textContent, mu: document.getElementById('n_music').textContent, fx: document.getElementById('n_sfx').textContent,
    mOn: document.querySelector('#t_music .on').textContent, fxOn: document.querySelector('#t_sfx .on').textContent, order: document.querySelector('#t_order .on').textContent,
    off: [...document.querySelectorAll('#trkList button:not(.on)')].map(b => b.dataset.id) }));
  assert.deepStrictEqual(ui, { m: Math.round(mid2 * 100) + '%', mu: '80%', fx: '35%', mOn: 'On', fxOn: 'Off', order: 'In order', off: ['metal'] });
  // the old Sound key: an Off carries over once (both off) when there are no audio settings yet
  await page.evaluate(() => { localStorage.removeItem('extinctionEvent.audio'); localStorage.setItem('extinctionEvent.sound', 'off'); });
  await page.reload(); await page.waitForTimeout(300);
  assert.deepStrictEqual(await page.evaluate(() => [AUD.musicOn, AUD.sfxOn, AUD.music]), [false, false, 0.5]);
  // Reset: the defaults (Master 100%, Music 50%, Effects 100%, both on, shuffle, every song)
  await page.click('#bSettings'); await page.click('#bAudReset');
  assert.deepStrictEqual(await page.evaluate(() => JSON.parse(localStorage.getItem('extinctionEvent.audio'))), { master: 1, music: 0.5, sfx: 1, musicOn: true, sfxOn: true, shuffle: true, off: [] });
  assert.strictEqual(await page.textContent('#n_music'), '50%');
  assert.deepStrictEqual(errors, []);
  await page.close();
});

test('settings mid-match and in the Test Range leave the game as it was; the background pauses the music', { skip }, async () => {
  const { page, errors } = await openPage(browser, PHONE);
  await page.mouse.click(5, 200);
  await page.click('#bSettings'); await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(OUT, 'settings-menu.png') });
  assert.ok(await page.isDisabled('#bSkip'), 'Skip waits for a match');
  await page.click('#bSetBack');
  assert.ok(await page.isVisible('#bPlay'), 'back at the main menu');
  await toMatch(page);
  await page.evaluate(() => { game.countdown = 0; }); await page.waitForTimeout(800);
  await page.click('#bPause');
  const before = await page.evaluate(() => ({ t: game.t, seed: game.seed, n: game.ents.length, cr: game.sides[myS()].credits }));
  await page.click('#bSettings'); await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(OUT, 'settings-match.png') });
  await page.click('#t_order button[data-v="0"]'); await page.click('#bSkip'); await page.waitForTimeout(1500);
  const during = await page.evaluate(() => ({ t: game.t, seed: game.seed, n: game.ents.length, cr: game.sides[myS()].credits }));
  assert.deepStrictEqual(during, before, 'the paused match is untouched');
  await page.click('#bSetBack');
  assert.ok(await page.isVisible('#bRes'), 'back to the pause menu');
  await page.click('#bRes'); await page.waitForTimeout(800);
  assert.ok(await page.evaluate(t => !paused && game.t > t, before.t), 'the same match plays on');
  // the background: paused where it is, resumed on return
  const hide = h => page.evaluate(h => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => h }); document.dispatchEvent(new Event('visibilitychange')); }, h);
  await hide(true); await page.waitForTimeout(400);
  let s = await st(page);
  assert.strictEqual(s.decks.filter(d => !d.paused).length, 0, 'every deck paused in the background');
  assert.ok(s.cur, 'the song is kept');
  const at = s.decks.find(d => d.live).t;
  await hide(false); await page.mouse.click(5, 5);
  await page.waitForFunction(() => MUSIC.cur && !MUSIC.cur.el.paused, null, { timeout: 4000 });
  s = await st(page);
  assert.ok(s.decks.find(d => d.live).t >= at - 0.05, 'resumed where it was');
  // the Test Range: battle songs; the gear opens Settings, the fight waits and carries on
  await page.evaluate(() => showStart()); await page.click('#bRange');
  await page.waitForFunction(() => TR.on && MUSIC.cur && !MUSIC.cur.el.paused, null, { timeout: 5000 });
  assert.ok((await st(page)).title.live === false, 'no title theme in the Test Range');
  await page.evaluate(() => { hideOverlay(); TR.tool = { kind: 'u', type: 'rifle', fac: 'lastfist' }; trPlace([0], 300, 0, TR.tool, 0, 3); trPlace([0], 700, 0, TR.tool, 1, 3); trGoTap(); });
  await page.waitForTimeout(400);
  await page.click('#trCfg'); await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(OUT, 'settings-range.png') });
  const t1 = await page.evaluate(() => [TR.go, TR.games[0].t]);
  assert.strictEqual(t1[0], false, 'the fight waits behind Settings');
  await page.click('#bSkip'); await page.waitForTimeout(400);
  assert.strictEqual(await page.evaluate(() => TR.games[0].t), t1[1]);
  await page.click('#bSetBack'); await page.waitForTimeout(400);
  assert.ok(await page.evaluate(t => TR.on && TR.go && TR.games[0].t > t && document.getElementById('ov').classList.contains('hide'), t1[1]), 'and carries on after');
  assert.deepStrictEqual(errors, []);
  await page.close();
});

test('settings fit a small iPhone in landscape without scrolling', { skip }, async () => {
  const { page, errors } = await openPage(browser, NARROW);
  await page.click('#bSettings'); await page.waitForTimeout(300);
  const r = await page.evaluate(() => { const b = document.getElementById('box'); return { sh: b.scrollHeight, ch: b.clientHeight, sw: document.documentElement.scrollWidth, w: innerWidth }; });
  assert.ok(r.sh <= r.ch + 1, 'no vertical scroll: ' + JSON.stringify(r));
  assert.ok(r.sw <= r.w, 'no horizontal scroll');
  await page.screenshot({ path: path.join(OUT, 'settings-narrow.png') });
  assert.deepStrictEqual(errors, []);
  await page.close();
});
