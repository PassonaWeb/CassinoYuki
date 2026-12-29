// guarda o app no celular: abre rápido e gasta quase nada de internet
const V = 'yuki-v8', ARQ = ['./', './index.html', './app.css', './manifest.json', './icon-192.png', './icon-512.png', './yuki.jpg', ...['base', 'nuvem', 'economia', 'aposta', 'roleta', 'cabeca', 'rapidez', 'social', 'duelo', 'eventos', 'perfil', 'inicio'].map((f) => `./${f}.js`)];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(V).then((c) => c.addAll(ARQ))); self.skipWaiting(); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== V).map((k) => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', (e) => { if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.match(e.request).then((r) => { const rede = fetch(e.request).then((res) => { if (res.ok) caches.open(V).then((c) => c.put(e.request, res.clone())); return res; }).catch(() => r); return r || rede; })); });
