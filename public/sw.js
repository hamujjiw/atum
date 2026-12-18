// Service worker atum: aplikasi tetap bisa dibuka tanpa internet.
// - Halaman (navigasi): ambil dari jaringan dulu supaya selalu versi terbaru, pakai salinan index.html kalau offline.
// - Aset masuk (PRECACHE, diisi plugin Vite saat build): di-precache saat install agar muat ulang luring kunjungan
//   pertama tidak macet di layar pembuka statis (.boot).
// - Aset berhash di /assets/: ambil dari cache dulu, karena namanya berubah setiap isinya berubah. Aset runtime
//   di luar PRECACHE disimpan di cache terpisah (atum-runtime-v1, dibatasi MAX_RUNTIME_ENTRIES) agar potongan
//   aktivitas luring tidak terhapus setiap deploy baru. Respons text/html (fallback SPA setelah deploy baru) tidak
//   pernah disimpan sebagai aset. Paket suara non-Range > 2 MB tidak disimpan ke cache karena klip satuan sudah
//   disimpan di atum-voice-clips-v1.
// - Berkas shell tanpa hash (/manifest.webmanifest, /favicon.svg, /icons/*): stale-while-revalidate agar pembaruan
//   tetap masuk tanpa menaikkan versi cache.
// - Permintaan Range dan semua permintaan ke domain lain (Supabase, analitik) tidak disentuh.
const CACHE = 'atum-v3'
const RUNTIME_CACHE = 'atum-runtime-v1'
const SHELL = ['/', '/manifest.webmanifest', '/favicon.svg', '/icons/icon-192.png']
// Diisi plugin atum-sw-precache di vite.config.ts saat build produksi; tetap valid JS di mode dev/tes.
const PRECACHE = []
const PINNED = new Set([...SHELL, ...PRECACHE])
const STATIC_SHELL = new Set(SHELL.filter((path) => path !== '/'))
const MAX_VOICE_PACK_BYTES = 2 * 1024 * 1024
const MAX_RUNTIME_ENTRIES = 160

const isHtml = (response) =>
  (response.headers.get('content-type') ?? '').toLowerCase().includes('text/html')
const isStaleAsset = (response) => response.status === 404 || isHtml(response)
const isVoicePack = (pathname) => /^\/assets\/voice-\d+[^/]*\.bin$/.test(pathname)
const isVoiceAsset = (pathname) =>
  isVoicePack(pathname) ||
  /^\/assets\/index[^/]*\.json$/.test(pathname) ||
  /^\/assets\/voice-index-[^/]+\.js$/.test(pathname)

function trimCache(cache) {
  if (typeof cache.keys !== 'function' || typeof cache.delete !== 'function') return
  return cache
    .keys()
    .then((requests) => {
      const runtime = requests.filter((req) => {
        try {
          return !PINNED.has(new URL(req.url).pathname)
        } catch {
          return true
        }
      })
      const excess = runtime.length - MAX_RUNTIME_ENTRIES
      if (excess <= 0) return
      return Promise.all(
        runtime.slice(0, excess).map((req) => cache.delete(req).catch(() => undefined)),
      )
    })
    .catch(() => undefined)
}

function safePut(event, key, response, { cacheName = CACHE, trim = false } = {}) {
  const work = caches
    .open(cacheName)
    .then((cache) => cache.put(key, response).then(() => (trim ? trimCache(cache) : undefined)))
    .catch(() => undefined)
  if (typeof event.waitUntil === 'function') event.waitUntil(work)
}

const isOptionalAsset = (path) => STATIC_SHELL.has(path) || path.endsWith('.woff2')

async function cacheRequired(cache, path, init) {
  const response = await fetch(path, init)
  if (!response.ok) throw new Error(`Precache gagal (${response.status}): ${path}`)
  if (path === '/' ? !isHtml(response) : isHtml(response)) {
    throw new Error(`Tipe respons precache tidak sesuai: ${path}`)
  }
  await cache.put(path, response)
}

async function shellMatchesPinned(response) {
  if (!response || !isHtml(response)) return false
  const body = await response.clone().text()
  const assets = [...body.matchAll(/\/assets\/[^"']+\.(?:js|css)/g)].map(([asset]) => asset)
  return assets.length > 0 && assets.every((asset) => PINNED.has(asset))
}

self.addEventListener('install', (event) => {
  const entries = [...PINNED]
  const required = entries.filter((path) => !isOptionalAsset(path))
  const requiredAssets = required.filter((path) => path !== '/')
  const requiredRoot = required.includes('/')
  const optional = entries.filter((path) => isOptionalAsset(path))
  event.waitUntil(
    caches
      .open(CACHE)
      .then(async (cache) => {
        // Unduh semua JS/CSS wajib lebih dulu sebelum menulis `'/'` agar kegagalan tengah jalan tidak
        // meninggalkan HTML baru tanpa potongan kode pasangannya.
        await Promise.all(requiredAssets.map((path) => cacheRequired(cache, path)))
        if (requiredRoot) await cacheRequired(cache, '/')
        await Promise.allSettled(
          optional.map((path) =>
            fetch(path)
              .then((response) => {
                if (!response.ok || isHtml(response)) return
                return cache.put(path, response).catch(() => undefined)
              })
              .catch(() => undefined),
          ),
        )
      })
      .then(() => self.skipWaiting())
      .catch(async (error) => {
        if (CACHE !== 'atum-v3' && typeof caches.delete === 'function') {
          await caches.delete(CACHE).catch(() => undefined)
        }
        throw error
      }),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter(
              (key) =>
                (/^atum-v\d+(?:-|$)/.test(key) && key !== CACHE) ||
                (/^atum-runtime-v\d+$/.test(key) && key !== RUNTIME_CACHE),
            )
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('message', (event) => {
  if (event.data?.type !== 'atum:repair-precache') return
  const port = event.ports?.[0]
  const work = (async () => {
    const cache = await caches.open(CACHE)
    const required = [...PINNED].filter((path) => !isOptionalAsset(path))
    const requiredAssets = required.filter((path) => path !== '/')
    await Promise.all(
      requiredAssets.map(async (path) => {
        const existing = await cache.match(path)
        if (!existing || isHtml(existing)) await cacheRequired(cache, path, { cache: 'no-cache' })
      }),
    )
    if (required.includes('/')) {
      const existingRoot = await cache.match('/')
      if (!(await shellMatchesPinned(existingRoot))) {
        const response = await fetch('/', { cache: 'no-cache' })
        if (!response.ok || !(await shellMatchesPinned(response))) {
          throw new Error('Shell / tidak selaras dengan precache aktif')
        }
        await cache.put('/', response)
      }
    }
    return { ok: true, cache: CACHE }
  })()
    .catch(() => ({ ok: false, cache: CACHE }))
    .then((result) => {
      port?.postMessage(result)
    })
  if (typeof event.waitUntil === 'function') event.waitUntil(work)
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
          // Hanya rute aplikasi SPA yang boleh menjadi salinan shell, bukan dokumen statis (mis. .html/.txt).
          const isAppRoute =
            url.pathname === '/' ||
            url.pathname === '/index.html' ||
            !url.pathname.split('/').pop().includes('.')
          if (response.ok && isHtml(response) && isAppRoute) safePut(event, '/', response.clone())
          return response
        })
        .catch(() =>
          caches.match('/', { cacheName: CACHE }).then((cached) => cached ?? Response.error()),
        ),
    )
    return
  }

  if (STATIC_SHELL.has(url.pathname) || url.pathname.startsWith('/icons/')) {
    event.respondWith(
      caches.match(request, { cacheName: CACHE }).then((cached) => {
        const refresh = fetch(request)
          .then((response) => {
            if (isHtml(response)) return Response.error()
            if (response.ok && response.status === 200) safePut(event, request, response.clone())
            return response
          })
          .catch(() => Response.error())
        if (cached && !isHtml(cached)) {
          if (typeof event.waitUntil === 'function') event.waitUntil(refresh)
          return cached
        }
        return refresh
      }),
    )
    return
  }

  if (url.pathname.startsWith('/assets/')) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached && !isHtml(cached)) return cached
        return fetch(request).then((response) => {
          if (isStaleAsset(response)) {
            if (isVoiceAsset(url.pathname) && event.clientId && self.clients?.get) {
              const notify = self.clients
                .get(event.clientId)
                .then((client) => client?.postMessage({ type: 'atum:stale-voice-asset' }))
                .catch(() => {})
              if (typeof event.waitUntil === 'function') event.waitUntil(notify)
            }
            return response.status === 404 ? response : Response.error()
          }
          if (response.ok && response.status === 200) {
            const lengthHeader = response.headers.get('content-length')
            const contentLength = lengthHeader ? Number(lengthHeader) : 0
            const skipLargeVoice = isVoicePack(url.pathname) && contentLength > MAX_VOICE_PACK_BYTES
            if (!skipLargeVoice) {
              const pinned = PINNED.has(url.pathname)
              safePut(event, request, response.clone(), {
                cacheName: pinned ? CACHE : RUNTIME_CACHE,
                trim: !pinned,
              })
            }
          }
          return response
        })
      }),
    )
  }
})
