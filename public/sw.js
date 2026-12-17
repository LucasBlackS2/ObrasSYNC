// Service worker mínimo: permite instalar o ObraSync como app (atalho) no Android, iOS e computador.
// Não guarda cache dos dados da obra; tudo continua vindo do servidor.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', () => {});
