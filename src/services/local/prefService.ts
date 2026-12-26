/** Pilihan tampilan yang hanya berlaku di perangkat ini (tidak ikut akun), misalnya segmen tab Ulangan. */
export interface DevicePrefs {
  reviewSegment: 'ulangan' | 'pola' | 'ujian'
  /** Admin: semua kana, kanji, dan kata tampil sudah dipelajari (hanya tampilan, tidak disimpan ke akun). */
  adminAllLearned: boolean
  /** Tur tab yang sudah dilihat di perangkat ini, dipisah koma (lihat domain/tabTour). */
  toursSeen: string
  /** Tanggal ajakan pasang ke layar utama tampil di perangkat ini; kosong berarti belum pernah. */
  installIntroDay: string
  /** Soal latihan pola dan partikel yang baru muncul, dipisah garis tegak (lihat domain/patternPractice). */
  practiceSeen: string
  /** Pecahan latihan yang sudah pernah diselesaikan, dipisah garis tegak (lihat domain/practiceMarks). */
  practiceDone: string
}

const KEY = 'atum:prefs'
let memory: Partial<DevicePrefs> = {}
const DEFAULTS: DevicePrefs = {
  reviewSegment: 'ulangan',
  adminAllLearned: true,
  toursSeen: '',
  installIntroDay: '',
  practiceSeen: '',
  practiceDone: '',
}

const REVIEW_SEGMENTS = new Set<DevicePrefs['reviewSegment']>(['ulangan', 'pola', 'ujian'])

function validPref<K extends keyof DevicePrefs>(key: K, value: unknown): value is DevicePrefs[K] {
  if (key === 'adminAllLearned') return typeof value === 'boolean'
  if (
    key === 'toursSeen' ||
    key === 'installIntroDay' ||
    key === 'practiceSeen' ||
    key === 'practiceDone'
  )
    return typeof value === 'string'
  if (key === 'reviewSegment')
    return typeof value === 'string' && REVIEW_SEGMENTS.has(value as DevicePrefs['reviewSegment'])
  return false
}

function readAll(): Partial<DevicePrefs> {
  try {
    const raw = window.localStorage.getItem(KEY)
    if (!raw) return {}
    const parsed: unknown = JSON.parse(raw)
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? (parsed as Partial<DevicePrefs>)
      : {}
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
    if (validPref(key, memory[key])) return memory[key]
    const stored = readAll()[key]
    return validPref(key, stored) ? stored : DEFAULTS[key]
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
