/* 운동일지 offline cache. Scope is limited to ./workout* so the other apps on this site are never touched. */
const CACHE = "workout-v6";
const CORE = ["./workout.html", "./workout.webmanifest?v=5", "./workout-192.png?v=5", "./workout-512.png?v=5", "./workout-180.png?v=5", "./workout-pressstart.woff2", "./workout-galmuri11.woff2", "./workout-galmuri11-bold.woff2"];

self.addEventListener("install", ev => {
  ev.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE.map(u => new Request(u, {cache: "reload"})))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", ev => {
  ev.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith("workout-") && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", ev => {
  const req = ev.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;   /* friends data must always be fresh */
  if (req.mode === "navigate") {
    /* page: network first so updates show up, cached copy when offline */
    ev.respondWith(fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put("./workout.html", copy)); }
      return res;
    }).catch(() => caches.match("./workout.html")));
    return;
  }
  /* icons, manifest, fonts: cache first, fill the cache on the way */
  ev.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => {
    if (res.ok || res.type === "opaque") { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return res;
  })));
});
