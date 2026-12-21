/* Offline cache for the Japan 2028 guide (home-screen app).
   Opens from the cache first, so it works with no signal.
   When there is signal it quietly fetches the newest copy for next time. */
var CACHE = 'jp28-__VERSION__';
var FILES = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-512.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  var isPage = req.mode === 'navigate';
  e.respondWith(caches.open(CACHE).then(function (c) {
    return c.match(isPage ? './index.html' : req, { ignoreSearch: isPage }).then(function (hit) {
      var fresh = fetch(req).then(function (res) {
        if (res && res.ok) c.put(isPage ? './index.html' : req, res.clone());
        return res;
      }).catch(function () { return hit; });
      return hit || fresh;
    });
  }));
});
