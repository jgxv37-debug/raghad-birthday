const CACHE_NAME = "raghad-birthday-v1";
const APP_FILES = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./heart-icon.svg"
];
let periodicMessageIndex = 0;

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_FILES)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  event.respondWith(
    caches.match(event.request).then((cached) => {
      const network = fetch(event.request)
        .then((response) => {
          if (response.ok && new URL(event.request.url).origin === self.location.origin) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return response;
        })
        .catch(() => cached);
      return cached || network;
    })
  );
});

self.addEventListener("periodicsync", (event) => {
  if (event.tag !== "raghad-love-periodic") return;

  event.waitUntil((async () => {
    const messages = [
      "احبك رغد",
      "قلبي إليك تميل عيني، وإليك روحِي",
      "أنت أجمل قصةٍ عشقتها حياتي",
      "عيونك حكاية عمرٍ من عيوني",
      "إذا قربت منك، الدنيا تصير أغلى"
    ];
    const body = messages[periodicMessageIndex % messages.length];
    periodicMessageIndex = (periodicMessageIndex + 1) % messages.length;

    await self.registration.showNotification("إلى رغد 🤍", {
      body,
      icon: "./heart-icon.svg",
      badge: "./heart-icon.svg",
      tag: "raghad-love",
      data: { url: "./" }
    });
  })());
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then((windowClients) => {
      for (const client of windowClients) {
        if ("focus" in client) return client.focus();
      }
      if (clients.openWindow) return clients.openWindow("./");
    })
  );
});

self.addEventListener("push", (event) => {
  let payload = {
    title: "إلى رغد 🤍",
    body: "احبك رغد"
  };

  if (event.data) {
    try {
      payload = event.data.json();
    } catch (error) {
      payload.body = event.data.text();
    }
  }

  event.waitUntil(
    self.registration.showNotification(payload.title || "إلى رغد 🤍", {
      body: payload.body || "احبك رغد",
      icon: "./heart-icon.svg",
      badge: "./heart-icon.svg",
      tag: payload.tag || "raghad-love",
      data: { url: payload.url || "./" }
    })
  );
});
