// GymLedger Progressive Web App (PWA) Service Worker - Cache Busting & Pass-through
const CACHE_NAME = "gymledger-v2.5.9";

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(keys.map(k => caches.delete(k))))
  );
  self.clients.claim();
});

self.addEventListener("fetch", event => {
  // Pass-through all requests directly to network
  return;
});
