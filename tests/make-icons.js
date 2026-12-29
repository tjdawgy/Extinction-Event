// App icons (v3.31; before, v2.54's were drawn from the game's art) from the owner's finished picture, docs/app-icon-draft.png (1024×1024).
// The 192, 512 and Apple 180 icons are that whole picture, only scaled down. The maskable one may be cut to a circle 80% as wide as the
// icon, so the picture is shrunk (MASK) until its whole helmet is inside that circle; the bands this leaves above and to the right are
// filled with the picture's own sky colours. Nothing is drawn on the picture itself.
//   node tests/make-icons.js [outDir]
const fs = require('fs');
const path = require('path');
const { findPlaywright } = require('./browser-kit');

const SRC = path.join(__dirname, '..', 'docs', 'app-icon-draft.png');
const MASK = { cx: 613, cy: 372, r: 484 }; // the circle round the whole helmet, breathing hose and ear ring included, in the picture's pixels

(async () => {
  const outDir = path.resolve(process.argv[2] || path.join(__dirname, '..', 'icons'));
  const pw = findPlaywright(); if (!pw) { console.error('Playwright is not installed'); process.exit(1); }
  fs.mkdirSync(outDir, { recursive: true });
  const browser = await pw.chromium.launch(), page = await browser.newPage();
  const out = await page.evaluate(async ({ url, MASK }) => {
    const im = new Image(); im.src = url; await im.decode();
    const cv = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; return [c, x]; };
    const fit = (src, size) => { // halved while it can be, so no detail is skipped, then the last step
      let s = src, w = src.width; while (w / 2 >= size) { w /= 2; const [c, x] = cv(w); x.drawImage(s, 0, 0, w, w); s = c; }
      const [c, x] = cv(size); x.drawImage(s, 0, 0, size, size); return c.toDataURL('image/png');
    };
    const W = Math.ceil(MASK.r / 0.395), ox = 0, oy = Math.round(W / 2 - MASK.cy); // the maskable icon at the picture's own scale
    const [m, x] = cv(W), top = oy, right = W - ox - 1024;
    // the backdrop: the picture's own sky colours along its top edge (red to purple) and down its right edge, flat and soft
    const g = x.createLinearGradient(ox, 0, W, 0); for (const [t, c] of [[0, '#db301c'], [0.3, '#d2301d'], [0.45, '#9d1815'], [0.72, '#7c1a28'], [0.9, '#6c1b3a'], [1, '#6b1c40']]) g.addColorStop(t, c);
    x.fillStyle = g; x.fillRect(0, 0, W, W);
    const v = x.createLinearGradient(0, top, 0, W); v.addColorStop(0, 'rgba(107,28,64,0)'); v.addColorStop(0.2, 'rgba(107,28,64,1)'); v.addColorStop(0.68, '#6d2659'); v.addColorStop(0.76, '#1f1e26'); v.addColorStop(1, '#1f1e26');
    x.fillStyle = v; x.fillRect(W - right - 8, top, right + 8, W - top);
    const [p, q] = cv(1024); q.drawImage(im, 0, 0); q.globalCompositeOperation = 'destination-out'; // the picture, its cut edges eased over a few pixels
    for (const [x0, y0, x1, y1, h] of [[0, 0, 0, 26, 1024], [1024, 0, 998, 0, 690]]) { const e = q.createLinearGradient(x0, y0, x1, y1); e.addColorStop(0, '#000'); e.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = e; q.fillRect(0, 0, 1024, h); }
    x.drawImage(p, ox, oy);
    return { i192: fit(im, 192), i512: fit(im, 512), apple: fit(im, 180), mask: fit(m, 512) };
  }, { url: 'data:image/png;base64,' + fs.readFileSync(SRC).toString('base64'), MASK });
  const save = (name, url) => fs.writeFileSync(path.join(outDir, name), Buffer.from(url.split(',')[1], 'base64'));
  save('icon-192.png', out.i192); save('icon-512.png', out.i512); save('icon-maskable-512.png', out.mask); save('apple-touch-icon.png', out.apple);
  console.log('icons written to', outDir);
  await browser.close();
})();
