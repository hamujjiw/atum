/** Pilihan tampilan yang hanya berlaku di perangkat ini (tidak ikut akun), misalnya segmen tab Ulangan. */
export interface DevicePrefs {
  reviewSegment: 'ulangan' | 'pola' | 'ujian'
  /** Admin: semua kana, kanji, dan kata tampil sudah dipelajari (hanya tampilan, tidak disimpan ke akun). */
  adminAllLearned: boolean
}

const KEY = 'atum:prefs'
let memory: Partial<DevicePrefs> = {}
const DEFAULTS: DevicePrefs = { reviewSegment: 'ulangan', adminAllLearned: true }

function readAll(): Partial<DevicePrefs> {
  try {
    const raw = window.localStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as Partial<DevicePrefs>) : {}
  } catch {
    return {}
  }
}

const listeners = new Set<() => void>()

export const prefService = {
  /** Semua pemakai pilihan yang sama ikut berubah, misalnya bar tab saat saklar admin di Pengaturan diubah. */
  subscribe(listener: () => void) {
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  },
  get<K extends keyof DevicePrefs>(key: K): DevicePrefs[K] {
    return memory[key] ?? readAll()[key] ?? DEFAULTS[key]
  },
  set<K extends keyof DevicePrefs>(key: K, value: DevicePrefs[K]) {
    try {
      window.localStorage.setItem(KEY, JSON.stringify({ ...readAll(), [key]: value }))
      memory = { ...memory }
      delete memory[key]
    } catch {
      // Penyimpanan diblokir (mode privat): pilihan berlaku sampai halaman ditutup.
      memory = { ...memory, [key]: value }
    }
    for (const listener of listeners) listener()
  },
  remove<K extends keyof DevicePrefs>(key: K) {
    try {
      const next = { ...readAll() }
      delete next[key]
      if (Object.keys(next).length === 0) window.localStorage.removeItem(KEY)
      else window.localStorage.setItem(KEY, JSON.stringify(next))
    } catch {
      // Penyimpanan diblokir (mode privat): cukup hapus salinan di memori.
    }
    memory = { ...memory }
    delete memory[key]
    for (const listener of listeners) listener()
  },
}
