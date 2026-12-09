/* Офлайн-режим: приложение целиком статическое, поэтому кэшируем оболочку.
   Стратегия — cache-first для своих файлов, сеть только при промахе. */
const VERSION = "tiho-v21";
const SHELL = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./css/app.css",
  "./icons/icon.svg",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./js/main.js",
  "./js/router.js",
  "./js/core.js",
  "./js/storage.js",
  "./js/strings.js",
  "./js/search.js",
  "./js/content/scenarios.js",
  "./js/content/tips.js",
  "./js/content/facts.js",
  "./js/content/state.js",
  "./js/content/library.js",
  "./js/content/phrases.js",
  "./js/content/home.js",
  "./js/content/articles-1-self.js",
  "./js/content/articles-2-energy.js",
  "./js/content/articles-3-masking.js",
  "./js/content/articles-4-body.js",
  "./js/content/articles-5-people.js",
  "./js/content/articles-6-exec.js",
  "./js/content/articles-7-gaps.js",
  "./js/content/articles.js",
  "./js/content/article-summaries.js",
  "./js/views/home.js",
  "./js/views/scenarios.js",
  "./js/views/tips.js",
  "./js/views/conditions.js",
  "./js/views/phrases.js",
  "./js/views/journal.js",
  "./js/views/state.js",
  "./js/views/practices.js",
  "./js/views/focus.js",
  "./js/views/facts.js",
  "./js/views/articles.js",
  "./js/views/glossary.js",
  "./js/views/library.js",
  "./js/views/help.js",
  "./js/views/crisis.js",
  "./js/views/card.js",
  "./js/views/settings.js"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(VERSION)
      .then((cache) => cache.addAll(SHELL.map((url) => new Request(url, { cache: "reload" }))))
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  if (url.origin !== location.origin) return;

  /* Навигацию отдаём из сети: иначе правки в HTML не видны до смены версии.
     Файлы приложения — из кэша, чтобы работало без сети. */
  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(VERSION).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.match(req).then((hit) => hit || caches.match("./index.html")))
    );
    return;
  }

  event.respondWith(
    caches.match(req).then((hit) => {
      if (hit) return hit;
      return fetch(req).then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(VERSION).then((cache) => cache.put(req, copy));
        }
        return res;
      });
    })
  );
});
