// Incrémente VERSION à chaque mise en ligne pour que l'iPhone récupère la nouvelle version.
const VERSION = 'muscu-v35';
const SHELL = ['./', 'index.html', 'styles.css', 'exercises.js', 'juice.js', 'coach.js', 'gym.js', 'app.js', 'manifest.webmanifest', 'icons/icon.svg', 'icons/apple-touch-icon.png', 'icons/icon-192.png', 'icons/icon-512.png',
  'fonts/inter-var.woff2', 'fonts/barlow-condensed-600.woff2', 'fonts/barlow-condensed-700.woff2',
  'fonts/archivo-var.woff2', 'fonts/sora-var.woff2', 'fonts/manrope-var.woff2', 'fonts/space-grotesk-var.woff2', 'fonts/space-mono-700.woff2'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' }))) /* contourne le cache HTTP : fichiers frais dès le déploiement */).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  // Seulement nos caches : ceux d'autres applications servies à la même adresse n'ont pas à être effacés.
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('muscu-') && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('message', e => {
  if (e.data === 'version' && e.source) e.source.postMessage({ version: VERSION });
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  // Cache d'abord (lancement instantané), mise à jour du cache en arrière-plan
  e.respondWith(caches.open(VERSION).then(async cache => {
    const cached = await cache.match(req, { ignoreSearch: true });
    const network = fetch(req).then(res => {
      if (res.ok) cache.put(req, res.clone());
      return res;
    });
    if (cached) { e.waitUntil(network.catch(() => {})); return cached; }
    return network.catch(async () => (await cache.match('index.html')) || Response.error());
  }));
});
