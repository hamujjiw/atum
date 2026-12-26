import { canBrowsePaw, type AccessCheck } from './access'
import type { Question } from './content'
import { pawEvidence } from './paw01'
import { shuffle } from './shuffle'
import type { SrsDoc } from '@/services/types'

export const PRACTICE_SIZE = 10
/** Soal ketik paling banyak per sesi, supaya sesi tetap ringan. */
const MAX_TYPED = 3
/** Di latihan satu partikel, sisanya soal pembanding supaya jawabannya tidak selalu sama. */
const CONTRAST = 4
/** Partikel dilatih sendiri kalau soalnya sudah segini. */
const MIN_PARTICLE_ROWS = 5
const SEEN_LIMIT = 300

type Text = { id: string; en: string }

export interface PracticeEntry {
  /** `<group>:<kunci soal>`, unik lintas Paw. */
  id: string
  /** Pola (`paw-08:part`) atau partikel. */
  group: string
  type: Question['type']
  /** Kalimat Jepangnya, supaya satu kalimat tidak muncul dua kali dalam satu sesi. */
  sentence: string
}

export interface ParticleRow {
  paw: string
  particle: string
  before: string
  after: string
  wrong: string[]
  meaning: Text
}

export interface ParticleEntry extends PracticeEntry {
  row: ParticleRow
}

/** Soal yang baru saja dilatih di perangkat ini, dari yang paling lama ke yang paling baru. */
export const parseSeen = (value: string): string[] => (value ? value.split('|') : [])
export const addSeen = (value: string, ids: readonly string[]): string => {
  const fresh = new Set(ids)
  return [...parseSeen(value).filter((id) => !fresh.has(id)), ...ids].slice(-SEEN_LIMIT).join('|')
}

/** Kelompok yang paling lama tidak dilatih didahulukan; yang belum pernah diurutkan acak. */
export function restedGroups(groups: readonly string[], seen: readonly string[]): string[] {
  const last = (group: string) =>
    seen.reduce((found, id, index) => (id.startsWith(`${group}:`) ? index : found), -1)
  return shuffle([...new Set(groups)])
    .map((group) => ({ group, at: last(group) }))
    .sort((a, b) => a.at - b.at)
    .map(({ group }) => group)
}

/**
 * Soal satu sesi: bergiliran antar kelompok, dan di tiap kelompok soal yang belum pernah atau paling lama tidak
 * muncul didahulukan, lalu jenis soal yang paling jarang di sesi ini.
 */
export function pickPractice<T extends PracticeEntry>(
  entries: readonly T[],
  seen: readonly string[],
  size = PRACTICE_SIZE,
): T[] {
  const at = new Map(seen.map((id, index) => [id, index]))
  const pools = restedGroups(
    entries.map(({ group }) => group),
    seen,
  ).map((group) => shuffle(entries.filter((entry) => entry.group === group)))
  const picked: T[] = []
  const count = (type: Question['type']) => picked.filter((entry) => entry.type === type).length
  let added = true
  while (picked.length < size && added) {
    added = false
    for (const pool of pools) {
      if (picked.length >= size) break
      const [best] = pool
        .filter(
          (entry) =>
            !picked.some(({ sentence }) => sentence === entry.sentence) &&
            (entry.type !== 'L07' || count('L07') < MAX_TYPED),
        )
        .sort(
          (a, b) => (at.get(a.id) ?? -1) - (at.get(b.id) ?? -1) || count(a.type) - count(b.type),
        )
      if (!best) continue
      picked.push(best)
      added = true
    }
  }
  return spread(picked)
}

/** Urutan sesi: kelompok dan jenis yang sama tidak berdampingan selama masih ada pilihan lain. */
function spread<T extends PracticeEntry>(entries: readonly T[]): T[] {
  let left = shuffle(entries)
  const order: T[] = []
  while (left.length > 0) {
    const previous = order.at(-1)
    const cost = (entry: T) =>
      (entry.group === previous?.group ? 2 : 0) +
      (entry.type === previous?.type || (!previous && entry.type === 'L07') ? 1 : 0)
    // Kelompok yang masih tersisa paling banyak didahulukan supaya tidak menumpuk di akhir.
    const rest = (entry: T) => left.filter(({ group }) => group === entry.group).length
    const best = [...left].sort((a, b) => cost(a) - cost(b) || rest(b) - rest(a))[0]!
    order.push(best)
    left = left.filter((entry) => entry !== best)
  }
  return order
}

export interface PracticeCheck extends AccessCheck {
  srs: SrsDoc
  /** Tampilan admin: semua pola dianggap sudah dipelajari. */
  allLearned: boolean
}

/** Langkah Paw yang soalnya sudah pernah dilewati; sesudah telapak lulus, semua langkahnya. */
export const practiceStep = (pawId: string, step: string, check: PracticeCheck): boolean =>
  check.allLearned ||
  pawEvidence(check.progress, 'palm', pawId) !== undefined ||
  pawEvidence(check.progress, step, pawId) !== undefined

/** Soal partikel dari Paw yang telapaknya sudah lulus. */
export function particleEntries(
  rows: readonly ParticleRow[],
  check: Omit<PracticeCheck, 'srs'>,
): ParticleEntry[] {
  const open = new Map<string, boolean>()
  const learned = (paw: string) => {
    if (!open.has(paw))
      open.set(
        paw,
        check.allLearned ||
          (pawEvidence(check.progress, 'palm', paw) !== undefined && canBrowsePaw(paw, check)),
      )
    return open.get(paw)!
  }
  return rows
    .filter(({ paw }) => learned(paw))
    .map((row) => {
      const sentence = row.before + row.particle + row.after
      return {
        id: `${row.particle}:${sentence}`,
        group: row.particle,
        type: 'L09',
        sentence,
        row,
      }
    })
}

/** Partikel yang bisa dilatih, sesudah soalnya cukup untuk dua sesi yang berbeda dari minimal dua partikel. */
export function readyParticles(entries: readonly ParticleEntry[]): string[] {
  const counts = new Map<string, number>()
  for (const { group } of entries) counts.set(group, (counts.get(group) ?? 0) + 1)
  const ready = [...counts].filter(([, count]) => count >= MIN_PARTICLE_ROWS)
  const total = ready.reduce((sum, [, count]) => sum + count, 0)
  return ready.length > 1 && total >= PRACTICE_SIZE * 2 ? ready.map(([key]) => key) : []
}

/** Sesi partikel: campuran merata, atau satu partikel dengan soal pembanding. */
export function pickParticles(
  entries: readonly ParticleEntry[],
  target: string | null,
  seen: readonly string[],
): ParticleEntry[] {
  const ready = readyParticles(entries)
  const pool = entries.filter(({ group }) => ready.includes(group))
  if (!target) return pickPractice(pool, seen)
  if (!ready.includes(target)) return []
  const main = pickPractice(
    pool.filter(({ group }) => group === target),
    seen,
    PRACTICE_SIZE - CONTRAST,
  )
  const used = new Set(main.map(({ sentence }) => sentence))
  const others = pool.filter(({ group, sentence }) => group !== target && !used.has(sentence))
  const left = PRACTICE_SIZE - main.length
  // Separuhnya soal yang salah satu pilihannya partikel itu, sisanya partikel mana pun supaya terus berganti.
  const mixed = pickPractice(
    others.filter(({ row }) => row.wrong.includes(target)),
    seen,
    Math.ceil(left / 2),
  )
  const taken = new Set(mixed.map(({ sentence }) => sentence))
  const contrast = [
    ...mixed,
    ...pickPractice(
      others.filter(({ sentence }) => !taken.has(sentence)),
      seen,
      left - mixed.length,
    ),
  ]
  return spread([...main, ...contrast])
}
