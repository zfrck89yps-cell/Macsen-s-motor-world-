/* Bump VERSION whenever any cached app file changes. */
const VERSION = 'motor-world-v1.0.0';
const FILES = ['./','./index.html','./style.css','./art.js','./game.js','./manifest.webmanifest','./icon.svg','./icon-192.png','./icon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(cache => cache.addAll(FILES.map(url => new Request(url, {cache: 'reload'})))));
});
self.addEventListener('activate', e => {
  e.waitUntil(Promise.all([
    caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('motor-world-') && k !== VERSION).map(k => caches.delete(k)))),
    self.clients.claim()
  ]));
});
self.addEventListener('message', e => {
  if (e.data === 'ACTIVATE_UPDATE') self.skipWaiting();
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if(e.request.method !== 'GET' || url.origin !== self.location.origin || !url.href.startsWith(self.registration.scope)) return;
  e.respondWith(caches.open(VERSION).then(async cache => {
    const saved = await cache.match(e.request, {ignoreSearch:true});
    if(saved) return saved;
    try { return await fetch(e.request); }
    catch(err) {
      if(e.request.mode === 'navigate') return (await cache.match('./index.html')) || Response.error();
      return Response.error();
    }
  }));
});
