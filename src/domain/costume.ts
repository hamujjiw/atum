import type { Course } from './content'

/** Id kostum set lama (pensiun). Hanya dipakai migrasi dan gambar lama di costumeArt.ts sampai langkah A4. Gambarnya ada di src/components/ui/costumeArt.ts; katalog dan harganya di closet.ts. */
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

/** Tempat aksesori di tubuh kucing (docs/PRD_Kostum_Aksesori_atum.md). */
export const SLOTS = ['head', 'body', 'hand'] as const
export type Slot = (typeof SLOTS)[number]

/** Barang aksesori, urut per tempat. Katalog, tingkat, dan harganya di closet.ts; gambarnya di accessoryArt.ts. */
export const ITEMS = [
  'topi-kondektur',
  'topi-jerami',
  'baret',
  'beanie',
  'topi-koki',
  'mahkota-sakura',
  'topi-detektif',
  'topi-penyihir',
  'mahkota',
  'kabuto',
  'celemek',
  'syal',
  'kerah-pelaut',
  'happi',
  'jas-hujan',
  'rompi-detektif',
  'haori',
  'jubah',
  'cangkir',
  'onigiri',
  'dango',
  'uchiwa',
  'surat',
  'wagasa',
  'tongkat-bintang',
] as const
export type ItemId = (typeof ITEMS)[number]

export const isItem = (value: unknown): value is ItemId =>
  typeof value === 'string' && (ITEMS as readonly string[]).includes(value)

/** Barang yang sedang dipakai kucing, satu per tempat. */
export type Wear = Partial<Record<Slot, ItemId>>

/** Barang eksklusif untuk yang lolos tes awal sampai melewati seluruh tahap. Tidak bisa didapat dengan cara lain. */
export const PLACEMENT_ITEMS: Partial<Record<number, ItemId>> = { 1: 'kabuto' }

/** Barang eksklusif yang didapat kalau tes awal menempatkan pengguna di `startUnit`. */
export function placementCostumes(course: Course, startUnit: string | undefined): ItemId[] {
  const order = course.stages.flatMap((stage) => stage.units.map((unit) => unit.id))
  const start = startUnit ? order.indexOf(startUnit) : -1
  if (start < 0) return []
  return course.stages.flatMap((stage) => {
    const item = PLACEMENT_ITEMS[stage.id]
    const skipped =
      stage.units.length > 0 && stage.units.every((unit) => order.indexOf(unit.id) < start)
    return item && skipped ? [item] : []
  })
}
