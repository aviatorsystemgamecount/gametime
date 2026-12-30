// A saved copy of the page, so the site opens with no connection.
// The network always goes first: a fresh page wins whenever the server answers; the saved copy is used only when it does not.
var NAME = 'agcount-1', KEEP = ['./', 'manifest.json', 'favicon.png', 'icon-192.png'];
self.addEventListener('install', function (e) {
  self.skipWaiting();
  e.waitUntil(caches.open(NAME).then(function (c) { return c.addAll(KEEP); }).catch(function () {}));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== NAME; }).map(function (k) { return caches.delete(k); })); })
    .then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var r = e.request, u = new URL(r.url);
  // only this site's own files; the tracker's file and its version mark are never answered from a copy
  if (r.method !== 'GET' || u.origin !== location.origin || /\.(exe|txt)$/i.test(u.pathname)) return;
  var page = r.mode === 'navigate' || /\/(index\.html)?$/.test(u.pathname), key = page ? './' : u.pathname;
  e.respondWith(fetch(r).then(function (res) {
    if (res && res.ok) { var copy = res.clone(); caches.open(NAME).then(function (c) { return c.put(key, copy); }).catch(function () {}); }
    return res;
  }, function () {
    return caches.match(key).then(function (m) { return m || Response.error(); });
  }));
});
