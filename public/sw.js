const CACHE_NAME = "taanal-shell-v1.0.0";
const PUBLIC_ASSETS = [
  "/",
  "/app",
  "/b2b",
  "/screens",
  "/manifest.webmanifest",
  "/brand/logo-taanal-clean.png",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/fonts/poppins-1.ttf",
  "/fonts/poppins-2.ttf",
  "/fonts/satoshi-0.woff2",
  "/fonts/satoshi-6.woff2",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PUBLIC_ASSETS).catch(() => undefined))
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
  if (event.data && event.data.type === "PURGE_PRIVATE_CACHE") {
    // Conformité F17 : aucune donnée privée conservée en cache partagé à la déconnexion
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k.startsWith("taanal-private-"))
          .map((k) => caches.delete(k))
      )
    );
  }
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // F17 : ne jamais mettre en cache partagé les appels API / votes / rapports privés
  if (url.pathname.startsWith("/api/")) {
    event.respondWith(fetch(request));
    return;
  }

  // Assets statiques publics (polices, icônes, médias) : Stale-While-Revalidate
  if (
    url.pathname.startsWith("/fonts/") ||
    url.pathname.startsWith("/icons/") ||
    url.pathname.startsWith("/brand/") ||
    url.pathname.startsWith("/media/")
  ) {
    event.respondWith(
      caches.match(request).then((cached) => {
        const fetched = fetch(request)
          .then((response) => {
            if (response && response.ok) {
              const copy = response.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
            }
            return response;
          })
          .catch(() => cached);
        return cached || fetched;
      })
    );
    return;
  }

  // Navigation & shell applicatif : Network-First avec fallback cache public daté
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() =>
          caches.match(request).then((cached) => cached || caches.match("/app"))
        )
    );
  }
});
