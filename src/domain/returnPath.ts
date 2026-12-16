// eslint-disable-next-line no-control-regex
const UNSAFE_RETURN_PATH = /[\x00-\x1f\x7f\\]/
const RETURN_BASE = 'https://atum.invalid'

/** Memastikan tujuan kembali hanya berupa jalur relatif di dalam aplikasi ini. */
export function safeReturnPath(value: string | null | undefined, fallback = '/belajar'): string {
  if (
    typeof value !== 'string' ||
    !value.startsWith('/') ||
    value.startsWith('//') ||
    UNSAFE_RETURN_PATH.test(value)
  ) {
    return fallback
  }
  try {
    return new URL(value, RETURN_BASE).origin === RETURN_BASE ? value : fallback
  } catch {
    return fallback
  }
}

/**
 * Tujuan setelah masuk atau daftar dari `?dari=`. Hanya jalur di aplikasi ini; akun yang belum selesai kenalan dan
 * onboarding selalu lewat halaman awal (`RootRedirect`), karena beberapa tujuan seperti Buku Paw tidak dijaga
 * `RequireUser` dan bisa melewati pengenalan.
 */
export function afterSignInPath(from: string | null, onboarded: boolean): string {
  if (!onboarded) return '/'
  const safe = safeReturnPath(from, '/')
  return safe === '/belajar' ? '/' : safe
}
