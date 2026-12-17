import { HIDDEN_CITIES } from './city'
import type { CitySign, Course, Item } from './content'
import { pawEvidence } from './paw01'
import { isPawId, pawCityOf } from './pawMap'
import type { ProgressDoc } from './progressModel'

/** Kota pemilik papan stasiun/tempat yang kanjinya sudah dikenal di level sebelumnya. */
const SIGN_CITIES: Readonly<Record<string, string>> = {
  静岡駅: 'shizuoka',
  横浜駅: 'yokohama',
  東京駅: 'tokyo',
  仙台駅: 'sendai',
  青葉城: 'sendai',
}

/** Kota peta Paw pemilik Paw sebuah kanji. */
export const kanjiPawCity = (paw: number): string | null =>
  pawCityOf(`paw-${String(paw).padStart(2, '0')}`)

/** Apakah kanji sudah rilis untuk pengguna ini (kanji kota tersembunyi hanya terbuka untuk admin). */
export const isKanjiReleased = (item: Pick<Item, 'paw'>, admin = false): boolean =>
  admin || item.paw === undefined || !HIDDEN_CITIES.includes(kanjiPawCity(item.paw) ?? '')

/** Papan kota yang semua kanjinya sudah rilis dan kotanya tidak sedang disembunyikan. */
export function visibleCitySigns(
  signs: readonly CitySign[],
  dictionary: Record<string, Item>,
  admin = false,
): CitySign[] {
  if (admin) return [...signs]
  return signs.filter((sign) => {
    const city = SIGN_CITIES[sign.jp]
    if (city && HIDDEN_CITIES.includes(city)) return false
    return sign.kanji.every((id) => {
      const item = dictionary[id]
      return item !== undefined && isKanjiReleased(item, false)
    })
  })
}

export function availableKanji(
  kanji: Item[],
  course: Course,
  progress: ProgressDoc,
  currentIds: (string | null)[],
  admin = false,
): Set<string> {
  const units = course.stages.flatMap((stage) => stage.units)
  const shipped = new Set(
    units.flatMap((unit) => [unit.id, ...unit.lessons.map((lesson) => lesson.id)]),
  )
  const completed = (id: string) =>
    progress.units[id]?.status === 'completed' ||
    progress.lessons[id]?.completedAt != null ||
    (isPawId(id) && Boolean(pawEvidence(progress, 'palm', id)))
  return new Set(
    kanji
      .filter((item) => {
        // Kanji kota yang masih disembunyikan baru terbuka untuk admin.
        if (
          !admin &&
          item.paw !== undefined &&
          HIDDEN_CITIES.includes(kanjiPawCity(item.paw) ?? '')
        )
          return false
        if (item.paw === undefined) return false
        const id = `paw-${String(item.paw).padStart(2, '0')}`
        const next = `paw-${String(item.paw + 1).padStart(2, '0')}`
        return !shipped.has(id) || completed(id) || currentIds.includes(next)
      })
      .map((item) => item.id),
  )
}
