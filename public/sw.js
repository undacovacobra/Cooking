// Always try the network first so changes show up right away. Fall back to the saved copy when offline.
const CACHE = "cookbook-v1";
self.addEventListener("install", e => e.waitUntil(
  caches.open(CACHE).then(c => c.addAll(["/", "/manifest.webmanifest"])).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  const ours = url.origin === location.origin;
  if (e.request.method !== "GET" || url.pathname === "/version.json") return;
  if (!ours && !/^fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const fresh = await fetch(e.request);
      if (fresh.ok || fresh.type === "opaque") e.waitUntil(cache.put(e.request, fresh.clone()));
      return fresh;
    } catch (err) {
      const saved = await cache.match(e.request) || (e.request.mode === "navigate" && await cache.match("/"));
      if (saved) return saved;
      throw err;
    }
  })());
});
