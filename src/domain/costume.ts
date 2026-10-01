import type { Course, StageMeta, UnitMeta } from './content'
import type { ProgressDoc } from './progressModel'

/** Kostum penuh untuk kucing. Gambarnya ada di src/components/ui/costumeArt.ts. */
export const COSTUMES = [
  'onigiri',
  'purin',
  'jas-hujan',
  'maneki',
  'domba',
  'gurita',
  'celengan',
  'jam-weker',
  'katak',
  'kue',
  'bebek',
  'dino',
  'daruma',
  'yukata',
] as const
export type CostumeId = (typeof COSTUMES)[number]

export const isCostume = (value: unknown): value is CostumeId =>
  typeof value === 'string' && (COSTUMES as readonly string[]).includes(value)

/** Satu keping per sesi pelajaran: 4 pelajaran x 3 sesi. */
export const PUZZLE_PIECES = 12

/** Kostum unit, terbuka setelah lulus ulangan unit (atau tes lompat). */
export const UNIT_COSTUMES: Partial<Record<string, CostumeId>> = {
  u1: 'onigiri',
  u2: 'purin',
  u3: 'jas-hujan',
  u4: 'maneki',
  u5: 'domba',
  u6: 'gurita',
  u7: 'celengan',
  u8: 'jam-weker',
  u9: 'katak',
  u10: 'kue',
  u11: 'bebek',
  u12: 'dino',
}

/** Kostum spesial, terbuka setelah lulus ujian tahap. */
export const STAGE_COSTUMES: Partial<Record<number, CostumeId>> = { 1: 'daruma', 2: 'yukata' }

/** Urutan keping yang terbuka, supaya gambar muncul acak seperti puzzle sungguhan. */
export const PIECE_ORDER = [5, 0, 10, 3, 6, 9, 1, 11, 4, 8, 2, 7] as const

const passed = (progress: ProgressDoc, id: string) => progress.units[id]?.status === 'completed'

/** Keping yang sudah terkumpul di satu unit. Unit yang sudah lulus selalu lengkap. */
export function unitPieces(unit: UnitMeta, progress: ProgressDoc): number {
  if (passed(progress, unit.id)) return PUZZLE_PIECES
  const total = unit.lessons.reduce((sum, lesson) => sum + lesson.sessions, 0)
  if (total === 0) return 0
  const done = unit.lessons.reduce(
    (sum, lesson) =>
      sum + Math.min(progress.lessons[lesson.id]?.sessionsDone ?? 0, lesson.sessions),
    0,
  )
  return Math.min(PUZZLE_PIECES, Math.round((done * PUZZLE_PIECES) / total))
}

export type CostumeSlot =
  | { kind: 'unit'; costume: CostumeId; unit: UnitMeta; pieces: number; owned: boolean }
  | { kind: 'stage'; costume: CostumeId; stage: StageMeta; owned: boolean }

export interface CostumeShelf {
  stage: StageMeta
  slots: CostumeSlot[]
}

/** Isi lemari per tahap: kostum tiap unit lalu kostum spesial tahapnya. */
export function costumeShelves(course: Course, progress: ProgressDoc): CostumeShelf[] {
  return course.stages
    .filter((stage) => stage.available)
    .map((stage) => {
      const slots: CostumeSlot[] = []
      for (const unit of stage.units) {
        const costume = UNIT_COSTUMES[unit.id]
        if (!costume) continue
        slots.push({
          kind: 'unit',
          costume,
          unit,
          pieces: unitPieces(unit, progress),
          owned: passed(progress, unit.id),
        })
      }
      const special = STAGE_COSTUMES[stage.id]
      if (special && stage.exam)
        slots.push({
          kind: 'stage',
          costume: special,
          stage,
          owned: passed(progress, stage.exam.id),
        })
      return { stage, slots }
    })
    .filter((shelf) => shelf.slots.length > 0)
}

export function ownedCostumes(course: Course, progress: ProgressDoc): CostumeId[] {
  return costumeShelves(course, progress).flatMap((shelf) =>
    shelf.slots.filter((slot) => slot.owned).map((slot) => slot.costume),
  )
}
