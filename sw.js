// Nasiya — ilova fayllarini telefonda saqlaydi (tez ochilishi uchun).
// Ma'lumot (Google Apps Script) har doim internetdan olinadi.
const CACHE = 'nasiya-v10';
const FILES = ['./', 'index.html', 'chart.umd.js', 'manifest.webmanifest',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'icons/apple-touch-icon.png', 'icons/favicon-32.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return; // API so'rovlariga tegmaymiz
  // Avval internetdan (yangilanishlar darhol kelishi uchun), bo'lmasa saqlangan nusxadan
  e.respondWith(
    // no-cache: brauzer xotirasidagi eski nusxani emas, serverdagi yangisini olamiz
    fetch(new Request(e.request.url, { cache: 'no-cache', credentials: 'same-origin' })).then(r => {
      if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
      return r;
    }).catch(() => caches.match(e.request).then(r => r || caches.match('index.html')))
  );
});
