import { wordMora } from './ruby'

export interface Gloss {
  romaji: string
  meaning: string
  id?: string
  /** Bacaan kana untuk kata berkanji, dipakai sebagai furigana. */
  kana?: string
}

export interface Segment {
  text: string
  gloss?: Gloss
}

const PUNCTUATION = /[。、？！?!.,\s]/
const UNKNOWN = 1000

/**
 * Memotong teks jadi kata dari kamus. Pemotongan dipilih untuk seluruh kalimat: sesedikit mungkin huruf
 * yang tidak dikenal, lalu sesedikit mungkin kata, lalu kata panjang lebih dulu. Dengan begitu ジュースはいくら terbaca ジュース・は・いくら,
 * bukan ジュース・はい・くら.
 */
export function tokenize(text: string, dictionary: Map<string, Gloss>): Segment[] {
  const longest = Math.max(1, ...[...dictionary.keys()].map((key) => key.length))
  const chars = [...text]
  const n = chars.length
  const cost = Array<number>(n + 1).fill(Number.POSITIVE_INFINITY)
  const from = Array<number>(n + 1).fill(0)
  const known = Array<boolean>(n + 1).fill(false)
  const lastSize = Array<number>(n + 1).fill(0)
  cost[0] = 0
  for (let i = 0; i < n; i += 1) {
    const base = cost[i] ?? Number.POSITIVE_INFINITY
    if (base === Number.POSITIVE_INFINITY) continue
    const char = chars[i] ?? ''
    const step = PUNCTUATION.test(char) ? 0 : UNKNOWN
    const next = cost[i + 1] ?? Number.POSITIVE_INFINITY
    if (base + step + 1 < next || (base + step + 1 === next && (lastSize[i + 1] ?? 0) > 1)) {
      cost[i + 1] = base + step + 1
      from[i + 1] = i
      known[i + 1] = false
      lastSize[i + 1] = 1
    }
    if (step === 0) continue
    for (let size = 1; size <= Math.min(longest, n - i); size += 1) {
      if (!dictionary.has(chars.slice(i, i + size).join(''))) continue
      const current = cost[i + size] ?? Number.POSITIVE_INFINITY
      // Kalau sama baiknya, kata yang lebih panjang didahulukan: 母は jadi はは・は, bukan は・はは.
      if (base + 1 < current || (base + 1 === current && size < (lastSize[i + size] ?? 0))) {
        cost[i + size] = base + 1
        from[i + size] = i
        known[i + size] = true
        lastSize[i + size] = size
      }
    }
  }
  const pieces: { text: string; known: boolean }[] = []
  for (let end = n; end > 0; end = from[end] ?? 0) {
    pieces.unshift({ text: chars.slice(from[end], end).join(''), known: known[end] ?? false })
  }
  const segments: Segment[] = []
  let plain = ''
  for (const piece of pieces) {
    if (!piece.known) {
      plain += piece.text
      continue
    }
    if (plain) segments.push({ text: plain })
    plain = ''
    segments.push({ text: piece.text, gloss: dictionary.get(piece.text) })
  }
  if (plain) segments.push({ text: plain })
  return segments
}

const KANJI = /[一-龯々]/
const KANJI_RUN = /[一-龯々]+|[^一-龯々]+/g

export const hasKanji = (text: string) => KANJI.test(text)

interface FuriganaPart {
  text: string
  reading?: string
}

/**
 * Membagi kata berkanji jadi bagian kanji (dengan bacaannya) dan bagian kana. Contoh: お父さん + おとうさん
 * menjadi お, 父(とう), さん. Kalau tidak bisa dicocokkan, seluruh kata diberi satu furigana.
 */
export function furiganaParts(text: string, kana: string): FuriganaPart[] {
  const runs = text.match(KANJI_RUN) ?? [text]
  const escape = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const pattern = new RegExp(
    `^${runs.map((run) => (KANJI.test(run) ? '(.+)' : escape(run))).join('')}$`,
  )
  const match = pattern.exec(kana)
  if (!match) return [{ text, reading: kana }]
  let group = 1
  return runs.map((run) => {
    if (!KANJI.test(run)) return { text: run }
    const reading = match[group] ?? ''
    group += 1
    return { text: run, reading }
  })
}

export const isKanjiWord = (segment: Segment) =>
  Boolean(segment.gloss?.kana) && hasKanji(segment.text)

const PIECES = /[。、？！?!.,\s]+|[^。、？！?!.,\s]+/g
export const isWord = (text: string) => !/^[。、？！?!.,\s]+$/.test(text)

/**
 * Potongan yang tampil: kata dari kamus utuh, sedangkan huruf di luar kamus dipisah jadi tanda baca dan
 * kata supaya tanda baca tidak ikut diberi bacaan.
 */
export function pieces(segments: Segment[]): Segment[] {
  return segments.flatMap((segment) =>
    segment.gloss
      ? [segment]
      : (segment.text.match(PIECES) ?? []).map((text): Segment => ({ text })),
  )
}

/**
 * Apakah tampilan ini memakai romaji. Berlaku untuk semua teks yang tampil bersama: kalau satu kata perlu
 * romaji (bacaan kana kata berkanji ikut dihitung), semuanya romaji kata utuh dan tidak ada furigana kana.
 * `furigana` false (soal cara baca kanji) mengecualikan kata berkanji.
 */
export function romajiModeFor(
  texts: string[],
  dictionary: Map<string, Gloss>,
  needsRomaji: (mora: string) => boolean,
  furigana = true,
): boolean {
  return texts.some((text) =>
    pieces(tokenize(text, dictionary)).some((segment) => {
      if (!isWord(segment.text)) return false
      const kanji = isKanjiWord(segment)
      if (!furigana && hasKanji(segment.text)) return false
      const kana = kanji ? (segment.gloss?.kana ?? segment.text) : segment.text
      return wordMora(kana, kanji ? undefined : segment.gloss?.romaji).some((unit) =>
        needsRomaji(unit.text),
      )
    }),
  )
}
