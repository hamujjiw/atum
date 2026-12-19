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
