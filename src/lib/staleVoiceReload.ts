const ACTIVE_EXACT_OR_CHILD = [
  '/persiapan-kana/belajar',
  '/persiapan-kana/tes',
  '/persiapan-kana/bertitik',
  '/tes',
  '/ulangan/sesi',
  '/ulangan/kilat',
  '/ulangan/pola',
  '/ujian/rumah',
  '/ngobrol',
  '/latihan-kata',
]

const ACTIVE_PREFIXES = [
  '/pelajaran/',
  '/ulangan-unit/',
  '/ujian-tahap/',
  '/ujian-jlpt/',
  '/ujian/simulasi-',
  '/ujian/contoh',
  '/ujian/latsol/',
  '/ujian/latihan/',
  '/lompat-tahap/',
  '/tiket/',
  '/surat/',
  '/cerita/',
  '/pelajari-kana/',
  '/latihan-kana/',
  '/kana/kilat/',
]

let pendingReload: (() => void) | null = null

const optionalErrors = new WeakSet<object>()

/**
 * Memuat potongan kode pelengkap yang bisa diminta sesudah pengguna mulai menjawab. Kalau berkasnya sudah terhapus
 * oleh deploy baru, muat ulangnya menunggu sampai sesi selesai supaya jawabannya tidak hilang; pemanggil wajib tetap
 * jalan tanpa potongan itu.
 */
export async function optionalChunk<T>(load: () => Promise<T>): Promise<T> {
  try {
    return await load()
  } catch (error) {
    if (typeof error === 'object' && error) optionalErrors.add(error)
    throw error
  }
}

/** Muat ulang untuk potongan kode yang gagal dimuat (`vite:preloadError`). */
export function reloadForMissingChunk(error: unknown, pathname: () => string, reload: () => void) {
  // Event-nya terkirim sebelum pemanggil menerima errornya, jadi tandanya baru bisa dibaca sesudah itu.
  setTimeout(() => {
    if (typeof error === 'object' && error && optionalErrors.has(error))
      scheduleStaleVoiceReload(pathname(), reload)
    else reload()
  })
}

/** True saat pengguna berada di sesi pelajaran, ujian, cerita, atau obrolan yang jawabannya belum tersimpan. */
export function isActiveAttemptPath(pathname: string): boolean {
  return (
    ACTIVE_PREFIXES.some((prefix) => pathname.startsWith(prefix)) ||
    ACTIVE_EXACT_OR_CHILD.some((base) => pathname === base || pathname.startsWith(`${base}/`))
  )
}

/** Muat ulang segera bila di layar aman; tunda sampai keluar sesi jika pengguna sedang mengerjakan soal. */
export function scheduleStaleVoiceReload(pathname: string, reload: () => void): boolean {
  if (isActiveAttemptPath(pathname)) {
    pendingReload = reload
    return false
  }
  pendingReload = null
  reload()
  return true
}

/** Jalankan muat ulang tertunda begitu pengguna berpindah ke rute yang aman. */
export function flushStaleVoiceReload(pathname: string): boolean {
  if (!pendingReload || isActiveAttemptPath(pathname)) return false
  const reload = pendingReload
  pendingReload = null
  reload()
  return true
}
