/**
 * Latihan soal JLPT (Keputusan bagian 2, Latihan soal): set 10 soal tanpa waktu per level dan jenis, dengan penjelasan
 * setelah tiap soal. Tidak memberi XP, koban, lencana, atau SRS; riwayat ringannya di `progress.units[latsolUnit()]`
 * memakai bentuk percobaan simulasi (`attempts`, digabung menurut waktu selesai saat sinkron).
 */
import type { ExamQuestion } from './examMode'
import type { ExamAttempt, UnitProgress } from './progressModel'
import { seededRandom, shuffleIndexedChoices } from './shuffle'

export const LATSOL_TYPES = ['kosakata', 'tatabahasa', 'membaca', 'mendengar'] as const
export type LatsolType = (typeof LATSOL_TYPES)[number]
export const LATSOL_LEVELS = ['N5', 'N4', 'N3', 'N2'] as const
export type LatsolLevel = (typeof LATSOL_LEVELS)[number]

export const LATSOL_SET_SIZE = 10

export interface LatsolQuestion extends ExamQuestion {
  /** Bacaan kana kalimat ber-rumpang (opsional, untuk furigana akurat pada soal isi kosakata). */
  kana?: string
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

export const isLatsolLevel = (value: string | undefined): value is LatsolLevel =>
  (LATSOL_LEVELS as readonly string[]).includes(value ?? '')

export const latsolUnit = (level: LatsolLevel, type: LatsolType) =>
  `latsol-${level.toLowerCase()}-${type}`

/** Benih acak per level, jenis, dan akun agar urutan set antar pengguna berbeda tetapi tetap rolling penuh per akun. */
export const latsolSeed = (level: LatsolLevel, type: LatsolType, account?: string) =>
  account ? `${level}-${type}:${account}` : `${level}-${type}`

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

function shuffled<T>(list: readonly T[], seed: string): T[] {
  const random = seededRandom(seed)
  const copy = [...list]
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j]!, copy[i]!]
  }
  return copy
}

/**
 * Soal set ke-`number`: bank diacak tetap per putaran dan dibaca berurutan 10 per set, menyambung ke putaran
 * berikutnya, jadi seluruh bank terpakai sebelum soal mana pun muncul lagi dan tidak ada soal kembar dalam satu set.
 * Urutan pilihan tiap soal juga diacak secara deterministik supaya jawaban tidak condong ke posisi pertama.
 */
export function latsolSet<T extends { id: string }>(
  pool: readonly T[],
  number: number,
  seed = '',
): T[] {
  const size = Math.min(LATSOL_SET_SIZE, pool.length)
  const rounds = new Map<number, T[]>()
  const set: T[] = []
  for (let at = number * LATSOL_SET_SIZE; set.length < size; at += 1) {
    const round = Math.floor(at / pool.length)
    if (!rounds.has(round)) rounds.set(round, shuffled(pool, `${seed}:${round}`))
    const item = rounds.get(round)![at % pool.length]!
    if (!set.some((other) => other.id === item.id)) {
      if (
        'choices' in item &&
        Array.isArray(item.choices) &&
        'answer' in item &&
        typeof item.answer === 'number'
      ) {
        set.push(
          shuffleIndexedChoices(
            item as T & { choices: readonly string[]; answer: number; spoken?: boolean },
            seededRandom(`${seed}:${number}:${item.id}`),
          ),
        )
      } else {
        set.push(item)
      }
    }
  }
  return set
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
