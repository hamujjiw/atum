import { supabase } from './client'

type ClientErrorKind = 'error' | 'unhandledrejection' | 'preload' | 'sync'

const MAX_PER_SESSION = 10
let installed = false
let sentCount = 0
const seen = new Set<string>()

function sendClientError(kind: ClientErrorKind, rawMessage: unknown) {
  if (!supabase || sentCount >= MAX_PER_SESSION) return
  const message = String(rawMessage ?? '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 300)
  if (!message) return
  const route = window.location.pathname.slice(0, 120)
  const dedupeKey = `${kind}|${route}|${message.slice(0, 80)}`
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
    sendClientError('error', msg)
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
