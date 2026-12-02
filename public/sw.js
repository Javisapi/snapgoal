// SnapGoal — legacy service worker, now a self-destruct kill switch.
//
// Older builds registered this file as a caching service worker. On some
// devices that worker (or an even older cache-first version of it) can pin
// the app to a stale shell, so new deploys never appear. This version takes
// no part in caching: when a device that still has /sw.js registered makes
// its next navigation, the browser fetches this file, sees it changed,
// installs it, and on activate it wipes every cache, unregisters itself, and
// reloads open tabs — converging every stuck client onto the latest deploy.
// The separate push worker (/sw-push.js) has its own registration and is
// unaffected.

self.addEventListener('install', () => {
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    try {
      const keys = await caches.keys()
      await Promise.all(keys.map((k) => caches.delete(k)))
    } catch { /* ignore */ }
    try {
      await self.registration.unregister()
    } catch { /* ignore */ }
    try {
      const clients = await self.clients.matchAll({ type: 'window' })
      clients.forEach((c) => { try { c.navigate(c.url) } catch { /* ignore */ } })
    } catch { /* ignore */ }
  })())
})
