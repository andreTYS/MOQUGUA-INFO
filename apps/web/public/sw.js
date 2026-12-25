// Modo sin conexión parcial (PRD secc. 7): primero la red; si no hay señal, la copia guardada.
const CACHE = 'moqugua-v2';

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.add('/emergencias')));
  self.skipWaiting();
});

self.addEventListener('activate', (e) =>
  // Al cambiar de versión se borran las copias anteriores.
  e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n !== CACHE).map((n) => caches.delete(n)))).then(() => self.clients.claim())),
);

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  // Nunca se guardan el panel ni la API.
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  if (url.pathname.startsWith('/admin') || url.pathname.startsWith('/api') || url.pathname.startsWith('/mi-negocio')) return;
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        if (res.ok) {
          const copia = res.clone();
          caches.open(CACHE).then((c) => c.put(e.request, copia));
        }
        return res;
      })
      .catch(async () => (await caches.match(e.request)) ?? (await caches.match('/emergencias')) ?? Response.error()),
  );
});
