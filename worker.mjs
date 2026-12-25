import { bookOf, checkBook, isFreeBook } from './pdfGuard.mjs'

/**
 * Penjaga respons aset statis yang hilang di Cloudflare Workers.
 * Berkas yang ada di `dist/` serta navigasi SPA (`Sec-Fetch-Mode: navigate`) tetap dilayani langsung
 * oleh Cloudflare static assets (`not_found_handling: "single-page-application"`) tanpa memanggil
 * Worker ini (agar kuota invocation Worker tidak terpakai untuk aset statis; kanonikalisasi HTTP penuh
 * untuk aset/PDF ditangani Redirect Rule Cloudflare, sedangkan Worker ini mengamankan permintaan yang
 * masuk ke fallback Worker dan `index.html`/`main.tsx` mengalihkan navigasi browser). Permintaan
 * non-navigasi ke `/assets/*` yang sudah terhapus pasca-deploy dibalas `404` `no-store` agar tidak
 * dibalas `200 text/html` dengan header `immutable` satu tahun.
 */
const NOT_FOUND_HEADERS = {
  'Cache-Control': 'no-store',
  'Content-Type': 'text/plain; charset=utf-8',
  'X-Content-Type-Options': 'nosniff',
}

const notFound = (request) =>
  new Response(request.method === 'HEAD' ? null : 'Not found', {
    status: 404,
    headers: NOT_FOUND_HEADERS,
  })

/** Alamat dan kunci publik Supabase, ditulis `npm run build` ke dist (vite.config.ts). Kosong berarti tanpa akun. */
let accountServer
async function serverOf(url, env) {
  if (accountServer === undefined) {
    const response = await env.ASSETS.fetch(new Request(new URL('/akses.json', url)))
    const isJson = (response.headers.get('content-type') ?? '').includes('json')
    accountServer = response.ok && isJson ? await response.json() : null
  }
  return accountServer
}

const refused = (request, status, text) =>
  new Response(request.method === 'HEAD' ? null : text, { status, headers: NOT_FOUND_HEADERS })

/** PDF buku: yang gratis dilayani langsung, sisanya sesudah hak akses akunnya diperiksa ke server. */
async function serveBook(request, url, env) {
  const book = bookOf(url.pathname)
  if (!book || (request.method !== 'GET' && request.method !== 'HEAD')) return notFound(request)
  const result = await checkBook(request, book, await serverOf(url, env))
  if (result === 'locked') return refused(request, 403, 'Locked')
  if (result === 'unavailable') return refused(request, 503, 'Unavailable')
  const response = await env.ASSETS.fetch(request)
  // Buku yang belum terbit dijawab halaman aplikasi oleh hosting, bukan PDF.
  if ((response.headers.get('content-type') ?? '').includes('html')) return notFound(request)
  if (isFreeBook(book)) return response
  const headers = new Headers(response.headers)
  headers.set('Cache-Control', 'private, no-store')
  return new Response(response.body, { status: response.status, headers })
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    if (url.hostname.endsWith('.')) {
      const cleanHost = url.hostname.replace(/\.+$/, '')
      if (cleanHost) {
        url.hostname = cleanHost
        const status = request.method === 'GET' || request.method === 'HEAD' ? 301 : 308
        return Response.redirect(url.toString(), status)
      }
    }
    if (/^\/buku(-jft)?\//.test(url.pathname)) return serveBook(request, url, env)
    if (url.pathname.startsWith('/assets/')) {
      return notFound(request)
    }
    const accept = request.headers.get('accept') ?? ''
    const lastSegment = url.pathname.split('/').pop() ?? ''
    if (
      (request.method === 'GET' || request.method === 'HEAD') &&
      accept.includes('text/html') &&
      !lastSegment.includes('.')
    ) {
      // Minta `/` (bukan `/index.html`) karena html_handling bawaan Cloudflare mengalihkan `/index.html` dengan 307 ke `/`.
      return env.ASSETS.fetch(new Request(new URL('/', url), request))
    }
    return notFound(request)
  },
}
