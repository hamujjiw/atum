/** Polling sekali isi "langkah berikutnya" (keputusan pemilik, 20 Desember 2026). */
export const POLL_SLUG = 'langkah-2026-12'
/** Koban untuk jawaban yang diterima server, sekali per akun, di luar batas harian. */
export const POLL_KOBAN = 50

export const POLL_FEATURES = [
  'ngobrol',
  'pelafalan',
  'n2',
  'latsol',
  'belum-tahu',
  'lainnya',
] as const
export type PollFeature = (typeof POLL_FEATURES)[number]
export const POLL_PRICES = ['lt25', '25-50', '50-75', 'gt75', 'gratis'] as const
export type PollPrice = (typeof POLL_PRICES)[number]
export const POLL_CHAT = ['harian', 'mingguan', 'sesekali', 'tidak'] as const
export type PollChat = (typeof POLL_CHAT)[number]
/** `Kana`: belum memegang lencana `penakluk-kana` (mayoritas pengguna, keputusan pemilik 20 Desember 2026). */
export const POLL_LEVELS = ['Kana', 'N5', 'N4', 'N3', 'N2'] as const
export type PollLevel = (typeof POLL_LEVELS)[number]

export const POLL_OTHER_MAX = 120
export const POLL_NOTE_MAX = 500

export interface PollAnswer {
  feature: PollFeature
  featureOther: string
  price: PollPrice
  chat: PollChat
  note: string
  level: PollLevel
  lastPaw: string | null
  streak: number
}

/** Level JLPT dari nomor Paw (sama dengan dasbor admin: 1–36 N5, 37–84 N4, 85–168 N3, sisanya N2). */
export function pawLevel(pawId: string | null): PollLevel {
  const num = Number(pawId?.replace(/^paw-/, '') ?? 1)
  if (!Number.isFinite(num) || num <= 36) return 'N5'
  if (num <= 84) return 'N4'
  return num <= 168 ? 'N3' : 'N2'
}
