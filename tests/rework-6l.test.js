// v3.06 (batch 6l): team colours without glow, in a real browser (headless Chromium). Every unit type, in all 8 team colours,
// is drawn through the match's own drawing (drawUnitArt: the sprite and aircraft pose caches, or live) onto an empty canvas,
// and its soft halo measured: semi-transparent pixels (alpha 8-150) more than 2 device pixels away from the unit's solid body
// (alpha over 200). Before batch 6l the Spitter, the Queen, the Brood Tyrant, the Gnatcloud, every Axiarch core and visor and
// every Onyx unit (its bright outline) left a ring of them; now only a few anti-aliased edges, thin light lines and the
// see-through parts some units are drawn with (wing membranes, the Gnatcloud's specks) remain. Also: no colour carries the old
// bright outline, building bodies get the same crisp outline as units, and the drawing code has no shadowBlur outside effects.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { findPlaywright, NARROW, openPage } = require('./browser-kit');

const pw = findPlaywright();
const skip = !pw && 'playwright not installed';
let browser;
test.before(async () => { if (pw) browser = await pw.chromium.launch(); });
test.after(async () => { if (browser) await browser.close(); });

test('no art file but the effects uses shadowBlur, and no colour has a bright outline', () => {
  const dir = path.join(__dirname, '..', 'src', 'render');
  for (const f of fs.readdirSync(dir)) {
    if (f === 'effects.js') continue; // weapon and ability effects keep their glows
    assert.ok(!/shadowBlur/.test(fs.readFileSync(path.join(dir, f), 'utf8')), `${f} uses shadowBlur`);
  }
  const core = fs.readFileSync(path.join(dir, 'core.js'), 'utf8');
  assert.ok(!/\bedge: '#/.test(core), 'a palette colour still has a bright outline');
});

test('every unit in every colour: no soft halo past its body', { skip }, async () => {
  const { page, errors } = await openPage(browser, NARROW);
  await page.click('#bPlay'); await page.click('#bMapGo'); await page.waitForTimeout(200);
  const out = await page.evaluate(() => {
    paused = true; game.countdown = 0; hideCountdown(); VFX.g = game; VFX.lastT = 0; V.dpr = 2; V.S = 1;
    const types = Object.keys(DRAW_U).filter(t => UDEF[t] && t !== 'bilelobber' && t !== 'riftmortar'), res = {};
    const W = 260, H = 200, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
    for (const [a, b] of [['blue', 'red'], ['green', 'gold'], ['purple', 'gold'], ['pink', 'gold'], ['pearl', 'onyx']]) {
      setTeams([a, b]);
      for (const [k, side] of [[a, 0], [b, 1]]) for (const t of types) {
        c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H); c.setTransform(2, 0, 0, 2, W / 2, H * 0.7);
        SPR.budget = 99; drawUnitArt(c, { type: t, side, id: 1, anim: 0, moving: false, recoil: 0, face: 1, hp: 1, maxHp: 1 }, TEAM[side]);
        const d = c.getImageData(0, 0, W, H).data, solid = new Uint8Array(W * H);
        for (let i = 0; i < W * H; i++) if (d[i * 4 + 3] > 200) solid[i] = 1;
        let halo = 0, body = 0;
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
          const al = d[(y * W + x) * 4 + 3]; if (solid[y * W + x]) { body++; continue; }
          if (al < 8 || al > 150) continue;
          let near = false; for (let dy = -2; dy <= 2 && !near; dy++) for (let dx = -2; dx <= 2; dx++) { const xx = x + dx, yy = y + dy; if (xx >= 0 && yy >= 0 && xx < W && yy < H && solid[yy * W + xx]) { near = true; break; } }
          if (!near) halo++;
        }
        res[t] = res[t] || {}; res[t][k] = Math.round(1000 * halo / Math.max(1, body)) / 10; // halo pixels as % of the body
      }
    }
    return res;
  });
  const worst = Object.entries(out).map(([t, r]) => [t, Math.max(...Object.values(r)), r]).sort((a, b) => b[1] - a[1]);
  console.log('halo pixels past the body (% of the body), worst colour per unit:', worst.slice(0, 12).map(([t, v]) => `${t} ${v}`).join(', '));
  // a unit drawn with see-through parts by design (wing membranes, a swarm of specks) is allowed more; a glow ring is far above
  const ALLOW = { gnatcloud: 40, needlewing: 12, cloudwing: 12, razorwing: 12, razor6: 12, blightwing: 12, skywyrm: 12, talonmaw: 12, broodtyrant: 12 };
  for (const [t, v, r] of worst) assert.ok(v <= (ALLOW[t] ?? 6), `${t}: ${v}% halo pixels past its body (${JSON.stringify(r)})`);
  // Onyx no worse than Pearl (it had a bright outline): within a point on every unit
  for (const [t, , r] of worst) assert.ok(r.onyx <= r.pearl + 1, `${t}: Onyx ${r.onyx}% vs Pearl ${r.pearl}%`);
  assert.deepStrictEqual(errors, []);
});

test('building bodies are outlined the same with the cache on and off', { skip }, async () => {
  const { page, errors } = await openPage(browser, NARROW);
  await page.click('#bPlay'); await page.click('#bMapGo'); await page.waitForTimeout(200);
  const r = await page.evaluate(() => {
    paused = true; setTeams(['onyx', 'pearl']); const out = [];
    for (const side of [0, 1]) {
      const W = 240, H = 240, mk = () => { const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d'); c.setTransform(1, 0, 0, 1, W / 2, H * 0.75); return [cv, c]; };
      const bb = { side, type: 'barracks', fac: 'lastfist', u: 0, v: 0, aim: null, queue: [], hp: 1, maxHp: 1, built: true, progress: 1 };
      BCACHE.on = true; BCACHE.budget = 9; const [ca, a] = mk(); drawArt(a, bb, TEAM[side], 1.1, 2);
      BCACHE.on = false; const [cb, b] = mk(); drawArt(b, bb, TEAM[side], 1.1, 2); BCACHE.on = true;
      const pa = a.getImageData(0, 0, W, H).data, pb = b.getImageData(0, 0, W, H).data; let bad = 0, ink = 0;
      for (let i = 0; i < pa.length; i += 4) { if (pa[i + 3] > 24) ink++; if (Math.abs(pa[i + 3] - pb[i + 3]) > 64) bad++; }
      out.push(bad / Math.max(1, ink));
    }
    return out;
  });
  for (const v of r) assert.ok(v < 0.02, `cache on and off differ on ${(100 * v).toFixed(1)}% of the body`);
  assert.deepStrictEqual(errors, []);
});
