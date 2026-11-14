export interface LessonProgress {
  completedAt: number | null
  bestAccuracy: number
  timesCompleted: number
  sessionsDone: number
  /** XP dari sesi-sesi putaran yang sedang berjalan, untuk layar jari paw selesai. */
  xpEarned?: number
  /** Surat Tegami: kapan pertama dibuka (meski belum selesai), waktu baca tercepat dan terakhir (ms), dan karakter per menit terbaik. */
  openedAt?: number
  readMsBest?: number
  readMsLast?: number
  cpmBest?: number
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
  'streak-7',
  'penakluk-kana',
  'siap-ke-jepang',
  'pemburu-harga',
  'teman-baru',
  'jago-katakana',
  'jago-waktu',
  'suka-jalan',
  'aktif-harian',
  'jago-cerita',
  'jago-hitung',
  'penjelajah',
  'ahli-bentuk-te',
  'pemimpi',
  'siap-n5',
  'warga-hiroshima',
  'warga-okayama',
  'santai-okayama',
  'perencana',
  'si-tekun',
  'kabar-angin',
  'tahan-banting',
  'tuan-rumah',
  'tamat-okayama',
  'warga-kobe',
  'tetangga-baik',
  'sehat-selalu',
  'pendaki-rokko',
  'warta-lingkungan',
  'warga-siaga',
  'akrab-kobe',
  'tamat-kobe',
] as const
export type BadgeId = (typeof BADGE_IDS)[number]

/**
 * Versi kurikulum, sama dengan `contentVersion` di content/stages.json. Versi 6 menyusun 16 unit dalam 8 tahap.
 * Versi 7 mengulang semua progres belajar dan tes penempatan (tes awal lama bisa menembus ke Unit 16),
 * jadi data dari versi sebelum 7 di-reset saat dimuat. Versi 8 menjadikan kota satu tingkat: isi Kota 1 lama
 * pindah ke Kota 2 tanpa reset, dan pengguna lama mendapat tiket kotanya (`shiftCities` di store). Versi 9 memecah
 * Unit 3, 4, 6, dan 8 Hiroshima jadi dua paw dan menyusun Hiroshima jadi 9 tahap (`splitUnits` di store).
 */
export const CURRICULUM_VERSION = 9
/** Data dari versi sebelum ini diulang dari awal; versi sesudahnya dipindahkan tanpa kehilangan progres. */
export const RESET_BEFORE_VERSION = 7

export function emptyProgress(): ProgressDoc {
  return { lessons: {}, units: {}, placement: null, guestLessonUsed: false }
}
