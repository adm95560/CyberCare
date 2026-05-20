/* ═══════════════════════════════════════════════════
   CyberCare — Service Worker
   Cache-first strategy : tout fonctionne hors ligne
   ═══════════════════════════════════════════════════ */

const CACHE_NAME = 'cybercare-v2';

/* Fichiers à mettre en cache immédiatement à l'installation */
const PRECACHE_URLS = [
  './',
  './cybercare.html',
  './manifest.json',
  './icons/icon-72.png',
  './icons/icon-96.png',
  './icons/icon-128.png',
  './icons/icon-144.png',
  './icons/icon-152.png',
  './icons/icon-192.png',
  './icons/icon-384.png',
  './icons/icon-512.png',
  /* Fonts Google — mises en cache si réseau disponible à la 1ère ouverture */
  'https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Martian+Mono:wght@300;400;500;600;700&family=DM+Sans:wght@300;400;500&display=swap'
];

/* ── INSTALL : précache toute l'app shell ── */
self.addEventListener('install', event => {
  console.log('[CyberCare SW] Installation — précache en cours...');
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      /* On tente de tout cacher ; si les fonts Google échouent
         (pas de réseau au 1er lancement), on cache le reste sans planter */
      return cache.addAll(PRECACHE_URLS).catch(() => {
        console.warn('[CyberCare SW] Fonts Google non disponibles hors ligne — cache sans fonts');
        const localOnly = PRECACHE_URLS.filter(u => !u.startsWith('https://fonts.'));
        return cache.addAll(localOnly);
      });
    }).then(() => {
      console.log('[CyberCare SW] App shell en cache ✅');
      return self.skipWaiting(); /* Activation immédiate sans attendre rechargement */
    })
  );
});

/* ── ACTIVATE : supprime les anciens caches ── */
self.addEventListener('activate', event => {
  console.log('[CyberCare SW] Activation — nettoyage des anciens caches...');
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(key => key !== CACHE_NAME)
          .map(key => {
            console.log('[CyberCare SW] Suppression ancien cache:', key);
            return caches.delete(key);
          })
      )
    ).then(() => self.clients.claim()) /* Prend le contrôle de tous les onglets ouverts */
  );
});

/* ── FETCH : stratégie Cache First avec revalidation silencieuse ── */
self.addEventListener('fetch', event => {
  const { request } = event;
  const url = new URL(request.url);

  /* Ignore les requêtes non-GET et les extensions navigateur */
  if (request.method !== 'GET') return;
  if (url.protocol === 'chrome-extension:') return;
  if (url.protocol === 'moz-extension:') return;

  /* ── Fonts Google : Network-first, fallback cache ── */
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    event.respondWith(
      fetch(request)
        .then(response => {
          if (response && response.status === 200) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then(cache => cache.put(request, clone));
          }
          return response;
        })
        .catch(() => caches.match(request)) /* Si hors ligne → sert depuis cache */
    );
    return;
  }

  /* ── Ressources locales : Cache-first avec revalidation en arrière-plan ── */
  event.respondWith(
    caches.match(request).then(cached => {

      /* Revalidation silencieuse : met à jour le cache en arrière-plan si connecté */
      const networkFetch = fetch(request).then(response => {
        if (response && response.status === 200 && response.type !== 'opaque') {
          const clone = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(request, clone));
        }
        return response;
      }).catch(() => null);

      /* Si la ressource est en cache → on la sert immédiatement (offline OK) */
      if (cached) {
        return cached;
      }

      /* Pas en cache → on attend la réponse réseau */
      return networkFetch.then(response => {
        if (response) return response;

        /* Fallback ultime : si c'est une navigation, on renvoie cybercare.html */
        if (request.destination === 'document') {
          return caches.match('./cybercare.html');
        }
      });
    })
  );
});

/* ── MESSAGE : contrôle externe (depuis l'app) ── */
self.addEventListener('message', event => {
  /* Force la mise à jour immédiate (appelé depuis le bouton "Nouvelle version") */
  if (event.data && event.data.type === 'SKIP_WAITING') {
    console.log('[CyberCare SW] Mise à jour forcée');
    self.skipWaiting();
  }
  /* Vide le cache (debug / reset) */
  if (event.data && event.data.type === 'CLEAR_CACHE') {
    caches.delete(CACHE_NAME).then(() => {
      if (event.ports && event.ports[0]) {
        event.ports[0].postMessage({ cleared: true });
      }
    });
  }
});
