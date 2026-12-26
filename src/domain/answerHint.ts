import slips from '../../content/pattern-slips.json' with { type: 'json' }
import type { PatternRef } from './content'

type Text = { id: string; en: string }
interface Row extends Text {
  /** Bagian pola yang kena; grup pertama adalah konteks di depannya, awalan `=` satu partikel utuh (boleh diikuti syarat kata sesudahnya). */
  on: string
  /** Baris hanya untuk tulisan pengguna yang cocok; tanpa ini baris dilewati kalau bagian itu sudah ditulisnya. */
  given?: string
}

export interface AnswerHint {
  /** Letak huruf jawaban benar yang berbeda dari jawaban pengguna. */
  marked: ReadonlySet<number>
  /** Alasan satu baris; kosong kalau yang salah bukan bagian polanya, misalnya hanya salah kata benda. */
  reason?: Text
}

const rowsByPattern = slips as Record<string, Row[] | undefined>
const paws = Object.keys(rowsByPattern).map((id) =>
  Number(id.slice('paw-'.length, id.indexOf(':'))),
)
/** Petunjuk baru ada sampai Paw ini; Paw sesudahnya memakai lembar lama. */
export const HINT_LAST_PAW = Math.max(...paws)

/** Kunci pola bisa dipakai lagi di Paw lain (`ask` di Paw 2, 3, dan 7): yang terbaru sampai Paw soalnya didahulukan. */
function rowsFor({ paw, key }: PatternRef): Row[] {
  if (!key || paw > HINT_LAST_PAW) return []
  return Array.from({ length: paw }, (_, back) => paw - back).flatMap(
    (number) => rowsByPattern[`paw-${String(number).padStart(2, '0')}:${key}`] ?? [],
  )
}

interface Change {
  /** Huruf jawaban benar yang tidak ada di jawaban pengguna. */
  chars: Set<number>
  /** Letak sisipan: pengguna menulis huruf tambahan sebelum huruf ini. */
  inserts: Set<number>
}

/**
 * Selisih dua urutan. Awal dan akhir yang sama dipasangkan dulu, baru sisanya lewat bagian sama terpanjang, supaya
 * がくせいです dan がくせいじゃないです berbeda di satu tempat, bukan tercecer di huruf yang kebetulan sama.
 */
function changes(answer: readonly string[], given: readonly string[]): Change {
  const change: Change = { chars: new Set(), inserts: new Set() }
  let head = 0
  while (head < answer.length && head < given.length && answer[head] === given[head]) head += 1
  let i = answer.length
  let j = given.length
  while (i > head && j > head && answer[i - 1] === given[j - 1]) {
    i -= 1
    j -= 1
  }
  const same: number[][] = Array.from({ length: i + 1 }, () => Array<number>(j + 1).fill(0))
  for (let row = head + 1; row <= i; row += 1)
    for (let col = head + 1; col <= j; col += 1)
      same[row]![col] =
        answer[row - 1] === given[col - 1]
          ? same[row - 1]![col - 1]! + 1
          : Math.max(same[row - 1]![col]!, same[row]![col - 1]!)
  while (i > head || j > head) {
    if (i > head && j > head && answer[i - 1] === given[j - 1]) {
      i -= 1
      j -= 1
    } else if (j > head && (i === head || same[i]![j - 1]! >= same[i - 1]![j]!)) {
      change.inserts.add(i)
      j -= 1
    } else {
      change.chars.add(i - 1)
      i -= 1
    }
  }
  return change
}

/** Baris alasan pertama yang bagiannya kena. Partikel (`=に`) harus kata utuh dan hurufnya sendiri yang berbeda. */
function reasonOf(
  rows: Row[],
  words: readonly string[],
  change: Change,
  given: string,
): Text | undefined {
  const text = words.join('')
  const hit = (from: number, to: number) => {
    for (const at of change.chars) if (at >= from && at < to) return true
    // Sisipan di tepi yang bersebelahan dengan huruf berbeda berarti kata sebelahnya yang tertukar, bukan bagian ini.
    for (const at of change.inserts)
      if (
        at >= from &&
        at <= to &&
        !(at === from && change.chars.has(from - 1)) &&
        !(at === to && change.chars.has(to))
      )
        return true
    return false
  }
  const row = rows.find(({ on, given: slip }) => {
    if (slip && !new RegExp(slip, 'u').test(given)) return false
    if (on.startsWith('=')) {
      const next = new RegExp(`^${on.slice(2)}`, 'u')
      let at = 0
      return words.some((word) => {
        const from = at
        at += word.length
        return word === on[1] && change.chars.has(from) && next.test(text.slice(at))
      })
    }
    return [...text.matchAll(new RegExp(on, 'gu'))].some((match) => {
      const from = match.index + (match[1]?.length ?? 0)
      const part = match[0].slice(match[1]?.length ?? 0)
      return hit(from, from + part.length) && (slip !== undefined || !given.includes(part))
    })
  })
  return row && { id: row.id, en: row.en }
}

/** Kata yang kurang atau berlebih, tanpa memedulikan urutan. */
function missingWords(words: readonly string[], other: readonly string[]): number[] {
  const left = [...other]
  return words.flatMap((word, index) => {
    const at = left.indexOf(word)
    if (at === -1) return [index]
    left.splice(at, 1)
    return []
  })
}

const startsOf = (words: readonly string[]) => {
  let at = 0
  return words.map((word) => {
    const start = at
    at += word.length
    return start
  })
}

/** Soal susun: `options` berisi susunan yang diterima, yang pertama adalah yang ditampilkan. */
export function orderHint(
  options: readonly (readonly string[])[],
  given: readonly string[],
  ref: PatternRef,
): AnswerHint {
  const shown = options[0]!
  const starts = startsOf(shown)
  const byOption = options.map((option) => ({ option, change: changes(option, given) }))
  const nearest = byOption.reduce((best, next) =>
    next.change.chars.size < best.change.chars.size ? next : best,
  )
  // Susunan lain yang lebih dekat menentukan kata mana yang salah; kata yang sama dicari di susunan yang tampil.
  const taken = new Set<number>()
  const places = [...nearest.change.chars].flatMap((index) => {
    if (nearest.option === shown) return [index]
    const at = shown.findIndex((word, place) => word === nearest.option[index] && !taken.has(place))
    if (at === -1) return []
    taken.add(at)
    return [at]
  })
  const marked = new Set<number>()
  if (places.length < shown.length)
    for (const place of places)
      for (let at = 0; at < shown[place]!.length; at += 1) marked.add(starts[place]! + at)

  // Alasan hanya untuk kata yang tertukar kata lain. Kata yang benar tapi salah tempat cukup ditandai.
  const extra = missingWords(given, shown).map((index) => given[index]!)
  const change: Change = { chars: new Set(), inserts: new Set() }
  for (const place of missingWords(shown, given)) {
    const word = [...shown[place]!]
    const closest = extra
      .map((other) => changes(word, [...other]))
      .reduce<Change | undefined>(
        (best, next) => (!best || next.chars.size < best.chars.size ? next : best),
        undefined,
      ) ?? { chars: new Set(word.keys()), inserts: new Set<number>() }
    // Sisipan tetap dihitung milik kata ini, bukan kata di sebelahnya.
    for (const at of [...closest.chars, ...closest.inserts])
      change.chars.add(starts[place]! + Math.min(at, word.length - 1))
  }
  return { marked, reason: reasonOf(rowsFor(ref), shown, change, extra.join('、')) }
}

/** Soal pilih: pilihannya sudah berwarna di layar, jadi cukup alasannya. `before` dan `after` untuk soal isian. */
export function choiceReason(
  words: readonly string[],
  given: string,
  ref: PatternRef,
  before = '',
  after = '',
): Text | undefined {
  const text = words.join('')
  const change = changes([...text], [...given])
  // Kalimat yang nyaris seluruhnya berbeda tidak punya satu bagian yang salah.
  if (!before && !after && change.chars.size > text.length / 2) return undefined
  const shift = (places: Set<number>) => new Set([...places].map((at) => at + before.length))
  return reasonOf(
    rowsFor(ref),
    [before, ...words, after],
    { chars: shift(change.chars), inserts: shift(change.inserts) },
    given,
  )
}

/**
 * Soal ketik: `words` adalah kata jawaban contoh beserta bacaannya, `given` jawaban pengguna dalam bacaan yang sama.
 * Kosong kalau jawabannya terlalu berbeda dari contoh untuk ditunjuk bagian mana yang salah.
 */
export function typedHint(
  words: readonly { text: string; kana: string }[],
  given: string,
  ref: PatternRef,
): AnswerHint | undefined {
  const kana = words.map((word) => word.kana)
  const change = changes([...kana.join('')], [...given])
  const marked = new Set<number>()
  let at = 0
  let from = 0
  let wrong = 0
  let count = 0
  for (const word of words) {
    const touched = [...word.kana].some((_, index) => change.chars.has(from + index))
    if (touched) {
      wrong += word.kana.length
      count += 1
      for (let index = 0; index < word.text.length; index += 1) marked.add(at + index)
    }
    at += word.text.length
    from += word.kana.length
  }
  if (change.chars.size > from / 2 || (count > 1 && wrong > from / 2)) return undefined
  const reason = reasonOf(rowsFor(ref), kana, change, given)
  return marked.size || reason ? { marked, reason } : undefined
}
