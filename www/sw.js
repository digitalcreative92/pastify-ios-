const V = 'pastify-1796736369338';
const FILES = ["./Agenda.dc.html","./Agendada.dc.html","./Agendar.dc.html","./Ajustes.dc.html","./Asistencia.dc.html","./Bienvenida.dc.html","./Cumples.dc.html","./Editar.dc.html","./Equipo.dc.html","./Ficha.dc.html","./Informes.dc.html","./Inicio.dc.html","./Lista.dc.html","./Main.dc.html","./Nueva.dc.html","./Personas.dc.html","./Respaldo.dc.html","./Reuniones.dc.html","./apple-touch-icon.png","./assets/logo.png","./fonts/baloo-600.woff2","./fonts/baloo-700.woff2","./fonts/baloo-800.woff2","./fonts/nunito-latin-ext.woff2","./fonts/nunito-latin.woff2","./fonts.css","./icon-192.png","./icon-512.png","./index.html","./manifest.webmanifest","./support.js"];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(V).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== V).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || fetch(e.request)));
});
