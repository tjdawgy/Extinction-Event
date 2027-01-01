// Extinction Event service worker (v2.54, Phase 0 item 7): offline play for the home-screen app.
// The page (index.html) is network-first: online, every launch gets the newest version and refreshes the cached copy;
// offline, the cached copy plays. Icons, the manifest and the title art are served from the cache and refreshed in the
// background. Only same-origin GET requests are touched. Paths are relative, so it works under a GitHub Pages project
// path (https://<user>.github.io/<repo>/) as well as at a site root.
const CACHE = 'extinction-event-v3'; // renamed (v2.97, v3.31: the new title pictures and icons) so every installed copy drops the old cache once
const CORE = ['./', './index.html', './manifest.json', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png', './icons/apple-touch-icon.png', './assets/title-wide-clean.jpg', './assets/title-tall-clean.jpg'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE.map(u => new Request(u, { cache: 'reload' })))) /* v3.31: past the phone's own HTTP cache: the icons kept their names */.then(() => self.skipWaiting()));
});
// v3.31: Solo Op's saved files move to the new cache, so it still opens offline after an update
async function keepGa(k) {
  const a = await caches.open(k), b = await caches.open(CACHE);
  for (const q of await a.keys()) if (new URL(q.url).pathname.includes('/ground-assault/') && !await b.match(q)) await b.put(q, await a.match(q));
}
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => keepGa(k).catch(() => {}).then(() => caches.delete(k))))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;
  const voice = url.pathname.includes('/ground-assault/campaign/voice/'); // v3.42: the campaign's voices, fetched whole: saved like the scenes' files, so they speak offline too
  if (/\.mp3$/i.test(url.pathname) && !voice) return; // v3.01: the title music streams from the network (media range requests); offline it is simply silent
  const page = req.mode === 'navigate' || url.pathname.endsWith('/') || url.pathname.endsWith('.html');
  if (page) { // network first, cached copy offline. v2.97: 'no-cache' revalidates with the server every time, so the phone's HTTP
    // cache (GitHub Pages sends max-age=600) can't hand back an older index.html while online. A navigate request can't be
    // copied with options, so the page is fetched by its URL.
    // Ground Assault (the first-person mode in ground-assault/) keeps its own cached page, so it never replaces the RTS's index.html.
    const ga = url.pathname.includes('/ground-assault/'), key = ga ? url.pathname.replace(/\/$/, '/index.html') : './index.html';
    e.respondWith(fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' }).then(r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(key, copy)); } return r; })
      .catch(() => caches.match(key, { ignoreSearch: true }).then(r => r || (ga ? Response.error() : caches.match('./')))));
    return;
  }
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(hit => { // cache first, refreshed in the background
    if (hit && voice) return hit; // a changed clip has a new name: never an old one to refresh
    const net = fetch(req).then(r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)); } return r; }).catch(() => hit);
    return hit || net;
  }));
});
