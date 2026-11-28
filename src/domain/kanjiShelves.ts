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
  const shelfOf = (item: Item): 'fukuoka' | 'hiroshima' | 'okayama' | 'later' => {
    if (item.jlpt === 'N5') return (item.paw ?? 0) <= 18 ? 'fukuoka' : 'hiroshima'
    if (item.jlpt === 'N4' && item.paw !== undefined && item.paw >= 37 && item.paw <= 52)
      return 'okayama'
    return 'later'
  }
  const pawOf = (item: Item) =>
    item.jlpt === 'N5' ||
    (item.jlpt === 'N4' && item.paw !== undefined && item.paw >= 37 && item.paw <= 52)
      ? item.paw
      : undefined
  return (['fukuoka', 'hiroshima', 'okayama', 'later'] as const)
    .map((id) => {
      const items = kanji.filter((item) => shelfOf(item) === id)
      const paws = [...new Set(items.map(pawOf))]
      return {
        id,
        kanji: items,
        paws: paws.map((paw) => ({
          paw,
          kanji: items.filter((item) => pawOf(item) === paw),
        })),
      }
    })
    .filter((group) => group.kanji.length > 0)
}

export interface KanjiLevel {
  /** Tingkat dari data kanji (`jlpt`), misalnya N5. */
  level: string
  kanji: Item[]
  /** Ada kota terbuka yang tahapnya di tingkat ini (aturan kota terbuka yang sama dengan peta). */
  unlocked: boolean
}

/**
 * Kartu tingkat di tab Huruf bagian Kanji: satu kartu per tingkat yang ada di data, dari tingkat termudah. Totalnya
 * dihitung dari data kanji, jadi bertambah sendiri saat kota baru menambah kanji. Tingkat yang kotanya belum terbuka
 * tetap tampil sebagai kartu terkunci.
 */
export function kanjiLevels(
  kanji: Item[],
  course: Course,
  open: ReadonlySet<string>,
): KanjiLevel[] {
  const levels = [...new Set(kanji.flatMap((item) => (item.jlpt ? [item.jlpt] : [])))].sort(
    (a, b) => Number(b.slice(1)) - Number(a.slice(1)),
  )
  return levels.map((level) => ({
    level,
    kanji: kanji.filter((item) => item.jlpt === level),
    unlocked: course.stages.some(
      (stage) => stage.level === level && open.has(cityOfStage(course, stage)),
    ),
  }))
}
