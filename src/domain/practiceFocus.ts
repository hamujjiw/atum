import type { Item } from './content'
import { shuffle } from './shuffle'
import type { SrsItem } from './srs'

const WEAK = 3

const errorRate = (item?: SrsItem) => (item ? item.ng / Math.max(1, item.ok + item.ng) : 0)

/**
 * Butir dari sesi terakhir (semua jawaban satu sesi mendapat `last` yang sama). Jawaban benar sebelum jatuh tempo
 * tidak menaikkan level, jadi tanpa jeda ini butir terlemah yang sama muncul di setiap sesi. Kumpulan yang lebih
 * besar dari dua sesi bukan hasil satu sesi (misalnya butir dari tes penempatan) dan tidak diistirahatkan.
 */
export function lastSessionIds(
  ids: readonly string[],
  srs: Record<string, SrsItem>,
  size: number,
): Set<string> {
  let latest = 0
  for (const id of ids) latest = Math.max(latest, srs[id]?.last ?? 0)
  const batch = latest > 0 ? ids.filter((id) => srs[id]?.last === latest) : []
  return new Set(batch.length <= size * 2 && ids.length - batch.length >= size ? batch : [])
}

/**
 * Butir yang dilatih di tab Huruf dan Kata: beberapa yang paling lemah (level terendah, lalu paling sering salah),
 * sisanya yang paling lama tidak dilatih. Butir yang sama kuatnya diurutkan acak, dan butir sesi terakhir
 * beristirahat satu sesi.
 */
export function practiceFocus(
  learned: readonly Item[],
  srs: Record<string, SrsItem>,
  size: number,
): Item[] {
  const last = (item: Item) => srs[item.id]?.last ?? 0
  const resting = lastSessionIds(
    learned.map((item) => item.id),
    srs,
    size,
  )
  const ranked = shuffle(learned)
  const weak = ranked
    .filter((item) => !resting.has(item.id))
    .sort((a, b) => {
      const left = srs[a.id]
      const right = srs[b.id]
      return (
        (left?.lvl ?? 0) - (right?.lvl ?? 0) ||
        errorRate(right) - errorRate(left) ||
        last(a) - last(b)
      )
    })
    .slice(0, WEAK)
  const rest = ranked.filter((item) => !weak.includes(item)).sort((a, b) => last(a) - last(b))
  return [...weak, ...rest].slice(0, size)
}
