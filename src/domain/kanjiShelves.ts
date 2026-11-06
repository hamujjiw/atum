import { cityOfStage } from './city'
import type { Course, Item } from './content'

/**
 * Rak kanji per konteks: kanji dikelompokkan per tema, bukan per unit atau kota, dan semuanya langsung terbuka
 * seperti kana. Kanji yang tidak ada di tema mana pun masuk rak "Lainnya" di paling akhir.
 */
export const SHELF_THEMES = [
  { id: 'angka', chars: '一二三四五六七八九十百千万円' },
  { id: 'waktu', chars: '今何時半午前後分毎週年日月火水木金土曜休朝' },
  { id: 'orang', chars: '私人友先生学校名男女子母父自' },
  { id: 'benda', chars: '本語車電話間目手足' },
  { id: 'sifat', chars: '大小高安新古長好少白元広多' },
  { id: 'arah', chars: '上下中右左外北南東西' },
  { id: 'kota', chars: '駅出入口店道町京岡' },
  { id: 'kegiatan', chars: '行来見食飲買書読言会聞休持使' },
  { id: 'alam', chars: '天気雨山花川海犬' },
  { id: 'jalan', chars: '島乗降近遠' },
] as const

export type ShelfId = (typeof SHELF_THEMES)[number]['id'] | 'lainnya'

export interface KanjiShelf {
  id: ShelfId
  city: string
  kanji: Item[]
  /** Unit tempat kanji paling awal di rak ini mulai dipakai; rak terbuka setelah unit ini tercapai. */
  unitId: string
  unitCode: string
}

/** Unit tiap kanji, dari daftar butir unit di `stages.json`. */
export function kanjiUnits(
  course: Course,
): Map<string, { unitId: string; code: string; city: string }> {
  const units = new Map<string, { unitId: string; code: string; city: string }>()
  for (const stage of course.stages) {
    const city = cityOfStage(course, stage)
    for (const unit of stage.units) {
      for (const id of unit.items) {
        if (id.startsWith('kanji:') && !units.has(id))
          units.set(id, { unitId: unit.id, code: unit.code, city })
      }
    }
  }
  return units
}

export function kanjiShelves(course: Course, kanji: Item[]): KanjiShelf[] {
  const units = kanjiUnits(course)
  const shelves = new Map<string, KanjiShelf>()
  for (const item of kanji) {
    const home = units.get(item.id)
    if (!home) continue
    const theme = SHELF_THEMES.find((entry) => entry.chars.includes(item.jp))?.id ?? 'lainnya'
    const key = theme
    const shelf = shelves.get(key)
    if (shelf) shelf.kanji.push(item)
    else
      shelves.set(key, {
        id: theme,
        city: home.city,
        kanji: [item],
        unitId: home.unitId,
        unitCode: home.code,
      })
  }
  const order = (id: ShelfId) => {
    const index = SHELF_THEMES.findIndex((theme) => theme.id === id)
    return index < 0 ? SHELF_THEMES.length : index
  }
  return [...shelves.values()].sort((a, b) => order(a.id) - order(b.id))
}
