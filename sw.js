/* Whichway service worker: keeps the app itself available offline.
   Map tiles, routing and place search always go to the network. */
const VERSION = 'rp-shell-v11';
const SHELL = [
  './', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png',
  'android/vendor/leaflet/leaflet.css', 'android/vendor/leaflet/leaflet.js',
  'android/vendor/leaflet/images/layers.png', 'android/vendor/leaflet/images/layers-2x.png'
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET') return;
  if (url.origin !== self.location.origin) return;                       // tiles, routing, search: straight to network
  e.respondWith(fetch(req).then(res => {          // own files: newest when online, cached when not
    if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }
    return res;
  }).catch(() => caches.match(req, { ignoreSearch: true }).then(hit => hit || caches.match('./'))));
});
