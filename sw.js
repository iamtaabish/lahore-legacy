/* Lahore Legacy service worker.
   Only here so phones offer "Install app" / "Add to Home screen".
   It caches nothing and has no fetch handler, so every request goes
   straight to the network and visitors always get the latest version. */
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
