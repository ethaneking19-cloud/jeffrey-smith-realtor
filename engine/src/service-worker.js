// Service Worker for {{AGENT_FULL_NAME}} Realtor PWA
// v6 — added home-valuation, buyers-guide, sellers-guide pages to cache manifest
//   * Bumped cache name so every browser installs this SW and purges old caches.
//   * Navigations are network-first: users always get the live page when online;
//     the cache is only an offline fallback. This prevents stale/incorrect pages
//     (e.g. an old cached copy of another page) from being shown after a redeploy.
//   * Install is best-effort (allSettled) so one unreachable asset can never
//     block the new SW from activating.
const CACHE_NAME = '{{PROJECT_SLUG}}-v6';
const STATIC_ASSETS = [
    '/',
    '/about',
    '/listings',
    '/listing-detail',
    '/contact',
    '/privacy',
    '/blog',
    '/neighborhoods',
    '/mortgage-calculator',
    '/idx-search',
    '/home-valuation',
    '/buyers-guide',
    '/sellers-guide',
    '/css/style.css',
    '/favorites',
    '/js/chatbot.js',
    '/js/favorites.js',
    '/js/main.js',
    '/manifest.json',
    '/sitemap.xml'
];

// Install: best-effort cache of static assets (individual failures are ignored)
self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE_NAME).then(cache =>
            Promise.allSettled(
                STATIC_ASSETS.map(url =>
                    fetch(url).then(res => {
                        if (res && res.status === 200) {
                            cache.put(url, res.clone());
                        }
                    }).catch(() => {})
                )
            )
        )
    );
    self.skipWaiting();
});

// Activate: clean old caches and take control immediately
self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys().then(keys => {
            return Promise.all(
                keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))
            );
        }).then(() => self.clients.claim())
    );
});

// Fetch: network-first for navigations, stale-while-revalidate for assets
self.addEventListener('fetch', event => {
    const { request } = event;
    if (request.method !== 'GET') return;

    const url = new URL(request.url);

    // Only handle same-origin requests; let everything else go to the network
    if (url.origin !== self.location.origin) return;

    // Page navigations: always prefer the live page when online.
    if (request.mode === 'navigate') {
        event.respondWith(
            fetch(request)
                .then(networkResponse => {
                    if (networkResponse && networkResponse.status === 200) {
                        const clone = networkResponse.clone();
                        caches.open(CACHE_NAME).then(cache => cache.put(request, clone));
                    }
                    return networkResponse;
                })
                .catch(() =>
                    caches.match(request).then(cached => cached || caches.match('/'))
                )
        );
        return;
    }

    // Static assets: stale-while-revalidate
    event.respondWith(
        caches.match(request).then(cachedResponse => {
            const fetchPromise = fetch(request).then(networkResponse => {
                if (networkResponse && networkResponse.status === 200) {
                    const responseClone = networkResponse.clone();
                    caches.open(CACHE_NAME).then(cache => {
                        cache.put(request, responseClone);
                    });
                }
                return networkResponse;
            }).catch(() => cachedResponse);

            return cachedResponse || fetchPromise;
        })
    );
});
