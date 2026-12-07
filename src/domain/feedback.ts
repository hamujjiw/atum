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
