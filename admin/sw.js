/* Service worker du CRM Vicino : l'application s'ouvre même sans Internet,
   et se met à jour dès qu'elle est relancée avec une connexion. Les données (Supabase) ne passent jamais par ce cache. */
const VERSION = 'crm-vicino-v6b';
const COQUILLE = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/favicon-32.png'];
const EXTERNES = /^https:\/\/(cdn\.jsdelivr\.net|fonts\.googleapis\.com|fonts\.gstatic\.com)\//;

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(COQUILLE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;
  // Même site (page, icônes, polices) : réseau d'abord pour avoir toujours la dernière version, cache si hors connexion
  if (u.origin === location.origin) {
    e.respondWith(fetch(r).then(res => { if (res.ok) { const copie = res.clone(); caches.open(VERSION).then(c => c.put(r, copie)); } return res; })
      .catch(() => caches.match(r, { ignoreSearch:true }).then(x => x || (r.mode === 'navigate' ? caches.match('./index.html') : undefined)).then(x => x || Response.error())));
    return;
  }
  // Bibliothèque Supabase et polices : cache d'abord (fichiers versionnés qui ne changent pas)
  if (EXTERNES.test(r.url)) {
    e.respondWith(caches.match(r).then(x => x || fetch(r).then(res => { if (res.ok || res.type === 'opaque') { const copie = res.clone(); caches.open(VERSION).then(c => c.put(r, copie)); } return res; })));
  }
  // Tout le reste (API Supabase, temps réel, e-mails) : jamais mis en cache
});
