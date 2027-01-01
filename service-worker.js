// SERVICE WORKER: cache offline resiliente, priorizando HTML atualizado.
const CACHE_NAME="meu-app-estudos-shell-v337";
const BASE = "/meu-app-estudos/";
const SHELL = [BASE, BASE + "scope.js", BASE + "index.html", BASE + "login.html", BASE + "sidebar-shell.html", BASE + "dashboard-inicio.html", BASE + "dashboard.html", BASE + "desempenho.html", BASE + "configuracao.html", BASE + "aulas.html", BASE + "geometria-analitica.html", BASE + "geometria-plana.html", BASE + "geometria-espacial.html", BASE + "trilha.html", BASE + "inicio.html", BASE + "comunidade.html", BASE + "manifest.webmanifest", BASE + "icons/icon.svg", BASE + "assets/caverna-logo.webp", BASE + "assets/caverna-loader.svg",
  BASE + "Caderno.html",
  BASE + "edital.html",
  BASE + "estudos-area.html",
  BASE + "banco-de-questoes.html",
  BASE + "4.0/banco-de-questoes-leve.html",
  BASE + "vendor/pdfjs/pdf.js",
  BASE + "vendor/pdfjs/pdf.worker.js",
  BASE + "vendor/fonts/Almendra-Bold.woff",
  BASE + "vendor/fonts/Almendra-Regular.woff",
  BASE + "vendor/fonts/Archivo.woff",
  BASE + "vendor/fonts/BigShouldersDisplay.woff",
  BASE + "vendor/fonts/Bricolage.woff",
  BASE + "vendor/fonts/ChakraPetch-500.woff",
  BASE + "vendor/fonts/ChakraPetch-600.woff",
  BASE + "vendor/fonts/ChakraPetch-700.woff",
  BASE + "vendor/fonts/Chivo.woff",
  BASE + "vendor/fonts/Cinzel.woff",
  BASE + "vendor/fonts/IBMPlexMono-400.woff",
  BASE + "vendor/fonts/IBMPlexMono-500.woff",
  BASE + "vendor/fonts/IBMPlexSans.woff",
  BASE + "vendor/fonts/Inter.woff",
  BASE + "vendor/fonts/Manrope.woff",
  BASE + "vendor/fonts/Sora.woff",
  BASE + "vendor/fonts/fonts.css"];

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
        const response = await fetch(request, { cache: "no-cache" });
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
