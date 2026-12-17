/*
 * Paired's service worker. It keeps what's slow to fetch and never changes, so
 * decks deal instantly on later visits:
 *  - Next.js build files under /_next/static (fingerprinted, so never stale)
 *  - card art from GIPHY (each URL is one fixed rendition of one GIF)
 *  - the sounds (rarely change; refreshed in the background)
 * Pages themselves always come from the network.
 *
 * It replaces the old Create React App worker at the same URL, and clears that
 * worker's caches.
 */

const STATIC_CACHE = "paired-static-v1";
const GIPHY_CACHE = "paired-giphy-v1";
const SOUND_CACHE = "paired-sounds-v1";
const KEEP = new Set([STATIC_CACHE, GIPHY_CACHE, SOUND_CACHE]);
// Opaque cross-origin responses count heavily against storage quota, so keep this modest.
const MAX_GIPHY_ENTRIES = 150;

self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(names.filter((name) => !KEEP.has(name)).map((name) => caches.delete(name)));
      await self.clients.claim();
    })(),
  );
});

async function trim(cacheName, max) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  await Promise.all(keys.slice(0, Math.max(0, keys.length - max)).map((key) => cache.delete(key)));
}

async function cacheFirst(request, cacheName, maxEntries) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  // <img> loads GIPHY art without CORS, so those responses are opaque (status 0).
  if (response.ok || response.type === "opaque") {
    await cache.put(request, response.clone());
    if (maxEntries) void trim(cacheName, maxEntries);
  }
  return response;
}

async function staleWhileRevalidate(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  const network = fetch(request)
    .then((response) => {
      if (response.ok) void cache.put(request, response.clone());
      return response;
    })
    .catch(() => cached);
  return cached ?? network;
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET" || request.headers.has("range")) return;
  const url = new URL(request.url);

  if (url.origin === self.location.origin && url.pathname.startsWith("/_next/static/")) {
    event.respondWith(cacheFirst(request, STATIC_CACHE));
  } else if (/^(media\d?|i)\.giphy\.com$/.test(url.hostname)) {
    event.respondWith(cacheFirst(request, GIPHY_CACHE, MAX_GIPHY_ENTRIES));
  } else if (url.origin === self.location.origin && url.pathname.startsWith("/sounds/")) {
    event.respondWith(staleWhileRevalidate(request, SOUND_CACHE));
  }
});
