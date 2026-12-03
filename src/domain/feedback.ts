/** Alamat kontak resmi atum, juga tujuan saran cadangan. */
export const CONTACT_EMAIL = 'halo@atum.pet'
export const FEEDBACK_EMAIL = CONTACT_EMAIL
export const FEEDBACK_MAX = 1000

/** Tautan email cadangan kalau saran gagal terkirim lewat aplikasi. */
export function feedbackMailto(note: string, subject: string, version: string) {
  const body = `${note.trim().slice(0, FEEDBACK_MAX)}\n\natum ${version}`.replace(/\r?\n/g, '\r\n')
  return `mailto:${FEEDBACK_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}
