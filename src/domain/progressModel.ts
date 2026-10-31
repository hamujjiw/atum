export interface LessonProgress {
  completedAt: number | null
  bestAccuracy: number
  timesCompleted: number
  sessionsDone: number
  /** XP dari sesi-sesi putaran yang sedang berjalan, untuk layar jari paw selesai. */
  xpEarned?: number
}

export interface UnitProgress {
  status: 'inProgress' | 'completed'
  testScore?: number
}

export interface ProgressDoc {
  lessons: Record<string, LessonProgress>
  units: Record<string, UnitProgress>
  placement: { result: string; takenAt: number } | null
  guestLessonUsed: boolean
  /** Akurasi sesi pelajaran terakhir. Di bawah 70%, sesi berikutnya menambah soal ulang. */
  lastAccuracy?: number
}

export const BADGE_IDS = [
  'langkah-pertama',
  'unit-pertama',
  'anak-kucing',
  'streak-7',
  'penakluk-kana',
  'siap-ke-jepang',
  'jago-waktu',
  'aktif-harian',
  'jago-cerita',
  'penjelajah',
  'ahli-bentuk-te',
  'pemimpi',
  'siap-n5',
  'warga-hiroshima',
  'warga-okayama',
] as const
export type BadgeId = (typeof BADGE_IDS)[number]

/**
 * Versi kurikulum, sama dengan `contentVersion` di content/stages.json. Versi 6 menyusun 16 unit dalam 8 tahap.
 * Versi 7 mengulang semua progres belajar dan tes penempatan (tes awal lama bisa menembus ke Unit 16),
 * jadi data dari versi sebelum 7 di-reset saat dimuat. Versi 8 menjadikan kota satu tingkat: isi Kota 1 lama
 * pindah ke Kota 2 tanpa reset, dan pengguna lama mendapat tiket kotanya (`shiftCities` di store).
 */
export const CURRICULUM_VERSION = 8
/** Data dari versi sebelum ini diulang dari awal; versi sesudahnya dipindahkan tanpa kehilangan progres. */
export const RESET_BEFORE_VERSION = 7

export function emptyProgress(): ProgressDoc {
  return { lessons: {}, units: {}, placement: null, guestLessonUsed: false }
}
