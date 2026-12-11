/* Elite Moms — one service worker for the five section files (registered by shared/elite-pwa.js).
   Pages: network first, cached copy when offline. Images under media/: cache first.
   After a section opens, its images are cached in the background (media/<section>/list.json),
   so the whole section works offline after the first visit. Never touches API, auth or video traffic. */
const VERSION = 'v1';
const PAGES = 'em-pages-' + VERSION;
const MEDIA = 'em-media-' + VERSION;
const STATIC = 'em-static-' + VERSION;
const SECTIONS = ['app', 'home', 'me', 'money', 'relationship'];

self.addEventListener('install', (e) => { self.skipWaiting(); });
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  const keep = [PAGES, MEDIA, STATIC];
  // also clears the caches of the older per-section workers (shell-*, media-v1)
  for (const k of await caches.keys()) if ((k.startsWith('em-') && !keep.includes(k)) || k.startsWith('shell-') || k === 'media-v1') await caches.delete(k);
  await self.clients.claim();
})()));

function skip(url, req) {
  if (req.method !== 'GET') return true;
  if (url.origin !== location.origin) return true; // APIs, Supabase, YouTube, fonts: straight to the network
  return false;
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (skip(url, req)) return;
  if (req.mode === 'navigate') {
    e.respondWith((async () => {
      try {
        const res = await fetch(req);
        if (res.ok) (await caches.open(PAGES)).put(url.pathname, res.clone());
        return res;
      } catch (_) {
        return (await caches.match(url.pathname, { cacheName: PAGES })) || Response.error();
      }
    })());
    return;
  }
  const isMedia = url.pathname.includes('/media/');
  e.respondWith((async () => {
    const hit = await caches.match(req);
    if (hit) return hit;
    const res = await fetch(req);
    if (res.ok) (await caches.open(isMedia ? MEDIA : STATIC)).put(req, res.clone());
    return res;
  })());
});

// The page asks to warm its section's images once it has finished loading.
self.addEventListener('message', (e) => {
  const d = e.data || {};
  if (d.type !== 'em-warm' || !SECTIONS.includes(d.section)) return;
  e.waitUntil((async () => {
    const base = new URL('./media/' + d.section + '/', self.registration.scope);
    let list = [];
    try { list = await (await fetch(new URL('list.json', base), { cache: 'no-cache' })).json(); } catch (_) { return; }
    const cache = await caches.open(MEDIA);
    for (const rel of list) {
      const u = new URL(rel, self.registration.scope).href;
      if (await cache.match(u)) continue;
      try { const r = await fetch(u); if (r.ok) await cache.put(u, r); } catch (_) { return; } // offline: stop, try next visit
    }
  })());
});
