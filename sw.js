/*
 * Keeps the whole game on the iPad so it runs without internet.
 * After changing any file, raise VERSION or iPads will keep the old copy.
 */
var VERSION = 'euchre-13';
var FILES = ['./', 'index.html', 'style.css', 'js/engine.js', 'js/ai.js', 'js/faces.js', 'js/party.js',
  'js/ui.js',
  'manifest.json', 'icon-180.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSION).then(function (cache) {
    return cache.addAll(FILES.map(function (f) { return new Request(f, { cache: 'reload' }); }));
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (names) {
    return Promise.all(names.map(function (n) {
      // Other pages on the same address may have caches too. Leave those alone.
      return n.indexOf('euchre-') === 0 && n !== VERSION ? caches.delete(n) : null;
    }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') { return; }
  e.respondWith(caches.open(VERSION).then(function (cache) {
    return cache.match(e.request, { ignoreSearch: true });
  }).then(function (hit) { return hit || fetch(e.request); }));
});
