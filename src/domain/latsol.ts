/**
 * Latihan soal JLPT (Keputusan bagian 2, Latihan soal): set 10 soal tanpa waktu per level dan jenis, dengan penjelasan
 * setelah tiap soal. Tidak memberi XP, koban, lencana, atau SRS; riwayat ringannya di `progress.units[latsolUnit()]`
 * memakai bentuk percobaan simulasi (`attempts`, digabung menurut waktu selesai saat sinkron).
 */
import type { ExamQuestion, SimulationLevel } from './examMode'
import type { ExamAttempt, UnitProgress } from './progressModel'

export const LATSOL_TYPES = ['kosakata', 'tatabahasa', 'membaca', 'mendengar'] as const
export type LatsolType = (typeof LATSOL_TYPES)[number]
export type LatsolLevel = SimulationLevel

export const LATSOL_SET_SIZE = 10

export interface LatsolQuestion extends ExamQuestion {
  /** Penjelasan singkat sesudah menjawab (diterjemahkan lewat content/i18n). */
  why: string
  /** Penjelasan bahasa Inggris dari content/i18n/en.json; ditampilkan bersama penjelasan Indonesia. */
  whyEn?: string
}

export interface LatsolContent {
  id: string
  level: LatsolLevel
  pools: Record<LatsolType, LatsolQuestion[]>
}

export const isLatsolType = (value: string | undefined): value is LatsolType =>
  (LATSOL_TYPES as readonly string[]).includes(value ?? '')

export const latsolUnit = (level: LatsolLevel, type: LatsolType) =>
  `latsol-${level.toLowerCase()}-${type}`

const SET_PREFIX = 's'

/**
 * Nomor set berikutnya: satu lebih dari set terbesar di riwayat. Riwayat dibatasi 20 percobaan, tetapi nomor terbesar
 * selalu ikut tersimpan, jadi urutannya terus maju.
 */
export function nextLatsolSet(unit: UnitProgress | undefined): number {
  const numbers = (unit?.attempts ?? [])
    .map((attempt) => Number(attempt.set.slice(SET_PREFIX.length)))
    .filter((value) => Number.isInteger(value) && value >= 0)
  return numbers.length ? Math.max(...numbers) + 1 : 0
}

/** Pengacak tetap dari benih, supaya set yang sama selalu berisi soal yang sama. */
function seeded(seed: string) {
  let h = 1779033703 ^ seed.length
  for (const char of seed) h = Math.imul(h ^ char.charCodeAt(0), 3432918353)
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507)
    h = Math.imul(h ^ (h >>> 13), 3266489909)
    return ((h ^= h >>> 16) >>> 0) / 4294967296
  }
}

function shuffled<T>(list: readonly T[], seed: string): T[] {
  const random = seeded(seed)
  const copy = [...list]
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j]!, copy[i]!]
  }
  return copy
}

/**
 * Soal set ke-`number`: bank diacak tetap per putaran lalu dipotong per 10, jadi tidak ada soal kembar dalam satu set
 * dan soal yang baru keluar tidak muncul lagi sampai seluruh bank terpakai.
 */
export function latsolSet<T extends { id: string }>(
  pool: readonly T[],
  number: number,
  seed = '',
): T[] {
  const perRound = Math.max(1, Math.floor(pool.length / LATSOL_SET_SIZE))
  const round = Math.floor(number / perRound)
  const slot = number % perRound
  return shuffled(pool, `${seed}:${round}`).slice(
    slot * LATSOL_SET_SIZE,
    (slot + 1) * LATSOL_SET_SIZE,
  )
}

export function latsolAttempt(
  number: number,
  type: LatsolType,
  correct: number,
  total: number,
  at: number,
): ExamAttempt {
  return {
    at,
    set: `${SET_PREFIX}${number}`,
    official: false,
    ratio: total ? correct / total : 0,
    passed: false,
    sections: { [type]: { correct, total, skipped: 0 } },
  }
}
