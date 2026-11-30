/* Caribbean Sports Quest app demo: service worker.
   - Shows notifications (local reminders from the app now; Web Push payloads when a push server is connected)
   - Opens the right screen when a notification is tapped
   - Caches the app shell so the installed app opens quickly and works offline */
const CACHE = "csq-app-v4";
const SHELL = ["./", "index.html", "app.css", "app.js", "data.js", "live-data.js", "manifest.webmanifest", "icon-192.png", "img/logo.png", "icons/glowing-star.svg"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).catch(() => {}));
  self.skipWaiting();
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

// Network first for the app's own files (so updates show up), cache as fallback; images cache first.
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  const sameOrigin = url.origin === location.origin;
  const isImg = req.destination === "image";
  if (!sameOrigin && !isImg) return;
  if (isImg) {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => {
      if (res.ok || res.type === "opaque") { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => hit)));
    return;
  }
  e.respondWith(fetch(req).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return res;
  }).catch(() => caches.match(req).then(hit => hit || caches.match("index.html"))));
});

const ICON = "icon-192.png";
const BADGE = "icons/badge-72.png";
const show = (title, opts = {}) => self.registration.showNotification(title, {
  icon: ICON, badge: BADGE, vibrate: [80, 40, 80], ...opts,
  data: { url: "./#home", ...(opts.data || {}) }
});

// Web Push (used when a push server sends to this device's subscription)
self.addEventListener("push", e => {
  let p = {};
  try { p = e.data ? e.data.json() : {}; } catch { p = { title: "Caribbean Sports Quest", body: e.data && e.data.text() }; }
  e.waitUntil(Promise.all([
    show(p.title || "Caribbean Sports Quest", { body: p.body || "", tag: p.tag, image: p.image, actions: p.actions, data: { url: p.url || "./#home" } }),
    self.navigator && self.navigator.setAppBadge ? self.navigator.setAppBadge(p.badge || 1).catch(() => {}) : null
  ]));
});

// Messages from the app page (local notifications while the app is open or in the background)
self.addEventListener("message", e => {
  const m = e.data || {};
  if (m.type === "notify") e.waitUntil(show(m.title, m.options || {}));
});

self.addEventListener("notificationclick", e => {
  e.notification.close();
  const d = e.notification.data || {};
  let url = d.url || "./#home";
  if (e.action === "checkin" && d.eventId) url = "./#event/" + d.eventId + "?checkin=1";
  else if (e.action === "tickets" && d.eventId) url = "./#event/" + d.eventId;
  else if (e.action === "dismiss") return;
  const target = new URL(url, self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(list => {
    for (const c of list) {
      if (c.url.startsWith(self.registration.scope)) { c.postMessage({ type: "open", url: target }); return c.focus(); }
    }
    return self.clients.openWindow(target);
  }));
});
