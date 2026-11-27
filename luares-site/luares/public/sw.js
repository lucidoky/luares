// Service worker mínimo: deixa o site instalável. Não guarda nada em cache, então sempre abre a versão mais nova.
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()))
self.addEventListener('fetch', () => {})
