export const FEEDBACK_EMAIL = 'hamuza.atum@gmail.com'
export const FEEDBACK_MAX = 1000

/** Tautan email berisi saran pengguna; dibuka di aplikasi email perangkat, tanpa server. */
export function feedbackMailto(note: string, subject: string, version: string) {
  const body = `${note.trim().slice(0, FEEDBACK_MAX)}\n\natum ${version}`.replace(/\r?\n/g, '\r\n')
  return `mailto:${FEEDBACK_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}
