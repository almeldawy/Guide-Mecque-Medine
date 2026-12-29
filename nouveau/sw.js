/* la version de test est devenue le site : ce service worker s'efface */
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.registration.unregister().then(() => self.clients.matchAll({ type: "window" })).then(c => c.forEach(x => x.navigate(x.url).catch(() => {})))));
