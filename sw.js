// Obsługa starszych instalacji 4Climat. Pamięć offline obejmuje wyłącznie statyczne pliki aplikacji.
const CACHE_NAME = '4climat-v6'
const PRECACHE = ['/4Climat/', '/4Climat/index.html', '/4Climat/manifest.json',
 '/4Climat/icon-192.png', '/4Climat/icon-512.png',
 '/4Climat/crm-collaboration-v1.js', '/4Climat/crm-collaboration-v1.css']

self.addEventListener('install', event => {
 event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(PRECACHE)).then(() => self.skipWaiting()))
})
self.addEventListener('activate', event => {
 event.waitUntil(caches.keys()
  .then(keys => Promise.all(keys.filter(k => /^4climat-(?:cdn-)?v[1-5]$/.test(k)).map(k => caches.delete(k))))
  .then(() => self.clients.claim()))
})
self.addEventListener('fetch', event => {
 const req = event.request
 if (req.method !== 'GET' || req.headers.has('authorization') || req.headers.has('apikey')) return
 const url = new URL(req.url)
 if (url.origin !== self.location.origin || !url.pathname.startsWith('/4Climat/')) return
 if (!PRECACHE.includes(url.pathname) && !/^\/4Climat\/[a-z0-9-]+\.(?:css|js)$/.test(url.pathname)) return
 event.respondWith((async () => {
  let res
  try { res = await fetch(req) }
  catch (err) {
   const saved = await (await caches.open(CACHE_NAME)).match(req)
   if (saved) return saved
   throw err
  }
  if (res.status === 200 && !res.redirected && !/private|no-store/i.test(res.headers.get('cache-control') || '')) {
   const copy = res.clone()
   try { await (await caches.open(CACHE_NAME)).put(req, copy) } catch {}
  }
  return res
 })())
})
self.addEventListener('message', event => {
 if (event.data === 'skipWaiting') self.skipWaiting()
})
