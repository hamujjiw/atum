/**
 * Penjaga respons aset statis yang hilang di Cloudflare Workers.
 * Berkas yang ada di `dist/` serta navigasi SPA (`Sec-Fetch-Mode: navigate`) tetap dilayani langsung
 * oleh Cloudflare static assets (`not_found_handling: "single-page-application"`) tanpa memanggil
 * Worker ini. Permintaan non-navigasi ke `/assets/*` yang sudah terhapus pasca-deploy dibalas `404`
 * `no-store` agar tidak dibalas `200 text/html` dengan header `immutable` satu tahun.
 */
const NOT_FOUND_HEADERS = {
  'Cache-Control': 'no-store',
  'Content-Type': 'text/plain; charset=utf-8',
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    if (url.pathname.startsWith('/assets/')) {
      return new Response('Not found', { status: 404, headers: NOT_FOUND_HEADERS })
    }
    const accept = request.headers.get('accept') ?? ''
    const lastSegment = url.pathname.split('/').pop() ?? ''
    if (
      (request.method === 'GET' || request.method === 'HEAD') &&
      accept.includes('text/html') &&
      !lastSegment.includes('.')
    ) {
      return env.ASSETS.fetch(new Request(new URL('/index.html', url), request))
    }
    return new Response('Not found', { status: 404, headers: NOT_FOUND_HEADERS })
  },
}
