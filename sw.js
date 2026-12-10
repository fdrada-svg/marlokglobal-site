// Marlok portal service worker — caches ONLY the portal shell.
// Documents and data are never cached: every document view goes to the
// network and is served through the audited view-doc function.
const CACHE = "marlok-portal-v7";
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(["/portal.html"])).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;           // Supabase etc.: network only
  if (url.pathname === "/portal.html") {
    e.respondWith(fetch(e.request).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put("/portal.html", copy)); return r; }).catch(() => caches.match("/portal.html")));
  }
});
