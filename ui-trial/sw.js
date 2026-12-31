const CACHE = "masarifi-preview-ui-trial-3.2.3-preview-3";
const SCOPE = new URL(self.registration.scope).pathname;
const ASSETS = ["./", "./index.html", "./manifest.webmanifest", "./icon.svg", "./icon-192.png", "./icon-512.png", "./icon-180.png"];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  /* بيمسح كاشات المعاينة بس (بادئة masarifi-preview-) — كاش الروت masarifi-pwa- مالوش علاقة */
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith("masarifi-preview-") && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== self.location.origin || url.pathname.includes("/api/")) return;
  if (!url.pathname.startsWith(SCOPE)) return;
  e.respondWith(
    fetch(e.request).then((r) => {
      if (r.ok) {
        const copy = r.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy));
      }
      return r;
    }).catch(() => caches.match(e.request, {ignoreSearch: true}).then((m) => m || caches.match("./index.html")))
  );
});
