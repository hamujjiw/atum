/**
 * Memeriksa apakah penyimpanan lokal pada origin saat ini masih menyimpan progres tamu yang belum tertaut
 * ke akun cloud (`auth.status === 'guest'` dengan `user` terisi). Bila ya, jangan paksa pindah origin
 * dari host bertitik belakang agar progres tamu tersebut tidak terputus sebelum mereka masuk/menautkan akun.
 */
export function hasUnsyncedGuestProgress(rawState: string | null | undefined): boolean {
  if (!rawState) return false
  try {
    const parsed = JSON.parse(rawState) as { auth?: { status?: unknown }; user?: unknown } | null
    return Boolean(parsed && parsed.auth?.status === 'guest' && parsed.user)
  } catch {
    return false
  }
}

/**
 * Menghapus titik belakang FQDN pada hostname (misalnya `atum.pet.` -> `atum.pet` atau
 * `dashboard.atum.pet.` -> `dashboard.atum.pet`) agar browser tidak memperlakukannya sebagai
 * origin terpisah yang memecah localStorage, sesi akun, dan callback OAuth.
 */
export function stripTrailingDotUrl(href: string): string | null {
  try {
    const url = new URL(href)
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null
    if (!url.hostname.endsWith('.')) return null
    const cleanHost = url.hostname.replace(/\.+$/, '')
    if (!cleanHost) return null
    url.hostname = cleanHost
    return url.href === href ? null : url.href
  } catch {
    return null
  }
}
