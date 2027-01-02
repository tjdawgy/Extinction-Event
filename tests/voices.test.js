// v3.43: nobody in the campaign speaks aloud: no clips, no switch. A line over a radio ("(radio)" in a scene or mission 1, every line of mission 2's battle) makes a wordless sound in code, over before
// its subtitle goes; people face to face make none; every subtitle stands as long as in v3.41. The two pages hold the same player (tools/voices/player.js), which can still play a clip, should people record some.
// The scenes and mission 1 in the browser: ground-assault/dev/voicetest.js.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const http = require('http');
const vm = require('vm');
const { findPlaywright } = require('./browser-kit');
const ROOT = path.join(__dirname, '..'), GA = path.join(ROOT, 'ground-assault'), rd = (...p) => fs.readFileSync(path.join(...p), 'utf8');
const pw = findPlaywright(), skip = !pw && 'playwright not installed';
const OUT = process.env.EE_DOC_SHOTS ? path.join(ROOT, 'docs', 'screenshots') : path.join(__dirname, 'screenshots');

const block = s => s.slice(s.indexOf('/*<voices>*/') + 12, s.indexOf('/*</voices>*/')), ga = rd(GA, 'index.html'), rts = rd(ROOT, 'src/ui/voice.js'), PL = rd(ROOT, 'tools/voices/player.js'), key2 = l => l[2] + '|' + l[3];
const M1 = /CMPV='(\w+)'/.exec(ga)[1], M2 = /'(\w+)\/convoy'/.exec(ga)[1], M3 = /'(\w+)\/white'/.exec(ga)[1];
const W = { GACAMP: { scenes: { pipeline: {} } } }, scene = (dir, name) => { vm.runInNewContext(rd(GA, 'campaign', dir, name + '.js'), { window: W, Math, console }); return W.GACAMP.scenes[name].shots; };
const SC = [[M1, 'pipeline'], [M1, 'lunch'], [M1, 'stitches'], [M2, 'convoy'], [M2, 'here'], [M3, 'white']].map(([d, n]) => [n, scene(d, n)]);
vm.runInNewContext(/const CMPT=[\s\S]*?\nconst cmpTimes=.*\n/.exec(ga)[0] + 'cmpTimes()', W); // what the page does before it plays "The Convoy"
const M2L = vm.runInNewContext('(' + /const M2L = (\{[\s\S]*?\n\});/.exec(rd(ROOT, 'src/ui/mission2.js'))[1] + ')'), LINES2 = Object.values(M2L).flat().filter(l => l[0]);
// the player with a stand-in for the phone's audio: what a play() would be heard of, and for how long
const player = (radio, table = '{}') => {
  const A = { on: [], off: 0, fetched: [], removed: [] }, par = () => ({ value: 0, setTargetAtTime() {}, cancelScheduledValues() {} }), duck = { gain: { set: [], setTargetAtTime(v) { this.set.push(v); }, cancelScheduledValues() {} } };
  const ctx = { currentTime: 0, state: 'running', createGain: () => ({ gain: par(), connect() {}, disconnect() {} }), createBuffer: (c, n, sr) => { const d = new Float32Array(n); return { duration: n / sr, sr, getChannelData: () => d }; }, decodeAudioData: (r, y) => { y({ duration: 1, clip: 1 }); },
    createBufferSource: () => ({ connect() {}, disconnect() {}, start(t, off) { A.on.push({ b: this.buffer, off }); }, stop() { A.off++; } }) };
  const G = vm.runInNewContext(`const VOT=${table};${PL};({makeVox,radioPcm,syllables,RMEN})`, { Math, Float32Array, Promise, localStorage: { removeItem: k => A.removed.push(k) }, fetch: u => { A.fetched.push(u); return Promise.resolve({ ok: true, arrayBuffer: () => 1 }); } });
  return { ...G, A, ctx, duck, V: G.makeVox({ radio, dir: 'v/', ctx: () => ctx, out: () => ({}), duck: () => duck }) };
};

test('no clips, no spoken lines, no switch; the two pages have the player of tools/voices/player.js', () => {
  const dir = path.join(GA, 'campaign/voice'); assert.deepStrictEqual(fs.existsSync(dir) ? fs.readdirSync(dir) : [], []); assert.deepStrictEqual(JSON.parse(rd(ROOT, 'tools/voices/lines.json')), []);
  for (const s of [ga, rts]) assert.strictEqual(block(s), '\nconst VOT={};\n' + PL, 'run tools/voices/make.py --tables');
  for (const s of [ga, rd(ROOT, 'src/ui/menus.js')]) assert.ok(!/tVox|t_vox|>Voices</.test(s));
  for (const f of ['tools/voices/make.py', 'tools/voices/check.py']) assert.ok(fs.existsSync(path.join(ROOT, f)), f);
  assert.deepStrictEqual(player(0).A.removed, ['extinctionEvent.voices'], 'a phone that had it switched off hears the radio');
  for (const f of ['src/ui/mission2.js', `ground-assault/campaign/${M1}/mission.js`, `ground-assault/campaign/${M2}/convoy.js`, 'ground-assault/CAMPAIGN.md']) assert.ok(!/Petrova/.test(rd(ROOT, f)), f);
});

test('a line over a radio makes the sound, never longer than its subtitle stands; face to face none', () => {
  const src = rd(GA, 'campaign', M1, 'mission.js'), calls = [...src.matchAll(/\bsay\(('[^']+'),('(?:[^'\\]|\\.)*')(?:,([\d.]+))?/g)]; assert.strictEqual(calls.length, src.match(/\bsay\('/g).length);
  const L = calls.map(m => { const w = vm.runInNewContext(m[2]); return [vm.runInNewContext(m[1]) + '|' + w, +m[3] || 1.2 + w.length * 0.055]; }); for (const [, S] of SC) for (const s of S) for (const l of s.lines || []) L.push([key2(l), l[1] - l[0]]);
  const P = player(0); let radio = 0;
  for (const [k, s] of L) { const n = P.A.on.length, d = P.V.play(k); if (/^[^|]*\(radio\)\|/.test(k)) { radio++; assert.ok(d > 0.3 && d < s - 0.05, `${k}: ${d.toFixed(2)} of ${s.toFixed(2)} s`); assert.strictEqual(P.A.on.length, n + 1); } else { assert.strictEqual(d, 0, k); assert.strictEqual(P.A.on.length, n, k); assert.strictEqual(P.V.cur(), null); } }
  assert.strictEqual(radio, 3); assert.ok(L.length > 30);
  const R = player(1); for (const [w, t, s] of LINES2) { const d = R.V.play(w + '|' + t); assert.ok(d > 0.25 && d + 0.05 <= s, `${t}: ${d.toFixed(2)} of ${s} s`); } assert.strictEqual(R.A.on.length, 10);
  assert.ok(![...P.duck.gain.set, ...R.duck.gain.set].some(v => v < 1), 'nothing else is lowered'); assert.deepStrictEqual([...P.A.fetched, ...R.A.fetched], []); assert.strictEqual(R.V.load(['Dunn|Any good?']).n, 0, 'nothing to wait for');
});

test('every subtitle stands as long as in v3.41', () => {
  const T = SC.find(s => s[0] === 'convoy')[1].flatMap(s => s.lines || []).filter(l => l[2] !== 'Loudspeaker').map(l => [l[0], l[1]]);
  assert.deepStrictEqual(JSON.parse(JSON.stringify(T)), [[1.1, 4.9], [5.5, 6.7], [7.1, 9.7], [10.2, 11.2], [11.6, 13.6], [17, 18.8], [5.6, 6.9], [14, 15.5], [15.8, 17.3]]);
  assert.deepStrictEqual(LINES2.map(l => l[2]), [3, 3.2, 2, 2.4, 2.6, 2.8, 3, 2.2, 2, 3]);
});

test('the sound: syllables, pitch and pace of each man, a narrow band, the same in both pages', () => {
  const P = player(0), n = w => w.split(' ').reduce((a, x) => a + P.syllables(x), 0), sr = 24000;
  for (const [w, k] of [['Front doors', 2], ['Thirty of them, maybe more.', 7], ['They\'re growing tomatoes up here.', 8], ['That\'s a tractor.', 4], ['There\'s a road, too.', 4], ['They found ice.', 3], ['Any good?', 3]]) assert.strictEqual(n(w), k, w);
  const M = P.RMEN; assert.ok(M.Dravec[0] < M.Petrov[0] && M.Petrov[0] < M.Dunn[0] && M.Dunn[0] < M.Soldier[0]); assert.ok(M.Dravec[1] > M.Dunn[1] && M.Dunn[1] > M.Soldier[1]); assert.ok(M.Petrov[2] < M.Dunn[2]);
  // Goertzel: the strength of one frequency in a stretch of it
  const at = (x, f, a = 0, b = x.length) => { const c = 2 * Math.cos(2 * Math.PI * f / sr); let p = 0, q = 0; for (let i = a; i < b; i++) { const s = x[i] + c * p - q; q = p; p = s; } return (p * p + q * q - c * p * q) / (b - a); };
  const x = P.radioPcm('Dunn', 'Front doors. Two trucks. Thirty of them, maybe more.', sr); let inn = 0, out = 0; for (let f = 50; f < 11000; f += 7) { const e = at(x, f); if (f >= 400 && f <= 2900) inn += e; else out += e; } assert.ok(inn > 12 * out, `in the band ${(inn / out).toFixed(1)}`);
  assert.ok(x.every(v => Math.abs(v) < 0.5)); assert.deepStrictEqual(Array.from(x.slice(3000, 3050)), Array.from(player(1).radioPcm('Dunn', 'Front doors. Two trucks. Thirty of them, maybe more.', sr).slice(3000, 3050)));
  // the last syllable: its buzz repeats faster at the end of a question, slower at the end of a sentence
  const pitch = (x, t) => { const a = t * sr | 0, N = sr * 0.035 | 0; let best = 0, L = 0; for (let l = sr / 260 | 0; l < sr / 70; l++) { let s = 0, e = 0; for (let i = a; i < a + N; i++) { s += x[i] * x[i - l]; e += x[i - l] ** 2; } s /= Math.sqrt(e) + 1e-9; if (s > best) { best = s; L = l; } } return sr / L; };
  const end = q => { const x = P.radioPcm('Dunn', q, sr), e = x.length / sr - 0.14 - 0.05; return pitch(x, e - 0.045); }; assert.ok(end('Any good?') > 118 * 1.15, 'rises ' + end('Any good?')); assert.ok(end('Any good.') < 118 * 0.92, 'falls ' + end('Any good.'));
});

test('pause, resume, stop; and a recorded clip, should there be one, still plays', async () => {
  const P = player(1), { V, A, ctx } = P, k = 'Soldier|They\'re growing tomatoes up here.'; V.play(k); ctx.currentTime = 0.5; V.hold(true); assert.strictEqual(A.off, 1); assert.strictEqual(V.cur(), k); ctx.currentTime = 9; V.hold(false); assert.strictEqual(A.on[1].off, 0.5, 'goes on where it was'); V.stop(); assert.strictEqual(A.off, 2); assert.strictEqual(V.cur(), null);
  const C = player(0, '{"Crowe|Hands.":["m2-x.1",1]}'); assert.strictEqual(C.V.load(['Crowe|Hands.']).n, 1); for (let i = 0; i < 9; i++) await 0; await new Promise(r => setTimeout(r, 5)); assert.strictEqual(C.V.play('Crowe|Hands.'), 1); assert.ok(C.A.on[0].b.clip && C.duck.gain.set.includes(0.64)); assert.deepStrictEqual(C.A.fetched, ['v/m2-x.1.mp3']);
});

test('mission 2 on the RTS page: the radio with its line, pause, leaving, mute, Settings', { skip }, async () => {
  const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.mp3': 'audio/mpeg' };
  const server = http.createServer((q, r) => { let f = path.join(ROOT, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (f.endsWith('/')) f += 'index.html'; if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
  await new Promise(r => server.listen(0, '127.0.0.1', r)); const browser = await pw.chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  try {
    const ctx = await browser.newContext({ viewport: { width: 667, height: 375 } }); await ctx.addInitScript(() => { try { localStorage.setItem('extinctionEvent.tutorial', '{"seen":1}'); localStorage.setItem('extinctionEvent.voices', '0'); } catch (e) {} });
    const page = await ctx.newPage(), errors = [], mp3 = []; page.on('pageerror', e => errors.push(e.message)); page.on('request', r => { if (r.url().includes('/voice/')) mp3.push(r.url()); });
    await page.goto(`http://127.0.0.1:${server.address().port}/`); await page.click('#title'); await page.waitForTimeout(400);
    assert.strictEqual(await page.evaluate(() => localStorage.getItem('extinctionEvent.voices')), null);
    const start = () => page.evaluate(() => { sndWake(); m2Start('again'); }), cur = () => page.evaluate(() => VOX.cur()), line = 'Soldier|They\'re growing tomatoes up here.', said = () => page.waitForFunction(k => VOX.cur() === k, line, { timeout: 15000 });
    await start(); await page.evaluate(() => { window.AN = SND.ctx.createAnalyser(); AN.fftSize = 2048; SND.voxBus.connect(AN); window.LOUD = () => { const f = new Float32Array(2048); AN.getFloatTimeDomainData(f); return Math.max(...f.map(Math.abs)); }; m2Say('field'); });
    await said(); assert.match(await page.textContent('#m2r'), /^Soldier: They're growing tomatoes/); await page.waitForFunction(() => LOUD() > 0.01, null, { timeout: 3000 }); assert.ok(await page.evaluate(() => SND.duck.gain.value) > 0.99, 'nothing else is lowered');
    await page.evaluate(() => pauseGame()); await page.waitForTimeout(2000); assert.strictEqual(await cur(), line, 'held by the pause'); assert.ok(await page.evaluate(() => LOUD()) < 1e-4, 'silent in the pause');
    await page.click('#bRes'); await page.waitForFunction(() => /^Dunn/.test(VOX.cur() || ''), null, { timeout: 15000 }); // and then the answer
    await page.evaluate(() => showStart()); assert.strictEqual(await cur(), null, 'leaving stops it');
    await start(); await page.evaluate(() => m2Say('field')); await said(); await page.evaluate(() => m2Lost()); assert.strictEqual(await cur(), null, 'losing stops it');
    // the volume of Sound Effects, and its switch
    assert.deepStrictEqual(await page.evaluate(() => { const o = []; audSet({ sfx: 0.4 }); o.push(SND.voxBus.gain.value.toFixed(2)); audSet({ sfxOn: false }); o.push(SND.voxBus.gain.value); audReset(); return o; }), ['0.50', 0]);
    await start(); await page.evaluate(() => pauseGame()); await page.click('#bSettings'); assert.ok(!/Voices/.test(await page.textContent('#box'))); fs.mkdirSync(OUT, { recursive: true }); await page.screenshot({ path: path.join(OUT, 'radio43-settings.png') });
    const fits = await page.evaluate(() => { const b = $('box').getBoundingClientRect(), q = $('t_sharp').getBoundingClientRect(); return b.bottom <= innerHeight && q.bottom <= b.bottom && $('box').scrollHeight <= $('box').clientHeight + 1; }); assert.ok(fits, 'Settings fits on a small phone');
    assert.deepStrictEqual(mp3, []); assert.deepStrictEqual(errors, []);
  } finally { await browser.close(); server.close(); }
});
