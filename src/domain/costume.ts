import type { Course, StageMeta, UnitMeta } from './content'
import type { ProgressDoc } from './progressModel'

/** Kostum penuh untuk kucing. Gambarnya ada di src/components/ui/costumeArt.ts. */
export const COSTUMES = [
  'onigiri',
  'katak',
  'maneki',
  'jam-weker',
  'bebek',
  'daruma',
  'shinkansen',
  'shiba',
  'happi',
  'sakura',
  'tanuki',
  'teru-teru',
  'ramen',
  'pinguin',
  'ninja',
  'dokter',
  'koki',
  'naga',
  'kado',
  'unicorn',
  'kitsune',
  'wisuda',
  'penyihir',
  'raja',
  'samurai',
  'okonomiyaki',
  'rusa',
  'momiji',
  'panda',
  'mentaiko',
  'taiyaki',
  'usagi',
  'dango',
  'kappa',
  'koi',
  'chochin',
  'lebah',
  'kuma',
  'tako',
  'sushi',
  'momotaro',
  'momo',
  'kiji',
  'inu',
  'saru',
  'oni',
  'anggur',
  'denim',
  'tsuru',
  'matahari',
  'awan',
  'pelangi',
  'semangka',
  'karasu',
  'kura',
  'pemadam',
  'polisi',
  'pilot',
  'yukata',
  'pelukis',
  'astronot',
  'bajak-laut',
  'kapten',
  'harimau',
] as const
export type CostumeId = (typeof COSTUMES)[number]

export const isCostume = (value: unknown): value is CostumeId =>
  typeof value === 'string' && (COSTUMES as readonly string[]).includes(value)

/** Tiga kostum tiap tahap, sama untuk semua akun. Yang berbeda hanya urutan kepingnya. */
export const STAGE_COSTUMES: Record<number, readonly [CostumeId, CostumeId, CostumeId]> = {
  // Fukuoka
  1: ['onigiri', 'katak', 'maneki'],
  17: ['panda', 'mentaiko', 'taiyaki'],
  18: ['usagi', 'dango', 'kappa'],
  19: ['koi', 'chochin', 'lebah'],
  // Hiroshima
  2: ['jam-weker', 'bebek', 'daruma'],
  3: ['shinkansen', 'shiba', 'happi'],
  4: ['sakura', 'tanuki', 'teru-teru'],
  5: ['okonomiyaki', 'rusa', 'momiji'],
  6: ['ramen', 'pinguin', 'ninja'],
  7: ['dokter', 'koki', 'naga'],
  8: ['kado', 'unicorn', 'kitsune'],
  20: ['kuma', 'tako', 'sushi'],
  21: ['wisuda', 'penyihir', 'raja'],
  // Okayama
  9: ['momotaro', 'momo', 'kiji'],
  10: ['inu', 'saru', 'oni'],
  11: ['anggur', 'denim', 'tsuru'],
  12: ['matahari', 'awan', 'pelangi'],
  13: ['semangka', 'karasu', 'kura'],
  14: ['pemadam', 'polisi', 'pilot'],
  15: ['yukata', 'pelukis', 'astronot'],
  16: ['bajak-laut', 'kapten', 'harimau'],
}

/** Kostum khusus untuk yang lolos tes awal sampai melewati seluruh tahap. Tidak bisa didapat dengan cara lain. */
export const PLACEMENT_COSTUMES: Partial<Record<number, CostumeId>> = { 1: 'samurai' }

/** Kostum khusus yang didapat kalau tes awal menempatkan pengguna di `startUnit`. */
export function placementCostumes(course: Course, startUnit: string | undefined): CostumeId[] {
  const order = course.stages.flatMap((stage) => stage.units.map((unit) => unit.id))
  const start = startUnit ? order.indexOf(startUnit) : -1
  if (start < 0) return []
  return course.stages.flatMap((stage) => {
    const costume = PLACEMENT_COSTUMES[stage.id]
    const skipped =
      stage.units.length > 0 && stage.units.every((unit) => order.indexOf(unit.id) < start)
    return costume && skipped ? [costume] : []
  })
}

/** Keping tiap kostum: papan 3 x 2, sama untuk semua tahap. */
export const PIECES_PER_COSTUME = 6
/** Keping satu tahap: tiga kostum. */
const STAGE_PIECES = PIECES_PER_COSTUME * 3

const sessionsOf = (unit: UnitMeta) =>
  unit.lessons.reduce((sum, lesson) => sum + lesson.sessions, 0)

/** Sesi pelajaran yang sudah selesai di satu tahap. Unit yang sudah lulus (termasuk lewat tes lompat dan tes awal) dihitung penuh. */
function sessionsDone(stage: StageMeta, progress: ProgressDoc) {
  return stage.units.reduce((sum, unit) => {
    if (progress.units[unit.id]?.status === 'completed') return sum + sessionsOf(unit)
    return (
      sum +
      unit.lessons.reduce(
        (inner, lesson) =>
          inner + Math.min(progress.lessons[lesson.id]?.sessionsDone ?? 0, lesson.sessions),
        0,
      )
    )
  }, 0)
}

/** Bilangan acak berbiji (mulberry32), supaya hasilnya tetap sama untuk akun yang sama. */
function random(seed: number) {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let value = state
    value = Math.imul(value ^ (value >>> 15), value | 1)
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61)
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296
  }
}

function shuffled<T>(list: readonly T[], next: () => number): T[] {
  const copy = [...list]
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const other = Math.floor(next() * (index + 1))
    const held = copy[index] as T
    copy[index] = copy[other] as T
    copy[other] = held
  }
  return copy
}

/**
 * Sesi (urutan ke-n di tahap itu, mulai 0) yang memberi keping untuk satu akun. Sesi pertama tahap itu selalu
 * memberi keping. Sisanya: sesi tahap dibagi rata jadi 17 bagian dan di tiap bagian satu sesi acak memberi
 * keping, jadi jaraknya tidak tertebak, satu sesi paling banyak memberi satu keping, dan ketiga kostum lengkap
 * tepat saat semua sesi tahap itu selesai. Satu tahap berisi 24 sesi, jadi 18 keping jatuh di sekitar 3 dari
 * 4 sesi.
 */
export function pieceSessions(stage: StageMeta, seed: number): number[] {
  const total = stage.units.reduce((sum, unit) => sum + sessionsOf(unit), 0)
  if (total === 0) return []
  const next = random(seed ^ Math.imul(stage.id, 0x85ebca6b))
  const rest = Math.max(1, total - 1)
  return Array.from({ length: STAGE_PIECES }, (_, index) => {
    if (index === 0) return 0
    const start = 1 + Math.floor(((index - 1) * rest) / (STAGE_PIECES - 1))
    const end = 1 + Math.floor((index * rest) / (STAGE_PIECES - 1))
    return Math.min(total - 1, start + Math.floor(next() * Math.max(1, end - start)))
  })
}

/** Jumlah keping yang sudah didapat di satu tahap. */
export function stagePieces(stage: StageMeta, progress: ProgressDoc, seed: number): number {
  const done = sessionsDone(stage, progress)
  return pieceSessions(stage, seed).filter((session) => session < done).length
}

export interface PieceSlot {
  costume: CostumeId
  piece: number
}

/**
 * Urutan keping satu tahap untuk satu akun: urutan ketiga kostum dan urutan keping di tiap kostum diacak
 * dari `seed` (waktu akun dibuat), jadi tiap akun mendapat keping berbeda tapi kostumnya sama.
 */
export function pieceOrder(stage: StageMeta, seed: number): PieceSlot[] {
  const set = STAGE_COSTUMES[stage.id]
  if (!set) return []
  const next = random(seed ^ Math.imul(stage.id, 0x9e3779b1))
  const pieces = Array.from({ length: PIECES_PER_COSTUME }, (_, index) => index)
  return shuffled(set, next).flatMap((costume) =>
    shuffled(pieces, next).map((piece) => ({ costume, piece })),
  )
}

export interface CostumePuzzleState {
  costume: CostumeId
  stage: StageMeta
  /** Nomor keping yang sudah terpasang, urut sesuai waktu didapat. */
  pieces: number[]
  total: number
  owned: boolean
}

/** Puzzle ketiga kostum di satu tahap, urut sesuai giliran kostum di akun itu. */
export function stagePuzzles(
  stage: StageMeta,
  progress: ProgressDoc,
  seed: number,
): CostumePuzzleState[] {
  const order = pieceOrder(stage, seed)
  const got = order.slice(0, stagePieces(stage, progress, seed))
  const total = PIECES_PER_COSTUME
  const costumes = [...new Set(order.map((slot) => slot.costume))]
  return costumes.map((costume) => {
    const pieces = got.filter((slot) => slot.costume === costume).map((slot) => slot.piece)
    return { costume, stage, pieces, total, owned: pieces.length >= total }
  })
}

/** Keping yang didapat saat jumlah keping tahap naik dari `before` ke `after`. */
export function newPieces(stage: StageMeta, seed: number, before: number, after: number) {
  return pieceOrder(stage, seed).slice(before, after)
}

export type CostumeSlot =
  | ({ kind: 'stage' } & CostumePuzzleState)
  | { kind: 'placement'; costume: CostumeId; stage: StageMeta; owned: true }

export interface CostumeShelf {
  stage: StageMeta
  slots: CostumeSlot[]
}

/**
 * Isi lemari per tahap: kostum tes awal (hanya kalau dimiliki, karena tes awal tidak bisa diulang), lalu
 * ketiga kostum tahap itu beserta kepingnya.
 */
export function costumeShelves(
  course: Course,
  progress: ProgressDoc,
  seed: number,
): CostumeShelf[] {
  const fromPlacement = placementCostumes(course, progress.placement?.result)
  return course.stages
    .filter((stage) => stage.available && STAGE_COSTUMES[stage.id])
    .map((stage) => {
      const slots: CostumeSlot[] = stagePuzzles(stage, progress, seed).map((puzzle) => ({
        kind: 'stage',
        ...puzzle,
      }))
      const rare = PLACEMENT_COSTUMES[stage.id]
      if (rare && fromPlacement.includes(rare))
        slots.unshift({ kind: 'placement', costume: rare, stage, owned: true })
      return { stage, slots }
    })
}

export function ownedCostumes(course: Course, progress: ProgressDoc, seed: number): CostumeId[] {
  return costumeShelves(course, progress, seed).flatMap((shelf) =>
    shelf.slots.filter((slot) => slot.owned).map((slot) => slot.costume),
  )
}

/** Kostum yang baru lengkap di antara dua keadaan progres, misalnya setelah lulus tes lompat. */
export function completedBetween(
  course: Course,
  before: ProgressDoc,
  after: ProgressDoc,
  seed: number,
): CostumeId[] {
  const had = new Set(ownedCostumes(course, before, seed))
  return ownedCostumes(course, after, seed).filter((costume) => !had.has(costume))
}
