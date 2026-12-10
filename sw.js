/* Calidosos F11 · Service worker: red primero (siempre la versión más nueva), caché como respaldo sin conexión */
const CACHE = 'calidosos-v1';
const CORE = ['./', 'index.html', 'app.html', 'registro.html', 'css/theme.css', 'css/app.css', 'js/config.js', 'js/core.js', 'js/legal.js', 'js/share.js', 'js/pdf.js', 'js/registro.js', 'js/app.js', 'js/app-deportivo.js', 'js/app-gestion.js', 'vendor/jspdf.umd.min.js', 'vendor/qrcode.js', 'assets/escudo.png', 'assets/icon-192.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).catch(() => {})); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return; // Firebase y otros servicios van directo a la red
  e.respondWith(fetch(e.request).then(r => { const cp = r.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); return r; }).catch(() => caches.match(e.request)));
});
