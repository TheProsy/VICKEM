const CACHE_NAME = "vicfarm-shell-v5"
const PRECACHE_ASSETS = ["/icons/icon-192.png", "/icons/icon-512.png"]
const NAVIGATION_TIMEOUT_MS = 4000
const NETWORK_ONLY_PATHS = new Set([
  "/",
  "/about",
  "/products",
  "/our-farm",
  "/contact",
  "/faq",
  "/gallery",
  "/privacy",
  "/terms",
])

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_ASSETS).catch(() => undefined))
      .then(() => self.skipWaiting())
  )
})

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  )
})

function cacheNavigation(request, response) {
  if (!response || !response.ok) return
  const copy = response.clone()
  caches.open(CACHE_NAME).then((cache) => cache.put(request, copy)).catch(() => undefined)
}

self.addEventListener("fetch", (event) => {
  const { request } = event
  if (request.method !== "GET") return

  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return
  if (url.hostname === "localhost" || url.hostname === "127.0.0.1") return
  if (url.pathname.startsWith("/api/")) return
  // Photo URLs are plain <img> requests now; the CDN caches them and the
  // browser retries cleanly on flaky networks without the worker in the way.
  if (url.pathname.startsWith("/_next/image")) return

  if (request.mode === "navigate") {
    const path = url.pathname.replace(/\/+$/, "") || "/"
    if (NETWORK_ONLY_PATHS.has(path)) return
    // Network-first with a short timeout so flaky connections never hang the
    // app: fall back to the cached copy of the page, then the home page.
    const network = fetch(request).then((response) => {
      cacheNavigation(request, response)
      return response
    })
    const timeout = new Promise((resolve) =>
      setTimeout(() => resolve(null), NAVIGATION_TIMEOUT_MS)
    )
    event.respondWith(
      Promise.race([network, timeout]).then(
        (response) =>
          response ||
          caches
            .match(request)
            .then(
              (cached) =>
                cached || caches.match("/today") || caches.match("/") || network
            )
      )
    )
    return
  }

  event.respondWith(
    caches.match(request).then(
      (cached) =>
        cached ||
        fetch(request)
          .then((response) => {
            if (
              response.ok &&
              (url.pathname.startsWith("/_next/static/") ||
                url.pathname.startsWith("/icons/") ||
                url.pathname.startsWith("/images/") ||
                url.pathname.startsWith("/brand/"))
            ) {
              const copy = response.clone()
              caches
                .open(CACHE_NAME)
                .then((cache) => cache.put(request, copy))
                .catch(() => undefined)
            }
            return response
          })
          .catch(() => cached ?? Response.error())
    )
  )
})
