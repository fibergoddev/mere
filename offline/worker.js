// Replaced with the production content hash and asset paths at build time.
const CACHE = 'mere-v-__VERSION__'
const files = __PRECACHE__
const known = new Set(files)

async function install() {
  const cache = await caches.open(CACHE)
  const queue = files.slice()
  // Limit simultaneous requests while the page and its visible posters load.
  async function fetchNext() {
    while (queue.length) {
      const path = queue.shift()
      if (await cache.match(path)) continue
      if (path.startsWith('/art/') || path.startsWith('/assets/')) {
        const previous = await caches.match(path)
        if (previous) {
          await cache.put(path, previous)
          continue
        }
      }
      let error
      for (let attempt = 0; attempt < 3; attempt++) {
        try {
          const response = await fetch(path, {cache:'no-cache',priority:'low'})
          if (!response.ok || response.redirected) throw new Error(path)
          await cache.put(path, response)
          error = undefined
          break
        } catch(e) { error = e }
      }
      if (error) throw error
    }
  }
  await Promise.all(Array.from({length:6}, fetchNext))
  await self.skipWaiting()
}

self.addEventListener('install', event => event.waitUntil(install()))
self.addEventListener('activate', event => event.waitUntil((async () => {
  await self.clients.claim()
  const names = await caches.keys()
  await Promise.all(names.filter(n => n.startsWith('mere-v-') && n !== CACHE).map(n => caches.delete(n)))
})()))

self.addEventListener('fetch', event => {
  const { request } = event
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== self.location.origin) return
  const entry = request.mode === 'navigate' && ['/', '/index.html'].includes(url.pathname)
  if (!entry && !known.has(url.pathname)) return
  event.respondWith((async () => {
    const cache = await caches.open(CACHE)
    if (entry) {
      // The same shell handles saved notes, shared dates and launch shortcuts.
      const fallback = await cache.match('/')
      try {
        const timeout = new Promise(resolve => setTimeout(() => resolve(fallback), 1700))
        const online = fetch(request).then(r => r.ok ? r : fallback || r)
        return await (fallback ? Promise.race([online,timeout]) : online)
      } catch {
        return fallback || Response.error()
      }
    }
    return await cache.match(url.pathname) || fetch(request)
  })())
})
