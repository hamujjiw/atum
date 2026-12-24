import { pageTitles } from '@/strings/pageMeta'

/** Bahasa antarmuka dan isi pelajaran. Disimpan per perangkat, terpisah dari progres, supaya bisa dipilih sebelum ada akun. */
export type Locale = 'id' | 'en'

/** Urutan tampil di pilihan bahasa: Inggris dulu, karena itu bahasa bawaan. */
export const LOCALES: readonly Locale[] = ['en', 'id']

const KEY = 'atum:lang'
/** Kunci progres lokal (lihat `store.ts`). Hanya dicek ada atau tidaknya. */
const PROGRESS_KEY = 'atum:v1'
const RESUME_KEY = 'atum:lang-resume'

const isLocale = (value: unknown): value is Locale => value === 'id' || value === 'en'

/** Rute publik yang dibuka dari QR buku berbahasa Indonesia: jangan otomatis mengunci `atum:lang` ke Inggris. */
const isIndonesianBookRoute = (): boolean =>
  typeof window !== 'undefined' && window.location.pathname.startsWith('/dengar/')

/** Halaman publik yang judul dan deskripsinya di mesin pencari berbahasa Indonesia (`src/strings/pageMeta.ts`). */
const isIndonesianLanding = (): boolean =>
  typeof window !== 'undefined' && pageTitles[window.location.pathname] !== undefined

/** Bawaan bahasa Inggris. Pengguna lama (sudah ada progres tapi belum ada pilihan bahasa) tetap Indonesia dan itu disimpan sekali. */
function read(): { locale: Locale; explicit: Locale | null } {
  try {
    const saved = window.localStorage.getItem(KEY)
    if (isLocale(saved)) return { locale: saved, explicit: saved }
    if (window.localStorage.getItem(PROGRESS_KEY) !== null) {
      window.localStorage.setItem(KEY, 'id')
      return { locale: 'id', explicit: 'id' }
    }
    // Datang langsung ke halaman publik, misalnya dari hasil pencarian: Indonesia tanpa mengunci pilihan.
    if (isIndonesianLanding()) return { locale: 'id', explicit: null }
    // Pengunjung baru: simpan juga, supaya progres yang tercatat sesudahnya tidak dikira pengguna lama.
    // Khusus rute publik /dengar/* dari QR buku Indonesia, biarkan kosong agar kunjungan ulang tetap berbahasa Indonesia.
    if (!isIndonesianBookRoute()) {
      window.localStorage.setItem(KEY, 'en')
    }
  } catch {
    // Penyimpanan diblokir: pakai bahasa Inggris.
  }
  return { locale: 'en', explicit: null }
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

const initial = read()
const current = initial.locale
const resume = takeResume()
if (typeof document !== 'undefined') document.documentElement.lang = current

export const localeService = {
  /** Bahasa yang dipakai sejak halaman dimuat. Teks dan konten dipilih sekali saat aplikasi dimulai. */
  locale: current,
  /** Bahasa yang sudah dipilih pengguna di aplikasi (atau hasil migrasi pengguna lama), atau null untuk pengunjung baru. */
  explicitLocale: initial.explicit,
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
