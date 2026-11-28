// AURA service worker: lets the browser install AURA as an app.
// It deliberately caches nothing, so you always get the latest version.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));
