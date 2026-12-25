import { parseAccess, type Access } from '@/domain/access'
import { supabase } from './supabase/client'

/**
 * Hak akses paket dan pengaturan kunci terakhir dari server. Disimpan di perangkat per akun, jadi pengguna yang sudah
 * bayar tidak terkunci saat offline. Terpisah dari data progres dan tidak pernah dikirim balik.
 */
const KEY = 'atum:akses'

interface Saved {
  uid: string | null
  access: Access
}

function read(): Saved | null {
  try {
    const saved = JSON.parse(window.localStorage.getItem(KEY) ?? 'null') as Saved | null
    const access = parseAccess(saved?.access)
    return access ? { uid: saved?.uid ?? null, access } : null
  } catch {
    return null
  }
}

let current = read()
let guestAsked: Promise<void> | null = null
const listeners = new Set<() => void>()

export const accessStore = {
  get: () => current,
  /** `value` kosong berarti servernya belum punya fitur ini: simpanan yang ada dibiarkan. */
  put(uid: string | null, value: unknown) {
    const access = parseAccess(value)
    if (!access) return
    const next = { uid, access }
    const text = JSON.stringify(next)
    if (text === JSON.stringify(current)) return
    current = next
    try {
      window.localStorage.setItem(KEY, text)
    } catch {
      // Penyimpanan diblokir: hanya berlaku selama halaman ini terbuka.
    }
    listeners.forEach((listener) => listener())
  },
  /**
   * Tamu tidak ikut sinkron, jadi pengaturan kuncinya ditanya sekali, hanya saat membuka materi di luar Paw gratis.
   * `again` menanyakannya ulang, untuk sisa slot di halaman beli.
   */
  askAsGuest(again = false): Promise<void> {
    if (again) guestAsked = null
    guestAsked ??= (async () => {
      const answer = await supabase?.rpc('access_public')
      accessStore.put(null, answer?.data)
    })().catch(() => undefined)
    return guestAsked
  },
  subscribe(listener: () => void) {
    listeners.add(listener)
    return () => void listeners.delete(listener)
  },
}
