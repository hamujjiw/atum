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
  'samurai',
  'shinkansen',
  'tempura',
  'ayam',
  'panda',
  'stroberi',
  'burung-hantu',
  'shiba',
  'kotak-pos',
  'happi',
  'jerapah',
  'sakura',
  'tanuki',
  'teru-teru',
  'kelinci',
  'kardus',
  'pinguin',
  'kappa',
  'ramen',
  'dango',
  'pelangi',
  'masinis',
  'taiyaki',
  'hamster',
  'monyet-salju',
  'lebah',
  'robot',
  'hiu',
  'penyihir',
  'kura-kura',
  'dokter',
  'koki',
  'seifuku',
  'polisi',
  'ikan-mas',
  'singa',
  'koala',
  'kupu-kupu',
  'kado',
  'siput',
  'rusa',
  'gajah',
  'harimau',
  'unicorn',
  'lumba-lumba',
  'wisuda',
  'oni',
  'ninja',
  'naga',
  'kitsune',
  'raja',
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
  u13: 'shinkansen',
  u14: 'tempura',
  u15: 'ayam',
  u16: 'panda',
  u17: 'stroberi',
  u18: 'burung-hantu',
  u19: 'shiba',
  u20: 'kotak-pos',
  u21: 'jerapah',
  u22: 'sakura',
  u23: 'tanuki',
  u24: 'teru-teru',
  u25: 'kelinci',
  u26: 'kardus',
  u27: 'pinguin',
  u28: 'kappa',
  u29: 'ramen',
  u30: 'dango',
  u31: 'pelangi',
  u32: 'masinis',
  u33: 'taiyaki',
  u34: 'hamster',
  u35: 'monyet-salju',
  u36: 'lebah',
  u37: 'robot',
  u38: 'hiu',
  u39: 'penyihir',
  u40: 'kura-kura',
  u41: 'dokter',
  u42: 'koki',
  u43: 'seifuku',
  u44: 'polisi',
  u45: 'ikan-mas',
  u46: 'singa',
  u47: 'koala',
  u48: 'kupu-kupu',
  u49: 'kado',
  u50: 'siput',
  u51: 'rusa',
  u52: 'gajah',
  u53: 'harimau',
  u54: 'unicorn',
  u55: 'lumba-lumba',
  u56: 'wisuda',
}

/** Kostum spesial, terbuka setelah lulus ujian tahap. */
export const STAGE_COSTUMES: Partial<Record<number, CostumeId>> = {
  1: 'daruma',
  2: 'yukata',
  3: 'happi',
  4: 'oni',
  5: 'ninja',
  6: 'naga',
  7: 'kitsune',
  8: 'raja',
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
  | { kind: 'placement'; costume: CostumeId; stage: StageMeta; owned: true }

export interface CostumeShelf {
  stage: StageMeta
  slots: CostumeSlot[]
}

/**
 * Isi lemari per tahap: kostum tes awal, kostum tiap unit, lalu kostum spesial tahapnya. Kostum tes awal
 * hanya tampil kalau dimiliki, karena tes awal tidak bisa diulang.
 */
export function costumeShelves(course: Course, progress: ProgressDoc): CostumeShelf[] {
  const fromPlacement = placementCostumes(course, progress.placement?.result)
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
      const rare = PLACEMENT_COSTUMES[stage.id]
      if (rare && fromPlacement.includes(rare))
        slots.unshift({ kind: 'placement', costume: rare, stage, owned: true })
      return { stage, slots }
    })
    .filter((shelf) => shelf.slots.length > 0)
}

export function ownedCostumes(course: Course, progress: ProgressDoc): CostumeId[] {
  return costumeShelves(course, progress).flatMap((shelf) =>
    shelf.slots.filter((slot) => slot.owned).map((slot) => slot.costume),
  )
}
