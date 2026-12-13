// Service worker de Guardianes de la Pampa: guarda todos los recursos para jugar sin conexión.
importScripts('./precache.js'); // define self.PRECACHE (lista de archivos) y self.VERSION_CACHE

const CACHE = 'guardianes-' + self.VERSION_CACHE;

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    // Se descarga en tandas para mostrar avance y tolerar archivos faltantes
    for (let i = 0; i < self.PRECACHE.length; i += 12) {
      await Promise.all(self.PRECACHE.slice(i, i + 12).map((url) =>
        cache.add(new Request(url, { cache: 'reload' })).catch((err) => console.warn('[SW] No se pudo guardar', url, err))));
    }
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('guardianes-') && k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener('message', (e) => { if (e.data === 'activar') self.skipWaiting(); });

// Estrategia: primero caché (offline), si no existe se busca en la red y se guarda.
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(req, { ignoreSearch: true });
    if (hit) return hit;
    try {
      const res = await fetch(req);
      if (res.ok && res.type === 'basic') cache.put(req, res.clone());
      return res;
    } catch (err) {
      if (req.mode === 'navigate') return (await cache.match('./index.html')) || Response.error();
      return Response.error();
    }
  })());
});
