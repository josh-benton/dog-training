/* Uses the newest version when online and the saved copy when offline.
   Only touches its own cache, because other apps share this web address. */
const CACHE = "dog-training-v1", FILES = ["./", "index.html", "app.js", "config.js", "manifest.webmanifest", "icon-180.png", "icon-512.png"];
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); });
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith("dog-training-") && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    try { const r = await fetch(e.request, { cache: "no-cache", signal: AbortSignal.timeout(4000) }); if (r.ok) c.put(e.request, r.clone()); return r; }
    catch (_) { return (await c.match(e.request, { ignoreSearch: true })) || (e.request.mode === "navigate" && await c.match("index.html")) || Response.error(); }
  })());
});
