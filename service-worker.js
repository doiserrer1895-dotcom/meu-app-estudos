// SERVICE WORKER: cache offline resiliente, mantendo o banco de questões.
const CACHE_NAME="meu-app-estudos-shell-v224";
const BASE = "/meu-app-estudos/";
const SHELL = [BASE, BASE + "index.html", BASE + "dashboard-inicio.html", BASE + "dashboard.html", BASE + "questoes.html", BASE + "nutricao.html", BASE + "constancia.html", BASE + "edital.html", BASE + "comunidade.html", BASE + "eu-vs-plataforma.html", BASE + "manifest.webmanifest", BASE + "icons/icon.svg", BASE + "assets/nutricao-card-square.svg", BASE + "assets/caverna-logo.webp", BASE + "assets/caverna-loader.svg"];

self.addEventListener("message", (event) => {
  if (event.data === "SKIP_WAITING") self.skipWaiting();
});

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    // Arquivo opcional que falhar não deve bloquear a instalação do SW.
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
    // Entrega a versão já armazenada imediatamente e atualiza o cache em segundo plano.
    const refresh = fetch(request, { cache: "no-store" }).then(async (response) => {
      if (response.ok) {
        const cache = await caches.open(CACHE_NAME);
        await cache.put(request, response.clone());
        const url = new URL(request.url);
        if (!url.search) await cache.put(url.pathname, response.clone());
      }
      return response;
    }).catch(() => null);
    event.waitUntil(refresh.then(() => {}));
    event.respondWith((async () => {
      const url = new URL(request.url);
      const cached = await caches.match(request) || await caches.match(url.pathname);
      if (cached) return cached;
      return await refresh || await caches.match(BASE);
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
