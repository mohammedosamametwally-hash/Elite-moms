/* Elite Moms — أنا وطفلي service worker (generated at build time). */
const VERSION = '__VERSION__';
const SHELL = `shell-${VERSION}`;
const MEDIA = 'media-v1';
const PRECACHE = __PRECACHE__;
self.addEventListener('install', (e) => e.waitUntil(caches.open(SHELL).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('shell-') && k !== SHELL).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
async function trim(name, max) { const c = await caches.open(name); const ks = await c.keys(); for (let i = 0; i < ks.length - max; i++) await c.delete(ks[i]); }
self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.pathname.startsWith('/rest/') || u.pathname.startsWith('/auth/') || /youtube|ytimg|googlevideo/.test(u.host)) return;
  if (r.mode === 'navigate') { e.respondWith(fetch(r).catch(async () => (await caches.match('./')) || Response.error())); return; }
  const media = r.destination === 'image';
  e.respondWith(caches.match(r).then((hit) => {
    const net = fetch(r).then((res) => { if (res && (res.ok || res.type === 'opaque')) { const cp = res.clone(); caches.open(media ? MEDIA : SHELL).then((c) => c.put(r, cp)).then(() => media && trim(MEDIA, 500)); } return res; }).catch(() => hit);
    return hit || net;
  }));
});
