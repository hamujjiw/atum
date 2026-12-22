/**
 * Penanda platform native satu pintu untuk lapisan layanan (`src/services/`).
 * Pada build web produksi (`mode !== 'mobile'`), semua cabang mobile dihapus saat bundel
 * sehingga muatan awal web (`check:load`) tidak bertambah satu byte pun.
 */

export type NativePlatform = 'android' | 'ios' | 'web'

interface CapacitorGlobal {
  isNativePlatform?: () => boolean
  getPlatform?: () => string
}

function capacitorGlobal(): CapacitorGlobal | null {
  if (typeof window === 'undefined') return null
  return (window as unknown as { Capacitor?: CapacitorGlobal }).Capacitor ?? null
}

/**
 * True hanya pada build mobile (`vite build --mode mobile`). Dibaca saat modul dimuat, jadi `?.` wajib:
 * di Node (tes Playwright) `import.meta.env` tidak ada. Vite tetap mengganti `import.meta.env?.MODE` saat build.
 */
export const isMobileBuild: boolean = import.meta.env?.MODE === 'mobile'

/** True saat aplikasi berjalan di dalam shell native Capacitor (Android atau iOS). */
export function isNativeApp(): boolean {
  if (import.meta.env.MODE !== 'mobile') return false
  return Boolean(capacitorGlobal()?.isNativePlatform?.())
}

export function nativePlatform(): NativePlatform {
  if (import.meta.env.MODE !== 'mobile') return 'web'
  const platform = capacitorGlobal()?.getPlatform?.()
  if (platform === 'android' || platform === 'ios') return platform
  return 'web'
}

function trimOrigin(origin: string | undefined): string {
  return origin ? origin.replace(/\/+$/, '') : ''
}

/**
 * Mengarahkan aset besar (paket suara `voice-*.bin` dan PDF Buku Paw) ke `https://atum.pet`
 * pada build mobile agar bundel app tetap ramping tanpa mengubah jalur relatif di web.
 */
export function remoteAssetUrl(path: string, kind: 'voice' | 'asset' = 'asset'): string {
  if (import.meta.env.MODE !== 'mobile' || !path.startsWith('/')) return path
  const rawOrigin =
    kind === 'voice'
      ? (import.meta.env.VITE_VOICE_ORIGIN ?? import.meta.env.VITE_ASSET_ORIGIN)
      : import.meta.env.VITE_ASSET_ORIGIN
  const origin = trimOrigin(rawOrigin)
  return origin ? `${origin}${path}` : path
}

/** Asal URL publik untuk tautan email konfirmasi dan atur ulang kata sandi. */
export function publicAppOrigin(): string {
  if (import.meta.env.MODE === 'mobile') {
    const configured = trimOrigin(import.meta.env.VITE_PUBLIC_ORIGIN)
    if (configured) return configured
    return 'https://atum.pet'
  }
  return window.location.origin
}

/** Sign in with Apple di iOS disiapkan di balik penanda lingkungan sampai akun Apple Developer aktif. */
export function isAppleSignInEnabled(): boolean {
  return (
    import.meta.env.MODE === 'mobile' &&
    import.meta.env.VITE_APPLE_SIGN_IN === '1' &&
    nativePlatform() === 'ios'
  )
}
