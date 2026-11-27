// GymLedger Progressive Web App (PWA) Service Worker - Cache Busting & Auto-Update
const CACHE_NAME = "gymledger-v2.6.0";

self.addEventListener("install", event => {
  self.skipWaiting();
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(keys.map(k => caches.delete(k))))
  );
  self.clients.claim();
});

self.addEventListener("fetch", event => {
  // Pass-through all requests directly to network for immediate fresh content
  return;
});
