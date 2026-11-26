import type { Course } from './content'

/** Id kostum set lama (pensiun). Hanya dipakai migrasi lemari (sistem keping) untuk menghitung kostum yang dulu dimiliki; tidak ada gambarnya lagi. */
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

/** Kostum satu set (topi dan baju serasi), dijual per tema. Katalog, tingkat, dan harganya di closet.ts; gambarnya di setArt.ts. */
export const SETS = [
  'kerja',
  'kondektur',
  'ramen',
  'sekolah',
  'piyama',
  'pelaut',
  'yatai',
  'tsuyu',
  'kissaten',
  'kimono',
  'ninja',
  'yukata',
  'dingin',
  'parfait',
  'penyihir',
  'matcha',
  'momiji',
  'peri',
  'kerajaan',
  'bulan',
  'hanabi',
  'samurai',
  'kaligrafer-kana',
] as const
export type SetId = (typeof SETS)[number]

export const isSet = (value: unknown): value is SetId =>
  typeof value === 'string' && (SETS as readonly string[]).includes(value)

/** Set eksklusif untuk yang menguasai seluruh Hiragana dan Katakana. */
export const KANA_MASTERY_SET: SetId = 'kaligrafer-kana'

/** Set eksklusif untuk yang lolos tes awal sampai melewati seluruh tahap. Tidak bisa didapat dengan cara lain. */
export const PLACEMENT_SETS: Partial<Record<number, SetId>> = { 1: 'samurai' }

/** Set eksklusif yang didapat kalau tes awal menempatkan pengguna di `startUnit`. */
export function placementCostumes(course: Course, startUnit: string | undefined): SetId[] {
  const order = course.stages.flatMap((stage) => stage.units.map((unit) => unit.id))
  const start = startUnit ? order.indexOf(startUnit) : -1
  if (start < 0) return []
  return course.stages.flatMap((stage) => {
    const set = PLACEMENT_SETS[stage.id]
    const skipped =
      stage.units.length > 0 && stage.units.every((unit) => order.indexOf(unit.id) < start)
    return set && skipped ? [set] : []
  })
}
