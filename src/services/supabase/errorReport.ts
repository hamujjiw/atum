import { supabase } from './client'

type ClientErrorKind = 'error' | 'unhandledrejection' | 'preload' | 'sync'

const MAX_PER_SESSION = 10
const MAX_MESSAGE = 300
const EXTENSION_SCHEMES = new Set([
  'safari-extension:',
  'safari-web-extension:',
  'chrome-extension:',
  'moz-extension:',
])
let installed = false
let sentCount = 0
const seen = new Set<string>()

/**
 * Meringkas sumber `ErrorEvent` tanpa data pribadi, query string, maupun UUID ekstensi:
 * `same-origin:<berkas>[:baris:kolom]`, `third-party:<host>[:baris:kolom]`, `extension`, `masked`, `blob`, `data`, atau `unknown`.
 */
export function formatErrorSource(
  filename: string | undefined,
  lineno = 0,
  colno = 0,
  pageOrigin = typeof window !== 'undefined' ? window.location.origin : '',
): string {
  const line = Number.isInteger(lineno) && lineno > 0 ? lineno : 0
  const col = Number.isInteger(colno) && colno > 0 ? colno : 0
  const loc = line > 0 ? (col > 0 ? `:${line}:${col}` : `:${line}`) : ''
  const raw = typeof filename === 'string' ? filename.trim() : ''
  if (!raw) return `unknown${loc}`
  try {
    const url = new URL(raw, pageOrigin || undefined)
    if (EXTENSION_SCHEMES.has(url.protocol)) return 'extension'
    if (url.protocol === 'webkit-masked-url:') return 'masked'
    if (url.protocol === 'blob:' || url.protocol === 'data:') return url.protocol.slice(0, -1)
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return 'unknown'
    if (pageOrigin && url.origin === pageOrigin) {
      const base = (url.pathname.split('/').pop() || 'index').replace(/[^\w.-]/g, '').slice(0, 60)
      return `same-origin:${base || 'index'}${loc}`
    }
    const host = url.hostname.replace(/[^\w.-]/g, '').slice(0, 60)
    return host ? `third-party:${host}${loc}` : `unknown${loc}`
  } catch {
    return `unknown${loc}`
  }
}

/** Menggabungkan pesan error bersih dan tag sumber tanpa melebihi batas 300 karakter kolom `client_errors.message`. */
export function formatClientErrorMessage(rawMessage: unknown, source?: string): string {
  const body = String(rawMessage ?? '')
    .replace(/\s+/g, ' ')
    .trim()
  if (!body) return ''
  if (!source) return body.slice(0, MAX_MESSAGE)
  const suffix = ` [${source.slice(0, 120)}]`
  const room = Math.max(1, MAX_MESSAGE - suffix.length)
  return `${body.slice(0, room)}${suffix}`.slice(0, MAX_MESSAGE)
}

function sendClientError(kind: ClientErrorKind, rawMessage: unknown, source?: string) {
  if (!supabase || sentCount >= MAX_PER_SESSION) return
  const body = String(rawMessage ?? '')
    .replace(/\s+/g, ' ')
    .trim()
  if (!body) return
  const message = formatClientErrorMessage(body, source)
  const route = window.location.pathname.slice(0, 120)
  const dedupeKey = `${kind}|${route}|${body.slice(0, 80)}`
  if (seen.has(dedupeKey)) return
  seen.add(dedupeKey)
  sentCount += 1

  const client = supabase
  // Tamu tidak pernah dikirim ke server: hanya akun yang sedang masuk yang mencatat error.
  void client.auth
    .getSession()
    .then(({ data }) =>
      data.session
        ? client.from('client_errors').insert({
            kind,
            message,
            route,
            app_version: __APP_VERSION__.slice(0, 20),
          })
        : undefined,
    )
    .then(
      () => undefined,
      () => undefined,
    )
}

/** Mencatat kegagalan sinkronisasi cloud saat perangkat daring; tanpa data pribadi. */
export function reportSyncError(error: unknown) {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return
  const msg =
    error instanceof Error
      ? error.message
      : typeof error === 'object' && error !== null && 'message' in error
        ? String((error as { message: unknown }).message)
        : String(error ?? 'Sync failed')
  sendClientError('sync', msg)
}

/**
 * Pencatat error klien ringan tanpa data pribadi (hanya jenis, pesan singkat, pathname rute, dan versi).
 * Tidak mengirim user_id, email, query string, maupun sidik jari perangkat.
 */
export function installClientErrorReporting() {
  if (installed || !supabase) return
  installed = true

  window.addEventListener('error', (event) => {
    const msg = event.message || (event.error instanceof Error ? event.error.message : '')
    if (/^ResizeObserver loop\b/i.test(msg)) return
    sendClientError('error', msg, formatErrorSource(event.filename, event.lineno, event.colno))
  })

  window.addEventListener('unhandledrejection', (event) => {
    const reason = event.reason
    const msg = reason instanceof Error ? reason.message : typeof reason === 'string' ? reason : ''
    sendClientError('unhandledrejection', msg)
  })

  window.addEventListener('vite:preloadError', () => {
    sendClientError('preload', 'Vite preload error after deploy')
  })
}
