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
  /** Jam server saat jawaban terakhir datang (`seen`) dan selisihnya dari jam perangkat waktu itu. */
  clock?: { seen: number; offset: number }
}

const CLOCK_SLACK_MS = 60_000

function read(): Saved | null {
  try {
    const saved = JSON.parse(window.localStorage.getItem(KEY) ?? 'null') as Saved | null
    const access = parseAccess(saved?.access)
    if (!access) return null
    const { seen, offset } = saved?.clock ?? {}
    const clock =
      Number.isFinite(seen) && Number.isFinite(offset)
        ? { seen: seen as number, offset: offset as number }
        : undefined
    return { uid: saved?.uid ?? null, access, ...(clock && { clock }) }
  } catch {
    return null
  }
}

let current = read()
/** Jam server terakhir; terpisah dari `current` supaya jawaban yang isinya sama tidak menggambar ulang layar. */
let latest = current?.clock
let guestAsked: Promise<void> | null = null
const listeners = new Set<() => void>()

/**
 * Waktu menurut server, dipakai semua tanggal paket. Dihitung dari jawaban server terakhir dan tidak pernah mundur dari
 * situ. Sebelum server pernah mengirim jamnya, waktu perangkat yang dipakai.
 */
export const serverNow = (): number =>
  latest ? Math.max(latest.seen, Date.now() + latest.offset) : Date.now()

export const accessStore = {
  get: () => current,
  /** `value` kosong berarti servernya belum punya fitur ini: simpanan yang ada dibiarkan. */
  put(uid: string | null, value: unknown) {
    const access = parseAccess(value)
    if (!access) return
    const seen = Date.parse(String((value as { now?: unknown }).now))
    const clock = Number.isFinite(seen) ? { seen, offset: seen - Date.now() } : latest
    const same =
      uid === current?.uid &&
      JSON.stringify(access) === JSON.stringify(current?.access) &&
      Math.abs((clock?.offset ?? 0) - (latest?.offset ?? 0)) < CLOCK_SLACK_MS
    const next: Saved = { uid, access, ...(clock && { clock }) }
    if (same && clock === latest) return
    try {
      window.localStorage.setItem(KEY, JSON.stringify(next))
    } catch {
      // Penyimpanan diblokir: hanya berlaku selama halaman ini terbuka.
    }
    if (same) {
      latest = clock
      return
    }
    current = next
    latest = clock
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
