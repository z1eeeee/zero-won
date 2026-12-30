/* 가계부 offline cache. Scope is limited to ./gagyebu* so the 0원 챌린지 page is never touched. */
const CACHE = "gagyebu-v2";
const CORE = ["./gagyebu.html", "./gagyebu.webmanifest?v=2", "./gagyebu-192.png?v=2", "./gagyebu-512.png?v=2", "./gagyebu-180.png?v=2"];

self.addEventListener("install", ev => {
  ev.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE.map(u => new Request(u, {cache: "reload"})))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", ev => {
  ev.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith("gagyebu-") && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", ev => {
  const req = ev.request;
  if (req.method !== "GET") return;
  if (req.mode === "navigate") {
    /* page: network first so updates show up, cached copy when offline */
    ev.respondWith(fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put("./gagyebu.html", copy)); }
      return res;
    }).catch(() => caches.match("./gagyebu.html")));
    return;
  }
  /* icons, manifest, web fonts: cache first, fill the cache on the way */
  ev.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => {
    if (res.ok || res.type === "opaque") { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return res;
  })));
});
