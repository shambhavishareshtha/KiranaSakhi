const scope = new URL(self.registration.scope)
const cachePrefix = `kirana-static:${scope.pathname}:`
const cacheName = `${cachePrefix}__APP_VERSION__`
const staticFiles = __STATIC_FILES__
const shell = new URL('index.html', scope).href
const allowed = new Set(staticFiles.map((file) => new URL(file, scope).href))

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName)
    await cache.addAll(Array.from(allowed, (url) => new Request(url, { cache: 'reload' })))
    await self.skipWaiting()
  })())
})

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys()
    await Promise.all(names
      .filter((name) => name.startsWith(cachePrefix) && name !== cacheName)
      .map((name) => caches.delete(name)))
    await self.clients.claim()
  })())
})

self.addEventListener('fetch', (event) => {
  const request = event.request
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  if (request.mode === 'navigate') url.hash = ''

  // Only the generated public shell and its exact media URLs are eligible.
  if (request.mode === 'navigate' && (url.href === scope.href || url.href === shell)) {
    event.respondWith(fetch(request).catch(async () => {
      const cache = await caches.open(cacheName)
      const cached = await cache.match(shell)
      if (!cached) return Response.error()
      const html = (await cached.text()).replace('<html ', '<html data-offline-shell ')
      return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8' } })
    }))
  } else if (allowed.has(url.href)) {
    event.respondWith((async () => {
      const cache = await caches.open(cacheName)
      // The build manifest identifies invariant public files. Module and font
      // requests can carry a different Origin header from the precache request.
      return (await cache.match(url.href, { ignoreVary: true })) ?? fetch(request)
    })())
  }
})

