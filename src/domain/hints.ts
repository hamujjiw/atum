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
const CLAUSE_BREAK = /[。、？！?!.,\s「『（(【[]/
const UNKNOWN = 1000
/** Huruf yang tidak bisa mengawali kata: kana kecil dan tanda panjang selalu menempel ke huruf sebelumnya. */
const NO_START = /[ゃゅょぁぃぅぇぉゎャュョァィゥェォヮー]/

/**
 * Memotong teks jadi kata dari kamus. Pemotongan dipilih untuk seluruh kalimat: sesedikit mungkin huruf
 * yang tidak dikenal, lalu sesedikit mungkin kata, lalu hindari membelah pasangan kanji dan memperlakukan
 * はい di tengah klausa sebagai jawaban, lalu kata panjang lebih dulu. Dengan begitu コップはいくつ terbaca
 * コップ・は・いくつ dan あの人気の店 terbaca あの・人気・の・店.
 */
export function tokenize(text: string, dictionary: Map<string, Gloss>): Segment[] {
  let longest = 1
  for (const key of dictionary.keys()) {
    if (key.length > longest) longest = key.length
  }
  const chars = [...text]
  const n = chars.length
  const cost = Array<number>(n + 1).fill(Number.POSITIVE_INFINITY)
  const penalty = Array<number>(n + 1).fill(Number.POSITIVE_INFINITY)
  const from = Array<number>(n + 1).fill(0)
  const known = Array<boolean>(n + 1).fill(false)
  const lastSize = Array<number>(n + 1).fill(0)
  cost[0] = 0
  penalty[0] = 0
  const better = (nextCost: number, nextPenalty: number, size: number, end: number) => {
    const currentCost = cost[end] ?? Number.POSITIVE_INFINITY
    if (nextCost !== currentCost) return nextCost < currentCost
    const currentPenalty = penalty[end] ?? Number.POSITIVE_INFINITY
    if (nextPenalty !== currentPenalty) return nextPenalty < currentPenalty
    // Kalau sama baiknya, kata yang lebih panjang didahulukan: 母は jadi はは・は, bukan は・はは.
    return size < (lastSize[end] ?? 0)
  }
  for (let i = 0; i < n; i += 1) {
    const base = cost[i] ?? Number.POSITIVE_INFINITY
    if (base === Number.POSITIVE_INFINITY) continue
    const basePenalty = penalty[i] ?? 0
    const char = chars[i] ?? ''
    const prev = i > 0 ? (chars[i - 1] ?? '') : ''
    const isPunct = PUNCTUATION.test(char)
    const kanjiBreak = !isPunct && prev !== '' && KANJI.test(prev) && KANJI.test(char) ? 2 : 0
    const step = isPunct ? 0 : UNKNOWN
    if (better(base + step + 1, basePenalty + kanjiBreak, 1, i + 1)) {
      cost[i + 1] = base + step + 1
      penalty[i + 1] = basePenalty + kanjiBreak
      from[i + 1] = i
      known[i + 1] = false
      lastSize[i + 1] = 1
    }
    if (isPunct) continue
    for (let size = 1; size <= Math.min(longest, n - i); size += 1) {
      const word = chars.slice(i, i + size).join('')
      if (!dictionary.has(word)) continue
      if (NO_START.test(chars[i + size] ?? '')) continue
      const midYes = word === 'はい' && prev !== '' && !CLAUSE_BREAK.test(prev) ? 1 : 0
      if (better(base + 1, basePenalty + kanjiBreak + midYes, size, i + size)) {
        cost[i + size] = base + 1
        penalty[i + size] = basePenalty + kanjiBreak + midYes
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
