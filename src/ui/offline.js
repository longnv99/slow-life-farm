/* global URL, Request, manifest, version, self, caches, fetch */
// The build supplies a fixed list of game assets and the app entry point.
// Never intercept save exports, external weather requests or arbitrary URLs.
const prefix = 'slow-life-static-'
const current = prefix + version
const shell = new URL('index.html', self.registration.scope).href
const assets = new Set(manifest.map(path=>new URL(path,self.registration.scope).href))
self.addEventListener('install', event=>{
  // Reusing HTTP-cached index.html across releases can point the new
  // offline shell at chunks that only exist in the previous cache.
  const hashed = new URL('assets/', self.registration.scope).href
  const files = [shell,...assets].map(url=>url.startsWith(hashed) ? url : new Request(url,{cache:'reload'}))
  event.waitUntil(caches.open(current).then(cache=>cache.addAll(files)))
})
self.addEventListener('activate', event=>{
  event.waitUntil((async()=>{
    for (const name of await caches.keys()) {
      if (name.startsWith(prefix) && name!==current) await caches.delete(name)
    }
    await self.clients.claim()
  })())
})
self.addEventListener('fetch',event=>{
  const request = event.request
  if (request.method!=='GET') return
  const url = new URL(request.url)
  const page = request.mode==='navigate' && [self.registration.scope,shell].includes(url.origin+url.pathname)
  if (!page && !assets.has(request.url)) return
  event.respondWith((async()=>{
    const cache=await caches.open(current)
    // Same-origin game assets only. Module requests may send Origin
    // even though install-time cache.addAll did not (Vary: Origin).
    if (!page) return await cache.match(request,{ignoreVary:true}) ?? fetch(request)
    try {
      return await fetch(request,{cache:'no-cache'})
    } catch (error) {
      const saved=await cache.match(shell)
      if (saved) return saved
      throw error
    }
  })())
})
