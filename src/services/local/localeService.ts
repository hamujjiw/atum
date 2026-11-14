/** Bahasa antarmuka dan isi pelajaran. Disimpan per perangkat, terpisah dari progres, supaya bisa dipilih sebelum ada akun. */
export type Locale = 'id' | 'en'

/** Urutan tampil di pilihan bahasa: Inggris dulu, karena itu bahasa bawaan. */
export const LOCALES: readonly Locale[] = ['en', 'id']

const KEY = 'atum:lang'
/** Kunci progres lokal (lihat `store.ts`). Hanya dicek ada atau tidaknya. */
const PROGRESS_KEY = 'atum:v1'
const RESUME_KEY = 'atum:lang-resume'

const isLocale = (value: unknown): value is Locale => value === 'id' || value === 'en'

/** Bawaan bahasa Inggris. Pengguna lama (sudah ada progres tapi belum ada pilihan bahasa) tetap Indonesia dan itu disimpan sekali. */
function read(): Locale {
  try {
    const saved = window.localStorage.getItem(KEY)
    if (isLocale(saved)) return saved
    if (window.localStorage.getItem(PROGRESS_KEY) !== null) {
      window.localStorage.setItem(KEY, 'id')
      return 'id'
    }
    // Pengunjung baru: simpan juga, supaya progres yang tercatat sesudahnya tidak dikira pengguna lama.
    window.localStorage.setItem(KEY, 'en')
  } catch {
    // Penyimpanan diblokir: pakai bahasa Inggris.
  }
  return 'en'
}

/** Penanda titipan sebelum muat ulang, misalnya langkah perkenalan yang dilanjutkan. Dibaca sekali lalu dihapus. */
function takeResume(): string | null {
  try {
    const value = window.sessionStorage.getItem(RESUME_KEY)
    window.sessionStorage.removeItem(RESUME_KEY)
    return value
  } catch {
    return null
  }
}

const current = read()
const resume = takeResume()
if (typeof document !== 'undefined') document.documentElement.lang = current

export const localeService = {
  /** Bahasa yang dipakai sejak halaman dimuat. Teks dan konten dipilih sekali saat aplikasi dimulai. */
  locale: current,
  /** Penanda dari `set` sebelum halaman dimuat ulang, atau null. */
  resume,
  /** Simpan bahasa baru lalu muat ulang halaman supaya semua teks dan konten ikut berganti. */
  set(locale: Locale, resumeAt?: string) {
    if (locale === current) return
    try {
      window.localStorage.setItem(KEY, locale)
      if (resumeAt) window.sessionStorage.setItem(RESUME_KEY, resumeAt)
    } catch {
      return
    }
    window.location.reload()
  },
}
