// v3.42: the campaign's recorded voices (tools/voices/, ground-assault/campaign/voice/). Every line of missions 1 and 2 in the code has one clip with the same words, every clip
// belongs to a line and is over before the next one starts; the two pages hold the same player; on the RTS page: a line's voice, pause, the switch in Settings, saved for offline play.
// What is in the clips (loudness, silence) is checked by tools/voices/check.py, the scenes and mission 1 by ground-assault/dev/voicetest.js.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const http = require('http');
const vm = require('vm');
const { findPlaywright, NARROW, openPage } = require('./browser-kit');
const ROOT = path.join(__dirname, '..'), GA = path.join(ROOT, 'ground-assault'), rd = (...p) => fs.readFileSync(path.join(...p), 'utf8');
const pw = findPlaywright(), skip = !pw && 'playwright not installed';
const OUT = process.env.EE_DOC_SHOTS ? path.join(ROOT, 'docs', 'screenshots') : path.join(__dirname, 'screenshots');

const block = s => s.slice(s.indexOf('/*<voices>*/') + 12, s.indexOf('/*</voices>*/')), ga = rd(GA, 'index.html'), rts = rd(ROOT, 'src/ui/voice.js');
const table = s => vm.runInNewContext(block(s).split('\n// Plays the campaign')[0] + '\nJSON.stringify(VOT)'.replace(/^/, ';'));
const T = { ga: JSON.parse(table(ga)), rts: JSON.parse(table(rts)) }, LINES = JSON.parse(rd(ROOT, 'tools/voices/lines.json')), key = l => l.who + '|' + l.words, key2 = l => l[2] + '|' + l[3];
const M1 = /CMPV='(\w+)'/.exec(ga)[1], M2 = /'(\w+)\/convoy'/.exec(ga)[1];
const W = { GACAMP: { scenes: { pipeline: {} } } }, scene = (dir, name) => { vm.runInNewContext(rd(GA, 'campaign', dir, name + '.js'), { window: W, Math, console }); return W.GACAMP.scenes[name].shots; };
const SC = [[M1, 'pipeline'], [M1, 'lunch'], [M1, 'stitches'], [M2, 'convoy'], [M2, 'here']].map(([d, n]) => [n, scene(d, n)]);

test('every line in the code has a clip with the same words, and no clip is left over', () => {
  const said = new Set(SC.flatMap(([, S]) => S.flatMap(s => (s.lines || []).map(key2))).filter(k => !k.startsWith('Loudspeaker')));
  const src = rd(GA, 'campaign', M1, 'mission.js'), str = q => vm.runInNewContext(q);
  const calls = [...src.matchAll(/\bsay\(('[^']+'),('(?:[^'\\]|\\.)*')/g)]; assert.strictEqual(calls.length, src.match(/\bsay\('/g).length); for (const m of calls) said.add(str(m[1]) + '|' + str(m[2]));
  said.add('Old man|' + str(/const w=('You ever[^']*')/.exec(src)[1]));
  assert.deepStrictEqual([...said].sort(), Object.keys(T.ga).sort());
  const L = vm.runInNewContext('(' + /const M2L = (\{[\s\S]*?\n\});/.exec(rd(ROOT, 'src/ui/mission2.js'))[1] + ')'), lines = Object.values(L).flat().filter(l => l[0]);
  assert.deepStrictEqual([...new Set(lines.map(l => l[0] + '|' + l[1]))].sort(), Object.keys(T.rts).sort());
  for (const [w, t, s] of lines) assert.ok(T.rts[w + '|' + t][1] <= s, `${t}: inside its ${s} s`);
  assert.deepStrictEqual(LINES.map(key).sort(), [...Object.keys(T.ga), ...Object.keys(T.rts)].sort());
  const files = [...Object.values(T.ga), ...Object.values(T.rts)].map(v => v[0] + '.mp3'); assert.deepStrictEqual(fs.readdirSync(path.join(GA, 'campaign/voice')).sort(), files.sort());
  for (const f of files) assert.ok(fs.statSync(path.join(GA, 'campaign/voice', f)).size > 2000, f);
});

test('in the scenes: each clip ends before its subtitle goes and before the next line starts', () => {
  for (const [n, S] of SC) {
    let t = 0; const A = []; for (const s of S) { for (const l of s.lines || []) A.push([t + l[0], t + l[1], key2(l)]); t += s.dur; }
    A.forEach(([a, b, k], i) => { if (k.startsWith('Loudspeaker')) return; const end = a + T.ga[k][1]; assert.ok(end <= b + 1e-6, `${n}: ${k} ends ${(end - b).toFixed(2)} s after its subtitle`); if (A[i + 1]) assert.ok(b <= A[i + 1][0], `${n}: ${k}`); });
  }
});

test('the two pages have the player of tools/voices/player.js; nobody is called Petrova on screen', () => {
  const p = rd(ROOT, 'tools/voices/player.js'); for (const s of [ga, rts]) assert.ok(block(s).endsWith(p), 'run tools/voices/make.py --tables');
  for (const f of ['src/ui/mission2.js', `ground-assault/campaign/${M1}/mission.js`, `ground-assault/campaign/${M2}/convoy.js`, 'ground-assault/CAMPAIGN.md']) assert.ok(!/Petrova/.test(rd(ROOT, f)), f);
});

test('mission 2 on the RTS page: the voice with its line, pause, the switch, and offline', { skip }, async () => {
  const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.mp3': 'audio/mpeg' };
  const server = http.createServer((q, r) => { let f = path.join(ROOT, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (f.endsWith('/')) f += 'index.html'; if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
  await new Promise(r => server.listen(0, '127.0.0.1', r)); const browser = await pw.chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }), base = `http://127.0.0.1:${server.address().port}/`;
  try {
    const ctx = await browser.newContext({ viewport: { width: 667, height: 375 } }); await ctx.addInitScript(() => { try { localStorage.setItem('extinctionEvent.tutorial', '{"seen":1}'); } catch (e) {} });
    const page = await ctx.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message));
    await page.goto(base); await page.evaluate(() => navigator.serviceWorker.ready.then(() => true)); await page.reload(); await page.waitForTimeout(300); await page.click('#title'); await page.waitForTimeout(500);
    const start = () => page.evaluate(() => { sndWake(); m2Start('again'); });
    const cur = () => page.evaluate(() => VOX.cur()), line = 'Soldier|They\'re growing tomatoes up here.', said = () => page.waitForFunction(k => VOX.cur() === k, line, { timeout: 15000 });
    await start(); await page.waitForFunction(() => performance.getEntriesByType('resource').filter(e => e.name.includes('/voice/')).length === 7); await page.waitForTimeout(500);
    await page.evaluate(() => m2Say('field')); await said(); assert.match(await page.textContent('#m2r'), /^Soldier: They're growing tomatoes/);
    await page.waitForTimeout(250); assert.ok(await page.evaluate(() => SND.duck.gain.value) < 0.85, 'the other sounds are lowered');
    await page.evaluate(() => pauseGame()); await page.waitForTimeout(2200); assert.strictEqual(await cur(), line, 'held by the pause');
    await page.click('#bRes'); await page.waitForFunction(() => /^Dunn/.test(VOX.cur() || ''), null, { timeout: 15000 }); // and then the answer
    await page.evaluate(() => showStart()); assert.strictEqual(await cur(), null, 'leaving stops it');
    // the switch
    await start(); await page.evaluate(() => { m2Say('field'); }); await said(); await page.evaluate(() => pauseGame()); await page.click('#bSettings'); await page.click('#t_vox [data-v="0"]');
    assert.deepStrictEqual(await page.evaluate(() => [VOX.cur(), VOX.on(), localStorage.getItem('extinctionEvent.voices')]), [null, false, '0']);
    await page.click('#t_vox [data-v="1"]'); fs.mkdirSync(OUT, { recursive: true }); await page.screenshot({ path: path.join(OUT, 'voices42-settings.png') });
    const fits = await page.evaluate(() => { const b = $('box').getBoundingClientRect(), r = $('t_vox').getBoundingClientRect(), q = $('t_sharp').getBoundingClientRect(); return b.bottom <= innerHeight && r.bottom <= q.top + 1 && q.bottom <= b.bottom && $('box').scrollHeight <= $('box').clientHeight + 1; }); assert.ok(fits, 'Settings fits on a small phone');
    // offline: the clips come from the service worker's copy
    await page.waitForTimeout(300); await ctx.setOffline(true); server.closeAllConnections(); server.close(); await page.reload(); await start(); await page.waitForTimeout(800);
    await page.evaluate(() => m2Say('drill')); await page.waitForFunction(() => VOX.cur() === 'Soldier|That\'s a drill.', null, { timeout: 15000 });
    assert.deepStrictEqual(errors, []);
  } finally { await browser.close(); server.close(); }
});
