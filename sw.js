/* ══════════════════════════════════════════════════════════════
   OCTANT — service worker (ODIN 5.15.1 : son propre site, https://amirgallardo-png.github.io/octant/).
   · l'appli (coquille, 100 % locale) : servie depuis le cache, mise à jour en fond à chaque ouverture ;
   · les données (UNE seule adresse externe, celle de la Passerelle d'ODIN) : le réseau d'abord, le dernier fichier
     reçu si hors ligne (en-tête x-octant-cache: 1, pour que la pastille dise « HORS LIGNE »).
   Toute autre adresse externe est ignorée (et bloquée par la CSP de la page).
   ══════════════════════════════════════════════════════════════ */
const VERSION = 'octant-v3';   // v3 : lecture de octant.json (sans phrase)   // v2 : site propre (5.15.1), données lues en cross-origine ; v1 : sous odin-mobile.github.io/octant/
const DONNEES = 'https://odin-mobile.github.io/octant.chiffre.json';
const DONNEES_CLAIR = 'https://odin-mobile.github.io/octant.json';   // 5.15.1 : sans phrase
const COQUILLE = ['./', 'index.html', 'octant.js', 'octant-pc.js', 'octant-pc.css', 'crypto-odin.js', 'manifest.webmanifest',
  'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'vendor/three.min.js',
  'fonts/fonts.css', 'fonts/jetbrains-mono-latin.woff2', 'fonts/jetbrains-mono-latin-ext.woff2', 'fonts/manrope-latin.woff2',
  'fonts/manrope-latin-ext.woff2', 'fonts/unbounded-latin.woff2', 'fonts/unbounded-latin-ext.woff2'];
const requeteDonnees = (u = DONNEES) => new Request(u, { mode: 'cors', credentials: 'omit', cache: 'no-store', referrerPolicy: 'no-referrer' });

self.addEventListener('install', e => {
  // cache: 'reload' : jamais l'ancienne copie gardée par le cache du navigateur.
  e.waitUntil(caches.open(VERSION)
    .then(c => c.addAll(COQUILLE.map(u => new Request(u, { cache: 'reload' })))
      .then(() => fetch(requeteDonnees()).then(r => r.ok ? c.put(DONNEES, r) : null).catch(() => {})))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('octant-') && k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  const cible = [DONNEES, DONNEES_CLAIR].find(d => url.origin + url.pathname === d);
  if (cible) {
    e.respondWith((async () => {
      const cache = await caches.open(VERSION);
      try {
        const r = await fetch(requeteDonnees(cible));
        if (r.ok) await cache.put(cible, r.clone());
        return r;
      } catch {
        const vieux = await cache.match(cible);
        if (!vieux) throw new Error('hors ligne');
        const h = new Headers(vieux.headers); h.set('x-octant-cache', '1');
        return new Response(await vieux.blob(), { status: 200, headers: h });
      }
    })());
    return;
  }
  if (url.origin !== self.location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(VERSION);
    const enCache = await cache.match(e.request, { ignoreSearch: true });
    const frais = fetch(e.request).then(r => { if (r.ok) cache.put(e.request, r.clone()); return r; }).catch(() => null);
    return enCache || (await frais) || Response.error();
  })());
});
