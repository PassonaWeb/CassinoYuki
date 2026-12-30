// guarda o app no celular: abre rápido e gasta quase nada de internet
const V = 'yuki-v18', ARQ = ['./', './index.html', './app.css', './manifest.json', './icon-192.png', './icon-512.png', './yuki.jpg', ...['base', 'nuvem', 'economia', 'aposta', 'roleta', 'cabeca', 'rapidez', 'social', 'duelo', 'online', 'grupos', 'eventos', 'perfil', 'inicio', 'progresso', 'offline'].map((f) => `./${f}.js`)];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(V).then((c) => c.addAll(ARQ.map((u) => new Request(u, { cache: 'reload' }))).catch(() => {}))); self.skipWaiting(); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== V).map((k) => caches.delete(k))))); self.clients.claim(); });
// rede primeiro: com internet vem sempre a versão mais nova; sem internet abre o que estiver guardado
self.addEventListener('fetch', (e) => { if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then((res) => { if (res.ok) { const cp = res.clone(); caches.open(V).then((c) => c.put(e.request, cp)); } return res; }).catch(() => caches.match(e.request, { ignoreSearch: true }))); });
