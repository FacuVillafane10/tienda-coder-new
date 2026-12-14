/* Service worker de Paula Foods
   Hace que el sitio se pueda instalar como app y que abra aunque falle la conexión.
   El menú, los precios y las fotos vienen de Firebase (otro dominio): este archivo
   no los toca, así que siempre se ven actualizados. */

const VERSION = 'v1';
const CACHE = `paula-foods-${VERSION}`;
const PAGINA = '/';

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.add(PAGINA)));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((claves) =>
        Promise.all(
          claves
            .filter((clave) => clave.startsWith('paula-foods-') && clave !== CACHE)
            .map((clave) => caches.delete(clave))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  // Firebase, Google Fonts, WhatsApp y cualquier otro dominio: sin intervenir
  if (url.origin !== self.location.origin) return;

  // Páginas: primero la red (siempre la última versión del sitio);
  // sin conexión, la última copia guardada
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((respuesta) => {
          if (respuesta.ok) {
            const copia = respuesta.clone();
            caches.open(CACHE).then((cache) => cache.put(PAGINA, copia));
          }
          return respuesta;
        })
        .catch(() => caches.match(PAGINA).then((guardada) => guardada || Response.error()))
    );
    return;
  }

  // JS y CSS del build: Vite les pone un hash en el nombre, así que nunca quedan viejos
  if (url.pathname.startsWith('/assets/')) {
    event.respondWith(
      caches.match(request).then(
        (guardada) =>
          guardada ||
          fetch(request).then((respuesta) => {
            if (respuesta.ok) {
              const copia = respuesta.clone();
              caches.open(CACHE).then((cache) => cache.put(request, copia));
            }
            return respuesta;
          })
      )
    );
  }
});
