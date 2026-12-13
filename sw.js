/* Quiz-gram Pro - service worker (makes the app work offline)
   IMPORTANT: every time you change index.html, change the number below
   (v1 -> v2 -> v3 ...) so phones know to download the new version. */
const CACHE = 'quizgram-v1';

const FILES = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png',
  './apple-touch-icon.png'
];

// 1) INSTALL: save all app files on the phone
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE).then(cache => cache.addAll(FILES)).then(() => self.skipWaiting())
  );
});

// 2) ACTIVATE: delete old saved versions
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// 3) FETCH: show the saved copy first (fast + works offline),
//    and quietly download a fresh copy for next time
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;

  event.respondWith(
    caches.open(CACHE).then(cache =>
      cache.match(req, { ignoreSearch: true }).then(saved => {
        const fresh = fetch(req)
          .then(res => {
            if (res && res.ok) cache.put(req, res.clone());
            return res;
          })
          .catch(() => saved || (req.mode === 'navigate' ? cache.match('./index.html') : undefined));
        return saved || fresh;
      })
    )
  );
});
