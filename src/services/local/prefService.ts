/** Pilihan tampilan yang hanya berlaku di perangkat ini (tidak ikut akun), misalnya segmen tab Ulangan. */
export interface DevicePrefs {
  reviewSegment: 'ulangan' | 'ujian'
  /** Admin: semua kana, kanji, dan kata tampil sudah dipelajari (hanya tampilan, tidak disimpan ke akun). */
  adminAllLearned: boolean
}

const KEY = 'atum:prefs'
const DEFAULTS: DevicePrefs = { reviewSegment: 'ulangan', adminAllLearned: true }

function readAll(): Partial<DevicePrefs> {
  try {
    const raw = window.localStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as Partial<DevicePrefs>) : {}
  } catch {
    return {}
  }
}

export const prefService = {
  get<K extends keyof DevicePrefs>(key: K): DevicePrefs[K] {
    return readAll()[key] ?? DEFAULTS[key]
  },
  set<K extends keyof DevicePrefs>(key: K, value: DevicePrefs[K]) {
    try {
      window.localStorage.setItem(KEY, JSON.stringify({ ...readAll(), [key]: value }))
    } catch {
      // Penyimpanan diblokir (mode privat): pilihan berlaku sampai halaman ditutup.
    }
  },
}
