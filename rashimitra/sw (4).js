/* Radio Vikash listener PWA - offline shell. Stream is NEVER cached. */
const CACHE = 'radio-vikash-v1';
const SHELL = ['./', './index.html', './manifest.json', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon-180.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // stream / audio / video / range requests: network only, never cached
  const isMedia = /\.(mp3|m4a|aac|ogg|opus|mp4|webm|m3u8|ts)(\?|$)/i.test(url.pathname) || req.headers.get('range') || url.pathname.indexOf('/stream') >= 0;
  if (isMedia) return;
  // cross-origin (panel, weather, news, jitsi): network only
  if (url.origin !== self.location.origin) return;
  e.respondWith(
    caches.match(req).then(hit => hit || fetch(req).then(res => {
      if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match('./index.html')))
  );
});
