import type { Course, Item } from './content'
import { PAW_MAP_CITIES, pawCityOf } from './pawMap'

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

type ShelfId = (typeof SHELF_THEMES)[number]['id'] | 'lainnya'

interface KanjiShelf {
  id: ShelfId
  kanji: Item[]
}

/** Rak kanji per tema. Hanya kanji yang dipakai di unit kurikulum (`items` di `stages.json`) yang ditampilkan. */
export function kanjiShelves(course: Course, kanji: Item[]): KanjiShelf[] {
  const inCourse = new Set(
    course.stages.flatMap((stage) => stage.units.flatMap((unit) => unit.items)),
  )
  const shelves = new Map<ShelfId, KanjiShelf>()
  for (const item of kanji) {
    if (!inCourse.has(item.id)) continue
    const theme = SHELF_THEMES.find((entry) => entry.chars.includes(item.jp))?.id ?? 'lainnya'
    const shelf = shelves.get(theme)
    if (shelf) shelf.kanji.push(item)
    else shelves.set(theme, { id: theme, kanji: [item] })
  }
  const order = (id: ShelfId) => {
    const index = SHELF_THEMES.findIndex((theme) => theme.id === id)
    return index < 0 ? SHELF_THEMES.length : index
  }
  return [...shelves.values()].sort((a, b) => order(a.id) - order(b.id))
}

export function kanjiLibrary(kanji: Item[]) {
  const byCity = new Map<string, Item[]>()
  for (const item of kanji) {
    const city =
      (item.paw === undefined ? null : pawCityOf(`paw-${String(item.paw).padStart(2, '0')}`)) ??
      'kobe'
    const items = byCity.get(city)
    if (items) items.push(item)
    else byCity.set(city, [item])
  }
  return PAW_MAP_CITIES.map((id) => {
    const items = byCity.get(id) ?? []
    const paws = new Map<number | undefined, Item[]>()
    for (const item of items) {
      const group = paws.get(item.paw)
      if (group) group.push(item)
      else paws.set(item.paw, [item])
    }
    return {
      id,
      kanji: items,
      // Kanji tanpa Paw (kurikulum lama) di koleksi Kobe tampil paling akhir, sesudah rak per Paw.
      paws: [...paws]
        .sort(([a], [b]) => (a ?? Infinity) - (b ?? Infinity))
        .map(([paw, kanji]) => ({ paw, kanji })),
    }
  }).filter((group) => group.kanji.length > 0)
}
