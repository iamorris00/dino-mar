/* Offline support: cache everything on install, serve from cache first. Bump VERSION after changes. */
const VERSION = 'dino-mar-v5';
const FILES = [
  './', 'index.html', 'manifest.webmanifest', 'css/style.css',
  'js/dinos.js', 'js/sfx.js', 'js/core.js',
  'js/games/shadows.js', 'js/games/shapes.js', 'js/games/eggs.js', 'js/games/pizza.js', 'js/games/feed.js',
  'js/games/puzzle.js', 'js/games/run.js', 'js/games/memory.js', 'js/games/hide.js',
  'js/games/color.js', 'js/games/mix.js', 'js/games/music.js', 'js/games/book.js',
  'icons/icon.svg', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => hit || fetch(e.request)));
});
