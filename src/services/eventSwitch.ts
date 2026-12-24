import type { AuthState } from './types'

/**
 * Tombol darurat event dari Dashboard admin. Ikut jawaban `sync_pull`, jadi tidak menambah permintaan. Disimpan di
 * perangkat supaya event yang dimatikan tidak muncul lagi saat aplikasi dibuka tanpa internet.
 */
const KEY = 'atum:event-jeda'

/** Akun yang eventnya sedang dimatikan; kosong berarti event jalan biasa. */
function read(): string {
  try {
    return window.localStorage.getItem(KEY) ?? ''
  } catch {
    return ''
  }
}

let pausedUid = read()
const listeners = new Set<() => void>()

export const eventSwitch = {
  /** Tamu tidak ikut sinkron, jadi eventnya selalu mengikuti kalender. */
  pausedFor: (auth: Pick<AuthState, 'uid'>): boolean => Boolean(auth.uid) && auth.uid === pausedUid,
  /** `value` selain boolean berarti servernya belum punya fitur ini. */
  put(uid: string, value: unknown) {
    if (typeof value !== 'boolean') return
    const next = value ? uid : ''
    if (next === pausedUid) return
    pausedUid = next
    try {
      if (next) window.localStorage.setItem(KEY, next)
      else window.localStorage.removeItem(KEY)
    } catch {
      // Penyimpanan diblokir: hanya berlaku selama halaman ini terbuka.
    }
    listeners.forEach((listener) => listener())
  },
  subscribe(listener: () => void) {
    listeners.add(listener)
    return () => void listeners.delete(listener)
  },
}
