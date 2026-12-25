/** Polling "langkah berikutnya" yang sudah ditutup; hasilnya tetap dibaca di Dashboard admin. */
export const POLL_SLUG = 'langkah-2026-12'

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
