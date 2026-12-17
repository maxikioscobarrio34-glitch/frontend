/* eslint-disable no-restricted-globals */
/**
 * Service Worker — Colector Maxikiosco Barrio
 * injectManifest (sin workbox-build generateSW → evita bug Node 24 / Rollup source-phase)
 */

const SHELL = "colector-shell-v2"
const RUNTIME = "colector-runtime-v2"
const FONTS = "colector-fonts-v2"
const OFFLINE_URL = "/offline.html"

/** @type {Array<{url:string, revision:string|null}|string>} */
const MANIFEST = self.__WB_MANIFEST || []

const manifestUrls = () =>
  MANIFEST.map((e) => (typeof e === "string" ? e : e.url)).filter(Boolean)

self.addEventListener("message", (event) => {
  if (event.data?.type === "SKIP_WAITING") {
    self.skipWaiting()
  }
})

self.addEventListener("install", (event) => {
  // No skipWaiting aquí: el cliente decide (prompt de actualización / 1ª instalación).
  event.waitUntil(
    (async () => {
      const cache = await caches.open(SHELL)
      const urls = [...new Set([...manifestUrls(), OFFLINE_URL, "/icon.svg"])]
      await Promise.all(
        urls.map(async (url) => {
          try {
            await cache.add(url)
          } catch {
            /* asset opcional / 404 en preview */
          }
        }),
      )
    })(),
  )
})

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keep = new Set([SHELL, RUNTIME, FONTS])
      const keys = await caches.keys()
      await Promise.all(keys.filter((k) => !keep.has(k)).map((k) => caches.delete(k)))
      await self.clients.claim()
    })(),
  )
})

const isFontRequest = (url) =>
  url.origin === "https://fonts.googleapis.com" ||
  url.origin === "https://fonts.gstatic.com" ||
  url.pathname.endsWith(".woff2")

const isApiRequest = (url) => url.pathname.includes("/api/") || /\/api(\/|$)/.test(url.pathname)

async function cacheFirst(request, cacheName) {
  const cache = await caches.open(cacheName)
  const cached = await cache.match(request)
  if (cached) return cached
  const response = await fetch(request)
  if (response.ok) cache.put(request, response.clone())
  return response
}

async function staleWhileRevalidate(request, cacheName) {
  const cache = await caches.open(cacheName)
  const cached = await cache.match(request)
  const networkPromise = fetch(request)
    .then((response) => {
      if (response && response.ok) cache.put(request, response.clone())
      return response
    })
    .catch(() => null)

  if (cached) {
    networkPromise.catch(() => {})
    return cached
  }

  const network = await networkPromise
  if (network) return network
  return (await caches.open(SHELL)).match(OFFLINE_URL) || Response.error()
}

async function networkFirstNavigation(request) {
  try {
    const response = await fetch(request)
    if (response && response.ok) {
      const cache = await caches.open(SHELL)
      cache.put(request, response.clone())
      return response
    }
  } catch {
    /* offline */
  }

  const cache = await caches.open(SHELL)
  return (
    (await cache.match(request)) ||
    (await cache.match("/index.html")) ||
    (await cache.match(OFFLINE_URL)) ||
    new Response("Sin conexión", { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } })
  )
}

self.addEventListener("fetch", (event) => {
  const { request } = event
  if (request.method !== "GET") return

  const url = new URL(request.url)

  // Solo mismo origen + fuentes Google Fonts
  const sameOrigin = url.origin === self.location.origin
  if (!sameOrigin && !isFontRequest(url)) return

  if (isApiRequest(url)) {
    // Inventario siempre fresco; sin cachear API
    event.respondWith(fetch(request))
    return
  }

  if (isFontRequest(url)) {
    event.respondWith(cacheFirst(request, FONTS))
    return
  }

  if (request.mode === "navigate") {
    event.respondWith(networkFirstNavigation(request))
    return
  }

  if (sameOrigin) {
    event.respondWith(staleWhileRevalidate(request, RUNTIME))
  }
})
