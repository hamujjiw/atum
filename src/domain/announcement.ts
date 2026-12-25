/** Popup pengumuman dari Dashboard admin (keputusan pemilik, 22 Desember 2026). */
export const ANNOUNCEMENT_KINDS = [
  'info',
  'event',
  'promo',
  'penting',
  'polling',
  'terima-kasih',
] as const
export type AnnouncementKind = (typeof ANNOUNCEMENT_KINDS)[number]

export const ANNOUNCEMENT_AUDIENCES = [
  'semua',
  'kana',
  'lewat-paw-25',
  'baca-paket',
  'akun',
] as const
export type AnnouncementAudience = (typeof ANNOUNCEMENT_AUDIENCES)[number]

export const ANNOUNCEMENT_TITLE_MAX = 50
export const ANNOUNCEMENT_BODY_MAX = 160
export const ANNOUNCEMENT_CTA_MAX = 24
export const ANNOUNCEMENT_OPTIONS_MAX = 4

/** Tombol dengan tujuan ini menampilkan pengenalan paket lima halaman, bukan membuka rute. */
export const PLAN_INTRO_PATH = '/paket'

/** Judul di Riwayat; juga penanda popup paket di halaman Pengumuman live. */
export const PLAN_INTRO_TITLE = { id: 'Nanti ada paket berbayar', en: 'Paid plans are coming' }

/**
 * Tombol dengan tujuan ini menampilkan kabar fitur baru tiga halaman lalu membuka Balap Kucing. Alamatnya tetap rute
 * yang ada, jadi versi aplikasi lama menampilkannya sebagai pengumuman biasa.
 */
export const NEWS_INTRO_PATH = '/peringkat?kabar=desember'

/** Judul di Riwayat dan di versi aplikasi lama. */
export const NEWS_INTRO_TITLE = { id: 'Ada yang baru di Atum', en: 'What’s new in Atum' }

/**
 * Polling dengan tujuan ini menampilkan polling tanggal mulai paket empat halaman. Tanggalnya diambil dari pilihan
 * pollingnya, jadi versi aplikasi lama tetap bisa menjawab tanggalnya lewat popup polling biasa.
 */
export const DATE_POLL_PATH = '/beli?polling=mulai'

/** Judul di Riwayat dan di versi aplikasi lama. */
export const DATE_POLL_TITLE = { id: 'Enaknya paket mulai kapan?', en: 'When should plans start?' }

/** Pilihan paket di polling tanggal, sesuai urutan jawaban yang disimpan. */
export const DATE_POLL_PLANS = ['Maneki', 'Atum Pass', 'Gratis dulu'] as const

/** Awalan isian bebas dari popup paket di tabel saran, supaya bisa dipisahkan di Dashboard admin. */
export const PLAN_NOTE_PREFIX = '[Paket] '

export interface Bilingual {
  id: string
  en: string
}

export interface Announcement {
  id: string
  kind: AnnouncementKind
  title: Bilingual
  body: Bilingual
  cta: { label: Bilingual; path: string } | null
  options: Bilingual[] | null
}

const text = (value: unknown): value is Bilingual =>
  typeof value === 'object' &&
  value !== null &&
  typeof (value as Bilingual).id === 'string' &&
  typeof (value as Bilingual).en === 'string'

/** Isi dari server yang belum dikenal build ini (misalnya jenis baru) diabaikan, bukan ditampilkan setengah. */
export function parseAnnouncement(value: unknown): Announcement | null {
  if (typeof value !== 'object' || value === null) return null
  const raw = value as Partial<Announcement>
  if (typeof raw.id !== 'string' || !ANNOUNCEMENT_KINDS.includes(raw.kind!)) return null
  if (!text(raw.title) || !text(raw.body)) return null
  const cta =
    raw.cta && text(raw.cta.label) && /^\/(?!\/)/.test(raw.cta.path)
      ? { label: raw.cta.label, path: raw.cta.path }
      : null
  const options = Array.isArray(raw.options) && raw.options.every(text) ? raw.options : null
  if (raw.kind === 'polling' && (!options || options.length < 2)) return null
  return { id: raw.id, kind: raw.kind!, title: raw.title, body: raw.body, cta, options }
}

/** Jumlah kalimat: pengumuman paling banyak dua. */
export const sentenceCount = (value: string) =>
  value.split(/[.!?]+(?:\s|$)/).filter((part) => part.trim()).length
