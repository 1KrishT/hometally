const APP_ROOT = new URL('./', self.location.href).pathname;
const CACHE_PREFIX = 'hometally-pages-shell:' + APP_ROOT;
const CACHE_NAME = CACHE_PREFIX + ':v19';
const APP_PAGE = APP_ROOT + 'index.html';
const CORE_FILES = [APP_PAGE, APP_ROOT + 'manifest.webmanifest', APP_ROOT + 'icon-192.png', APP_ROOT + 'icon-512.png'];
const PINNED_SCRIPTS = [
  'https://cdn.tailwindcss.com/3.4.17',
  'https://cdn.jsdelivr.net/npm/lucide@0.468.0/dist/umd/lucide.min.js',
];

async function fetchWithTimeout(request, options = {}) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 4000);
  try {
    return await fetch(request, {...options, signal: controller.signal});
  } finally {
    clearTimeout(timeout);
  }
}

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(CORE_FILES.map(path => new Request(path, {cache: 'reload'})));
    await Promise.allSettled(PINNED_SCRIPTS.map(async url => {
      const response = await fetchWithTimeout(url, {mode: 'no-cors', credentials: 'omit'});
      if (response.ok || response.type === 'opaque') await cache.put(url, response);
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME)
      .map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

async function storeResponse(cache, key, response) {
  try {
    await cache.put(key, response.clone());
  } catch {
    // A full or unavailable cache should never prevent the online app from opening.
  }
  return response;
}

async function networkFirst(request, key) {
  const cache = await caches.open(CACHE_NAME);
  try {
    const response = await fetchWithTimeout(request, {cache: 'no-cache'});
    if (response.ok && !response.redirected && response.type === 'basic') {
      return storeResponse(cache, key, response);
    }
    return response.status >= 500 ? (await cache.match(key)) ?? response : response;
  } catch (error) {
    const cached = await cache.match(key);
    if (cached) return cached;
    throw error;
  }
}

async function pinnedScript(request) {
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(request.url, {ignoreVary: true});
  if (cached) return cached;
  const response = await fetch(request);
  return response.ok || response.type === 'opaque' ?
    storeResponse(cache, request.url, response) : response;
}

self.addEventListener('fetch', event => {
  const {request} = event;
  if (request.method !== 'GET' || request.headers.has('range')) return;
  const url = new URL(request.url);
  if (url.origin === self.location.origin) {
    const key = url.pathname === APP_ROOT ? APP_PAGE : url.pathname;
    if (CORE_FILES.includes(key)) event.respondWith(networkFirst(request, key));
  } else if (request.destination === 'script' && request.mode === 'no-cors' && PINNED_SCRIPTS.includes(url.href)) {
    event.respondWith(pinnedScript(request));
  }
});
