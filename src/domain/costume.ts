import type { Course } from './content'

/** Id kostum penuh untuk kucing. Gambarnya ada di src/components/ui/costumeArt.ts; katalog dan harganya di closet.ts. */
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
