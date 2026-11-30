// Service worker atum: aplikasi tetap bisa dibuka tanpa internet.
// - Halaman (navigasi): ambil dari jaringan dulu supaya selalu versi terbaru, pakai salinan index.html kalau offline.
// - Aset berhash di /assets/ (JS, CSS, gambar, font, paket suara): ambil dari cache dulu, karena namanya berubah
//   setiap isinya berubah.
// - Permintaan Range (klip suara yang diambil sebagian) dan semua permintaan ke domain lain (Supabase, analitik)
//   tidak disentuh.
const CACHE = 'atum-v1'
const SHELL = ['/', '/manifest.webmanifest', '/favicon.svg', '/icons/icon-192.png']

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(SHELL))
      .then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))),
      )
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET' || request.headers.has('range')) return
  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          // Hanya halaman aplikasi yang boleh menjadi salinan shell, bukan dokumen lisensi.
          if (response.ok && response.headers.get('content-type')?.includes('text/html')) {
            const copy = response.clone()
            caches.open(CACHE).then((cache) => cache.put('/', copy))
          }
          return response
        })
        .catch(() => caches.match('/').then((cached) => cached ?? Response.error())),
    )
    return
  }

  if (url.pathname.startsWith('/assets/') || url.pathname.startsWith('/icons/')) {
    event.respondWith(
      caches.match(request).then(
        (cached) =>
          cached ??
          fetch(request).then((response) => {
            if (response.ok && response.status === 200) {
              const copy = response.clone()
              caches.open(CACHE).then((cache) => cache.put(request, copy))
            }
            return response
          }),
      ),
    )
  }
})
