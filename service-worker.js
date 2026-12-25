// SERVICE WORKER: cache offline resiliente, priorizando HTML atualizado.
const CACHE_NAME="meu-app-estudos-shell-v319";
const BASE = "/meu-app-estudos/";
const SHELL = [BASE, BASE + "scope.js", BASE + "index.html", BASE + "login.html", BASE + "sidebar-shell.html", BASE + "dashboard-inicio.html", BASE + "dashboard.html", BASE + "desempenho.html", BASE + "configuracao.html", BASE + "aulas.html", BASE + "geometria-analitica.html", BASE + "geometria-plana.html", BASE + "geometria-espacial.html", BASE + "trilha.html", BASE + "inicio.html", BASE + "comunidade.html", BASE + "manifest.webmanifest", BASE + "icons/icon.svg", BASE + "assets/caverna-logo.webp", BASE + "assets/caverna-loader.svg"];

self.addEventListener("message", (event) => {
  if (event.data === "SKIP_WAITING") self.skipWaiting();
});

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await Promise.allSettled(SHELL.map(async (url) => {
      try {
        const response = await fetch(url, { cache: "reload" });
        if (response.ok) await cache.put(url, response);
      } catch (_) {}
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((key) => key !== CACHE_NAME && key !== "eear-question-bank-cache-v1").map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    // Busca primeiro a versão publicada; usa o cache somente se estiver offline.
    event.respondWith((async () => {
      const url = new URL(request.url);
      try {
        const response = await fetch(request, { cache: "no-store" });
        if (response.ok) {
          const cache = await caches.open(CACHE_NAME);
          await cache.put(request, response.clone());
          if (!url.search) await cache.put(url.pathname, response.clone());
        }
        return response;
      } catch (_) {
        return await caches.match(request) || await caches.match(url.pathname) || await caches.match(BASE);
      }
    })());
    return;
  }

  event.respondWith(caches.match(request).then((cached) => cached || fetch(request).then((response) => {
    if (response.ok) {
      const copy = response.clone();
      caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
    }
    return response;
  })));
});
