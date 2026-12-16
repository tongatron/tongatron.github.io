// L'app si è spostata in /ryanair-search/: questo worker rimuove quello vecchio.
self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      // Solo le cache della vecchia app: "ryanair-search-app-*" appartiene alla nuova.
      await Promise.all(keys.filter((key) => key.startsWith("ryanair-search-v")).map((key) => caches.delete(key)));
      await self.registration.unregister();
      const windows = await self.clients.matchAll({ type: "window" });
      await Promise.all(windows.map((client) => client.navigate(client.url)));
    })()
  );
});
