/* iCelestial app service worker: makes icelestial.com installable and keeps the app shell available offline.
   Network first for everything (data must be fresh); the cache is only a fallback when there is no connection.
   Never touches sign-in, Supabase, WhatsApp or payment requests (they are cross-origin and pass straight through). */
const CACHE = 'icel-app-20261216f';
const SHELL = ['/', '/app.webmanifest', '/app-icon-192.png', '/app-icon-512.png', '/favicon.ico'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('icel-app-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/iris/')) return;
  const isPage = req.mode === 'navigate';
  e.respondWith(fetch(req).then(res => {
    if (res.ok && (isPage || /\.(js|css|png|ico|webmanifest|woff2?)$/.test(url.pathname))) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(isPage ? '/' : req, copy)); }
    return res;
  }).catch(async () => (await caches.match(isPage ? '/' : req)) || (isPage ? new Response('<!doctype html><meta name=viewport content="width=device-width"><title>Offline</title><body style="font-family:system-ui;padding:40px;background:#F2F1ED;color:#161616"><h1>You are offline</h1><p>Reconnect to the internet and reopen iCelestial.</p>', { headers: { 'Content-Type': 'text/html' } }) : Response.error())));
});
