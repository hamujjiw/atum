import type { KanaProgress } from './kanaGate'

export interface LessonProgress {
  completedAt: number | null
  bestAccuracy: number
  timesCompleted: number
  sessionsDone: number
  /** Ditandai selesai oleh migrasi dari kurikulum lama; hilang begitu pelajarannya dimainkan. */
  fromLegacy?: boolean
  /** XP dari sesi-sesi putaran yang sedang berjalan, untuk layar jari paw selesai. */
  xpEarned?: number
  cafePrepared?: true
  /** Surat Tegami: kapan pertama dibuka (meski belum selesai), waktu baca tercepat dan terakhir (ms), dan karakter per menit terbaik. */
  openedAt?: number
  readMsBest?: number
  readMsLast?: number
  cpmBest?: number
}

/** Satu percobaan ujian bermode ujian (simulasi N5): skor total dan per bagian. */
export interface ExamAttempt {
  /** Waktu selesai (ms), sekaligus kunci saat progres dua perangkat digabung. */
  at: number
  /** Set soal yang dipakai (dipakai bergiliran). */
  set: string
  /** Percobaan resmi menentukan kelulusan; latihan hanya dicatat. */
  official: boolean
  ratio: number
  passed: boolean
  sections: Record<string, { correct: number; total: number; skipped: number }>
}

export interface UnitProgress {
  status: 'inProgress' | 'completed'
  testScore?: number
  /** Ditandai selesai oleh migrasi dari kurikulum lama, bukan dikerjakan. */
  fromLegacy?: boolean
  /** Riwayat percobaan ujian bermode ujian, paling lama di depan (Rancangan Ujian bagian 6). */
  attempts?: ExamAttempt[]
}

export interface ProgressDoc {
  lessons: Record<string, LessonProgress>
  units: Record<string, UnitProgress>
  placement: { result: string; takenAt: number } | null
  kana?: KanaProgress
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
  'pencicip-kedai',
  'penunjuk-jalan',
  'penjaga-barang',
  'raja-konbini',
  'penjelajah-fukuoka',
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
  'lulus-simulasi-n5',
  'lulus-simulasi-n4',
  'lulus-simulasi-n3',
  'lulus-simulasi-n2',
] as const
export type BadgeId = (typeof BADGE_IDS)[number]

/**
 * Versi kurikulum, sama dengan `contentVersion` di content/stages.json. Versi 6 menyusun 16 unit dalam 8 tahap.
 * Versi 7 mengulang semua progres belajar dan tes penempatan (tes awal lama bisa menembus ke Unit 16),
 * jadi data dari versi sebelum 7 di-reset saat dimuat. Versi 8 menjadikan kota satu tingkat: isi Kota 1 lama
 * pindah ke Kota 2 tanpa reset, dan pengguna lama mendapat tiket kotanya (`shiftCities` di store). Versi 9 memecah
 * Unit 3, 4, 6, dan 8 Hiroshima jadi dua paw (`splitUnits` di store). Versi 10 menyusun ulang Fukuoka
 * (`remapFukuoka`), lalu versi 11 menyusun ulang Hiroshima jadi `h-u1` sampai `h-u18` (`remapHiroshima`).
 * Versi 12 (rilis N5, jalur Paw) memulai semua akun dari nol (`resetCurriculum` di store), jadi pemetaan versi 8
 * sampai 11 dihapus.
 */
export const CURRICULUM_VERSION = 13
/** Data dari versi sebelum ini diulang dari awal; versi sesudahnya dipindahkan tanpa kehilangan progres. */
export const RESET_BEFORE_VERSION = 12

export function emptyProgress(): ProgressDoc {
  return { lessons: {}, units: {}, placement: null, guestLessonUsed: false }
}
