// Permite jugar sin conexión. Primero intenta la red (así siempre se ve la última versión)
// y, si no hay conexión, usa la copia guardada.
const CACHE = 'gambeta-v11';
const ARCHIVOS = ['./', 'index.html', 'estilos.css', 'tema.js', 'motor.js', 'diccionario.js', 'niveles.js', 'glosario.js', 'camisetas.js', 'figuritas.js',
  'escena.js', 'musica.js', 'juego.js', 'manifest.webmanifest', 'icono.svg', 'icono-192.png', 'icono-512.png', 'fotos/abraham.jpg',
  'ilustraciones/boca-equipo.jpg', 'ilustraciones/diez.jpg', 'ilustraciones/diego.jpg', 'ilustraciones/campeones.jpg',
  'ilustraciones/fig-arbitro.jpg', 'ilustraciones/fig-arquero.jpg', 'ilustraciones/fig-barco.jpg', 'ilustraciones/fig-bombo.jpg', 'ilustraciones/fig-bombonera.jpg', 'ilustraciones/fig-caminito.jpg', 'ilustraciones/fig-campnou.jpg', 'ilustraciones/fig-chilena.jpg', 'ilustraciones/fig-copa.jpg', 'ilustraciones/fig-gambeta.jpg', 'ilustraciones/fig-hinchada.jpg', 'ilustraciones/fig-masia.jpg', 'ilustraciones/fig-mosaico.jpg', 'ilustraciones/fig-riachuelo.jpg', 'ilustraciones/fig-tango.jpg', 'ilustraciones/fig-tikitaka.jpg', 'ilustraciones/fig-tokio.jpg'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  const fuentes = url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  if (url.origin !== location.origin && !fuentes) return;
  e.respondWith(
    fetch(e.request).then(r => {
      if (r.ok || r.type === 'opaque') { const copia = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copia)); }
      return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
