const CACHE_NAME = 'kelzi-pharmacy-3d-v24';
const CORE_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json?v=24',
  '/favicon.ico?v=24',
  '/icon-192.png?v=24',
  '/icon-512.png?v=24',
  '/textures/f0_terrazzo.webp?v=24',
  '/textures/f0_marble_stair.webp?v=24',
  '/textures/f0_wall_wainscot.webp?v=24',
  '/textures/f0_foyer_wall.webp?v=24',
  '/textures/f0_door_lab.webp?v=24',
  '/textures/f0_door_auditorium.webp?v=24',
  '/textures/f0_door_office.webp?v=24',
  '/textures/f0_door_entrance.webp?v=24',
  '/textures/f0_door_east_entrance.webp?v=24',
  '/textures/f0_foyer_emblem.webp?v=24'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);

  // Network-first for HTML pages so new Cloudflare deployments update immediately
  if (event.request.mode === 'navigate' || url.pathname === '/' || url.pathname === '/index.html') {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put('/index.html', copy));
          return response;
        })
        .catch(() => caches.match('/index.html'))
    );
    return;
  }

  // Cache-first with background refresh for static assets, WebP textures, and room photos
  event.respondWith(
    caches.match(event.request).then((cached) => {
      const networkFetch = fetch(event.request)
        .then((response) => {
          if (response && response.status === 200) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return response;
        })
        .catch(() => cached);
      return cached || networkFetch;
    })
  );
});
