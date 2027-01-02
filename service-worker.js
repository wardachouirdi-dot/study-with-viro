/* Offline app shell. Never cache Supabase requests or user data. */
const CACHE_NAME = "study-with-viro-v20-native-install-routing";
const MODULE_CACHE = CACHE_NAME + "-modules";
const SCOPE = new URL(self.registration.scope);
const resolve = path => new URL(path, SCOPE).href;
const SHELL = ["./index.html", "./manifest.json", "./manifest-foxus-pilot.json", "./icon.svg", "./icon-192.png", "./icon-512.png", "./icon-maskable-512.png", "./apple-touch-icon.png", "./foxus-app-icon-192-v1.png", "./foxus-app-icon-512-v1.png", "./foxus-maskable-512-v1.png", "./foxus-apple-touch-v1.png", "./foxus-pods-shared-v2.css", "./foxus-pods-shared-v3.js", "./foxus-release-pilot-v5.js", "./foxus-guide-v1.js", "./foxus-palette-refinement-v2.css"];
const STATIC_URLS = new Set(SHELL.slice(1).map(resolve));
const INDEX = resolve("./index.html");
const ROOT = resolve("./");

self.addEventListener("install", event => {
  // Wait for a safe page transition; explicit updates can activate this worker.
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(SHELL.map(path => new Request(resolve(path), {cache:"reload"})))));
});
self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith("study-with-viro-") && key !== CACHE_NAME && key !== MODULE_CACHE).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener("message", event => {
  if (event.data && event.data.type === "VIRO_ACTIVATE_UPDATE") event.waitUntil(self.skipWaiting());
});
async function cachedNetwork(request, key, name, limit=0) {
  const cache = await caches.open(name);
  try {
    const response = await fetch(request);
    if (response.ok && response.type !== "opaque" && !response.redirected) {
      try {
        await cache.put(key, response.clone());
        if (limit) {
          const keys = await cache.keys();
          await Promise.all(keys.slice(0, Math.max(0, keys.length - limit)).map(item => cache.delete(item)));
        }
      } catch (_) { /* Storage quota must not break an online request. */ }
    }
    if (response.status >= 500) return (await cache.match(key)) || response;
    return response;
  } catch (error) {
    const cached = await cache.match(key);
    if (cached) return cached;
    throw error;
  }
}
self.addEventListener("fetch", event => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin === SCOPE.origin) {
    const isAppPage = url.pathname === SCOPE.pathname || url.pathname === new URL(INDEX).pathname;
    if (req.mode === "navigate" && isAppPage) {
      // OAuth/query navigations must not be stored or served from an offline copy.
      if (url.search) return;
      event.respondWith(cachedNetwork(req, INDEX, CACHE_NAME).catch(() => new Response("Study with Viro is offline. Reconnect and try again.", {status:503, headers:{"Content-Type":"text/plain; charset=utf-8"}})));
      return;
    }
    if (STATIC_URLS.has(url.href)) {
      event.respondWith((async () => {
        const cache = await caches.open(CACHE_NAME);
        return (await cache.match(req)) || cachedNetwork(req, req, CACHE_NAME);
      })());
      return;
    }
  }
  // Offline startup can reuse previously loaded public JS modules.
  // No API, avatar, auth, Google or Supabase requests are intercepted.
  if (url.origin === "https://cdn.jsdelivr.net" && req.destination === "script" && req.mode === "cors" &&
      /^\/npm\/(?:@supabase\/|tslib@|iceberg-js@|@supabase\/phoenix@)/.test(url.pathname) && !url.search) {
    event.respondWith(cachedNetwork(req, req, MODULE_CACHE, 40));
  }
});
