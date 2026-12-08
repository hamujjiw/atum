/** Alamat kontak resmi atum, juga tujuan saran cadangan. */
export const CONTACT_EMAIL = 'halo@atum.pet'
export const FEEDBACK_EMAIL = CONTACT_EMAIL

/** Akun media sosial resmi atum. */
export const SOCIAL_HANDLE = '@atum.pet'
export const SOCIAL_LINKS = {
  instagram: 'https://www.instagram.com/atum.pet/',
  tiktok: 'https://www.tiktok.com/@atum.pet',
} as const
export type SocialKey = keyof typeof SOCIAL_LINKS
export const FEEDBACK_MAX = 1000

/** Tautan email cadangan kalau saran gagal terkirim lewat aplikasi. */
export function feedbackMailto(note: string, subject: string, version: string) {
  const body = `${note.trim().slice(0, FEEDBACK_MAX)}\n\natum ${version}`.replace(/\r?\n/g, '\r\n')
  return `mailto:${FEEDBACK_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}

/** Ajakan saran muncul sekali, setelah atum dibuka di sekian hari berbeda dan pengguna sudah pernah belajar. */
export const FEEDBACK_ASK_DAYS = 3

export interface FeedbackAskState {
  /** Tanggal lokal hari-hari atum dibuka, paling banyak `FEEDBACK_ASK_DAYS`. */
  days?: string[]
  /** Waktu ajakan ditampilkan; sesudah terisi ajakan tidak pernah muncul lagi. */
  askedAt?: number
}

/** Mencatat hari ini sebagai hari buka. Mengembalikan null kalau tidak ada yang berubah. */
export function noteFeedbackDay(
  value: FeedbackAskState | undefined,
  today: string,
): FeedbackAskState | null {
  const days = Array.isArray(value?.days) ? value.days.filter((d) => typeof d === 'string') : []
  if (value?.askedAt || days.includes(today) || days.length >= FEEDBACK_ASK_DAYS) return null
  return { ...value, days: [...days, today] }
}

export function feedbackAskDue(value: FeedbackAskState | undefined, learned: boolean): boolean {
  return (
    learned &&
    !value?.askedAt &&
    Array.isArray(value?.days) &&
    new Set(value.days).size >= FEEDBACK_ASK_DAYS
  )
}
