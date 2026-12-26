// Keeps the game on the phone so it opens fast and plays offline.
// Change VERSION with every update: that is what makes phones fetch the new one and show "tap to update".
const VERSION = 'bad-wizard-beta.11';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'fonts/LilitaOne-Regular.woff', 'fonts/Nunito-VariableFont_wght.woff', 'js/patchnotes.js', 'js/net.js', 'js/recog.js', 'js/art.js', 'js/foes.js', 'js/foes2.js', 'js/worlds.js', 'js/worlds2.js', 'js/levels.js', 'js/levels2.js', 'js/stuff.js', 'js/hints.js', 'js/answers.js', 'js/intros.js', 'js/luck.js', 'js/books.js', 'js/alive.js', 'js/citykit.js', 'js/cityquests.js', 'js/city.js', 'js/pictures.js', 'js/game.js'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())); });
// only ever delete this game's own old copies: other games share this website address
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('bad-wizard-') && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(c => c.match(e.request, { ignoreSearch: true }).then(hit => hit || fetch(e.request).then(r => { if (r.ok && r.type === 'basic') c.put(e.request, r.clone()); return r; }).catch(() => (e.request.mode === 'navigate' ? c.match('index.html') : Response.error())))));
});
