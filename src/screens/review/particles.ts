import type { ParticleRow } from '@/domain/patternPractice'
import rows from '../../../content/partikel.json' with { type: 'json' }

export const particleRows: ParticleRow[] = rows

/** Nilai `?partikel=` untuk campuran semua partikel yang sudah dipelajari. */
export const ALL_PARTICLES = 'semua'

export const PARTICLES: { jp: string; use: { id: string; en: string } }[] = [
  { jp: 'は', use: { id: 'topik', en: 'topic' } },
  { jp: 'が', use: { id: 'subjek', en: 'subject' } },
  { jp: 'を', use: { id: 'objek', en: 'object' } },
  { jp: 'に', use: { id: 'waktu, tujuan', en: 'time, goal' } },
  { jp: 'で', use: { id: 'tempat, alat', en: 'place, tool' } },
  { jp: 'へ', use: { id: 'arah', en: 'direction' } },
  { jp: 'と', use: { id: 'dan, dengan', en: 'and, with' } },
  { jp: 'の', use: { id: 'milik', en: 'belongs to' } },
  { jp: 'から', use: { id: 'dari', en: 'from' } },
]
