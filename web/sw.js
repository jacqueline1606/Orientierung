/* Peilung – Service Worker für den Offline-Start (nur Web-App/iPhone; die Android-App bringt alles selbst mit).
   Ziele und Höhendaten speichert die App selbst in IndexedDB, nicht hier. */
const SHELL = 'peilung-shell-v2';
const RUNTIME = 'peilung-runtime-v1';
const MAPTILES = 'peilung-karte-v1';
const MAX_MAPTILES = 2500;
const CORE = ['./', 'index.html', 'manifest.webmanifest', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png',
  'vendor/leaflet.min.js', 'vendor/leaflet.min.css', 'vendor/fonts.css'];

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(SHELL);
    // einzeln, damit eine fehlende Datei nicht alles verhindert
    await Promise.all(CORE.map(u => c.add(new Request(u, { cache: 'reload' })).catch(() => {})));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const keep = [SHELL, RUNTIME, MAPTILES];
    for (const k of await caches.keys()) if (!keep.includes(k)) await caches.delete(k);
    await self.clients.claim();
  })());
});

async function networkFirst(req) {
  const c = await caches.open(SHELL);
  try {
    const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 5000);
    const res = await fetch(req, { signal: ctl.signal });
    clearTimeout(t);
    if (res.ok) c.put(req.mode === 'navigate' ? 'index.html' : req, res.clone()).catch(() => {});
    return res;
  } catch (e) {
    return (await c.match(req, { ignoreSearch: true })) || (await c.match('index.html')) || Response.error();
  }
}

async function cacheFirst(req, name, limit) {
  const c = await caches.open(name);
  const hit = await c.match(req);
  if (hit) return hit;
  try {
    const res = await fetch(req);
    // nur lesbare (CORS-)Antworten speichern – undurchsichtige würden den Speicher unverhältnismäßig belegen
    if (res.ok && res.type !== 'opaque') {
      await c.put(req, res.clone()).catch(() => {});
      if (limit && Math.random() < 0.05) trim(c, limit);
    }
    return res;
  } catch (e) {
    return Response.error();
  }
}

async function trim(c, limit) {
  const keys = await c.keys();
  for (let i = 0; i < keys.length - limit; i++) await c.delete(keys[i]);
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const u = new URL(req.url);
  if (u.origin === self.location.origin) {
    const isPage = req.mode === 'navigate' || u.pathname.endsWith('/') || u.pathname.endsWith('/index.html');
    e.respondWith(isPage ? networkFirst(req) : cacheFirst(req, SHELL));
  } else if (/^(tile\.openstreetmap\.org|[abc]\.tile\.opentopomap\.org|sgx\.geodatenzentrum\.de|wmtsod\d\.bayernwolke\.de)$/.test(u.hostname)) {
    // Kartenkacheln: nur die tatsächlich angesehenen – kein Vorab-Download
    e.respondWith(cacheFirst(req, MAPTILES, MAX_MAPTILES));
  } else if (/(^|\.)(cdnjs\.cloudflare\.com|fonts\.googleapis\.com|fonts\.gstatic\.com)$/.test(u.hostname)) {
    e.respondWith(cacheFirst(req, RUNTIME));
  }
  // Overpass und Höhendaten laufen direkt; die App speichert sie selbst in IndexedDB.
});
