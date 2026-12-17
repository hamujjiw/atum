import { furiganaParts, hasKanji, pieces, tokenize, type Gloss, type Segment } from './hints.ts'
import { kanaToRomaji, katakanaToHiragana } from './romaji.ts'

/**
 * Bacaan per huruf (keputusan bagian 1, "Bantuan romaji"). Satu satuan adalah satu huruf kana (ゃゅょ dan kana
 * kecil lain menyatu dengan huruf sebelumnya, ー memperpanjang huruf sebelumnya, っ menyatu dengan huruf sesudahnya), satu kanji (atau satu
 * kelompok kanji kalau pembagian bacaannya tidak pasti), satu tanda baca, atau satu spasi.
 */
export type LetterKind = 'kana' | 'kanji' | 'mark' | 'space'

export interface LetterUnit {
  text: string
  kind: LetterKind
  /** Bacaan kana: huruf itu sendiri untuk kana, furigana untuk kanji. Kosong kalau tidak diketahui. */
  kana?: string
  /** Romaji satuan ini. Kosong untuk tanda baca dan spasi, atau kalau bacaannya tidak diketahui. */
  romaji?: string
}

export interface WordLetters {
  segment: Segment
  units: LetterUnit[]
}

/** Romaji mengikuti batas kata kamus, bukan batas furigana atau mora. */
export function romajiUnits(word: WordLetters): LetterUnit[] {
  const result: LetterUnit[] = []
  const suffix = /です(?:か)?$/.exec(word.segment.text)
  const boundaries = new Set<number>()
  if (suffix) {
    boundaries.add(suffix.index)
    if (suffix[0].endsWith('か')) boundaries.add(word.segment.text.length - 1)
  }
  let offset = 0
  let previousKana = ''
  for (const unit of word.units) {
    const previous = result.at(-1)
    if (unit.romaji && previous?.romaji && !boundaries.has(offset)) {
      previous.text += unit.text
      const separator = /[んン]$/.test(previousKana) && /^[aiueoy]/.test(unit.romaji) ? "'" : ''
      previous.romaji += separator + unit.romaji
    } else result.push({ ...unit })
    offset += unit.text.length
    previousKana = unit.kana ?? ''
  }
  if (result.length === 1 && result[0]?.romaji && word.segment.gloss?.romaji)
    result[0].romaji = word.segment.gloss.romaji
  return result
}

/** Bacaan kana tiap kanji (on dan kun, dalam hiragana), dipakai untuk membagi bacaan kelompok kanji. */
export type KanjiReadings = ReadonlyMap<string, readonly string[]>

const KANA = /[ぁ-ゖァ-ヺー]/
const KANJI = /[一-龯々〆]/
const SMALL = /[ゃゅょぁぃぅぇぉゎャュョァィゥェォヮ]/
const SOKUON = /[っッ]/
const SPACE = /\s/

function kindOf(char: string): LetterKind {
  if (SPACE.test(char)) return 'space'
  if (KANJI.test(char)) return 'kanji'
  if (KANA.test(char)) return 'kana'
  return 'mark'
}

/** Memecah teks tanpa kanji jadi satuan huruf. */
function kanaLetters(text: string): LetterUnit[] {
  const units: LetterUnit[] = []
  for (const char of text) {
    const kind = kindOf(char)
    const last = units.at(-1)
    // っ menyatu dengan bunyi sesudahnya sebagai konsonan ganda: っしゃ ssha, ッチ cchi.
    if (kind === 'kana' && last?.kind === 'kana' && /^[っッ]+$/.test(last.text)) {
      last.text += char
      last.kana = last.text
      continue
    }
    const joinable = kind === 'kana' && last?.kind === 'kana' && !SOKUON.test(last.text.slice(-1))
    if (joinable && (SMALL.test(char) || char === 'ー')) {
      last.text += char
      last.kana = last.text
      continue
    }
    // ー tanpa huruf kana di depannya (dalam penjelasan) adalah tanda, bukan huruf.
    if (char === 'ー' && last?.kind !== 'kana') {
      units.push({ text: char, kind: 'mark' })
      continue
    }
    units.push(kind === 'kana' ? { text: char, kind, kana: char } : { text: char, kind })
  }
  return units
}

const VOICED: Record<string, string[]> = {
  か: ['が'],
  き: ['ぎ'],
  く: ['ぐ'],
  け: ['げ'],
  こ: ['ご'],
  さ: ['ざ'],
  し: ['じ'],
  す: ['ず'],
  せ: ['ぜ'],
  そ: ['ぞ'],
  た: ['だ'],
  ち: ['ぢ', 'じ'],
  つ: ['づ', 'ず'],
  て: ['で'],
  と: ['ど'],
  は: ['ば', 'ぱ'],
  ひ: ['び', 'ぴ'],
  ふ: ['ぶ', 'ぷ'],
  へ: ['べ', 'ぺ'],
  ほ: ['ぼ', 'ぽ'],
}

/** Bentuk bacaan satu kanji di dalam kata: bacaan dasar, bunyi bersuara di depan (rendaku), dan っ di belakang. */
function variants(reading: string): string[] {
  const out = new Set([reading])
  const head = reading[0] ?? ''
  for (const voiced of VOICED[head] ?? []) out.add(voiced + reading.slice(1))
  for (const form of [...out]) {
    if (/[つくちき]$/.test(form) && form.length > 1) out.add(form.slice(0, -1) + 'っ')
  }
  return [...out]
}

/**
 * Membagi bacaan sekelompok kanji ke tiap kanjinya. Hanya kalau tepat ada satu pembagian yang cocok dengan
 * bacaan kanji yang dikenal; kalau tidak, kelompoknya tetap satu satuan (一人 ひとり).
 */
export function splitKanjiRun(
  run: string,
  reading: string,
  readings: KanjiReadings,
): { text: string; kana: string }[] {
  const chars = [...run]
  const whole = [{ text: run, kana: reading }]
  if (chars.length === 1) return whole
  const options = chars.map((char, index) => {
    const own = char === '々' ? readings.get(chars[index - 1] ?? '') : readings.get(char)
    return (own ?? []).flatMap(variants)
  })
  if (options.some((list) => list.length === 0)) return whole
  const found: string[][] = []
  const walk = (index: number, rest: string, taken: string[]) => {
    if (found.length > 1) return
    if (index === chars.length) {
      if (!rest) found.push(taken)
      return
    }
    for (const option of new Set(options[index])) {
      if (rest.startsWith(option)) walk(index + 1, rest.slice(option.length), [...taken, option])
    }
  }
  walk(0, katakanaToHiragana(reading), [])
  const only = found.length === 1 ? found[0] : undefined
  if (!only) return whole
  return chars.map((char, index) => ({ text: char, kana: only[index] ?? '' }))
}

const MACRON: Record<string, string> = { a: 'ā', i: 'ī', u: 'ū', e: 'ē', o: 'ō' }

/** Konsonan yang digandakan っ: huruf pertama romaji berikutnya (ッチ jadi cchi). */
function doubled(next: string | undefined): string {
  if (!next || !/^[a-z]/.test(next) || /^[aiueo]/.test(next)) return "'"
  return next[0] ?? ''
}

/** Romaji satu satuan; `next` adalah romaji satuan sesudahnya, untuk っ di ujung. */
function romajiOfKana(kana: string, next: string | undefined): string {
  let body = katakanaToHiragana(kana)
  let long = 0
  while (body.endsWith('ー')) {
    body = body.slice(0, -1)
    long += 1
  }
  const sokuon = body.endsWith('っ')
  if (sokuon) body = body.slice(0, -1)
  // っ di depan satuan (っしゃ, っち): konsonan pertama digandakan apa adanya, jadi ッチ cchi, bukan tchi.
  const lead = /^っ+/.exec(body)?.[0].length ?? 0
  const rest = kanaToRomaji(body.slice(lead).replace(/ん(?=[あいうえおやゆよ])/g, "ん'"))
  let out = lead ? doubled(rest).repeat(lead) + rest : rest
  if (long > 0) out = out.replace(/[aiueo]$/, (vowel) => MACRON[vowel] ?? vowel)
  if (sokuon) out += doubled(next)
  return out
}

const plain = (romaji: string) =>
  romaji
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[\s'-]/g, '')
    .toLowerCase()

/** Satuan huruf satu potongan kata (romaji diisi belakangan, setelah semua satuan teks diketahui). */
function wordUnits(segment: Segment, readings: KanjiReadings): LetterUnit[] {
  const { text, gloss } = segment
  if (!hasKanji(text)) return kanaLetters(text)
  const reading = gloss?.kana
  const units: LetterUnit[] = []
  if (!reading) {
    for (const char of text)
      units.push(
        ...(KANJI.test(char) ? [{ text: char, kind: 'kanji' as const }] : kanaLetters(char)),
      )
    return units
  }
  for (const part of furiganaParts(text, reading)) {
    if (part.reading === undefined) {
      units.push(...kanaLetters(part.text))
      continue
    }
    for (const piece of splitKanjiRun(part.text, part.reading, readings))
      units.push({ text: piece.text, kind: 'kanji', kana: piece.kana })
  }
  return units
}

/** Partikel: は dibaca wa dan へ dibaca e kalau romaji kamus kata itu berakhir begitu; を selalu o. */
function applyParticles(units: LetterUnit[], gloss: Gloss | undefined) {
  for (const unit of units) if (unit.text === 'を' || unit.text === 'ヲ') unit.romaji = 'o'
  const reading = gloss?.romaji ? plain(gloss.romaji) : ''
  const last = units.at(-1)
  if (!reading || !last) return
  if (last.text === 'は' && reading.endsWith('wa')) last.romaji = 'wa'
  if (last.text === 'へ' && reading.endsWith('e') && !reading.endsWith('he')) last.romaji = 'e'
}

/**
 * Memecah teks jadi kata (potongan kamus, untuk arti ketuk) dan tiap kata jadi satuan huruf beserta bacaannya.
 * Dipakai semua tampilan teks Jepang yang berbantuan baca, dan oleh pemeriksaan konten.
 */
export function readingLetters(
  text: string,
  dictionary: ReadonlyMap<string, Gloss>,
  readings: KanjiReadings,
): WordLetters[] {
  const words = pieces(tokenize(text, dictionary as Map<string, Gloss>)).map((segment) => ({
    segment,
    units: wordUnits(segment, readings),
  }))
  const all = words.flatMap((word) => word.units)
  const spoken = all.filter((unit) => unit.kana)
  // Dari belakang, supaya っ di ujung satuan tahu bunyi sesudahnya.
  for (let index = spoken.length - 1; index >= 0; index -= 1) {
    const unit = spoken[index]
    if (!unit?.kana) continue
    const next = all[all.indexOf(unit) + 1]
    const nextRomaji = next?.kana ? next.romaji : undefined
    unit.romaji = romajiOfKana(unit.kana, nextRomaji)
  }
  for (const word of words) applyParticles(word.units, word.segment.gloss)
  return words
}

/** Satuan yang perlu bacaan tapi tidak punya: kana tanpa romaji, atau kanji tanpa kana. */
export function missingReadings(words: WordLetters[]): LetterUnit[] {
  return words.flatMap((word) =>
    word.units.filter(
      (unit) =>
        (unit.kind === 'kana' || unit.kind === 'kanji') &&
        (!unit.romaji || /[^a-zāīūēō']/.test(unit.romaji) || (unit.kind === 'kanji' && !unit.kana)),
    ),
  )
}

/** Peta bacaan kanji dari kolom `on` dan `kun` (okurigana dalam kurung atau setelah titik dibuang). */
export function kanjiReadingMap(
  items: readonly { type: string; jp: string; on?: string; kun?: string }[],
): Map<string, string[]> {
  const map = new Map<string, string[]>()
  for (const item of items) {
    if (item.type !== 'kanji') continue
    const list = [item.on ?? '', item.kun ?? '']
      .flatMap((field) => field.split(/[、,・]/))
      .map((reading) =>
        katakanaToHiragana(
          reading
            .replace(/[（(].*?[）)]|[.．].*$/g, '')
            .trim()
            .replace(/^-+|-+$/g, ''),
        ),
      )
      .filter(Boolean)
    map.set(item.jp, [...new Set(list)])
  }
  return map
}

/** Pengaturan bacaan cuma Nyala atau Mati; nilai lama 'auto' (dan true) dibaca Nyala, kosong juga Nyala. */
export function aidOn(value: unknown): boolean {
  return value !== 'never' && value !== false
}

export interface RubySpan {
  text: string
  reading: string
}

export interface KanjiPart {
  text: string
  reading: string | undefined
  /** Pecahan per kanji di dalam satu ruby jukugo (JIS X 4051); untuk jukujikun berisi satu entri utuh. */
  spans?: RubySpan[]
}

/**
 * Bagian furigana untuk satu segmen teks berkanji (jukugo ruby JIS X 4051):
 * - Bagian non-kanji dan kanji yang sudah dipelajari tampil tanpa furigana.
 * - Kanji belum dipelajari yang berurutan tetap digabung menjadi satu <ruby> utuh (月曜日 → げつようび),
 *   dengan `spans` per kanji (`月→げつ`, `曜→よう`, `日→び`) agar tiap bacaan sejajar di atas kanjinya sendiri.
 * - Bacaan jukujikun yang tak terpisahkan (今日→きょう, 明日→あした, 大人→おとな) memiliki satu entri `spans`
 *   utuh sehingga tetap terpusat sebagai satu blok.
 */
export function unreadKanjiPartsFor(
  { text, gloss }: Segment,
  isKanjiLearned: (char: string) => boolean,
  readings: KanjiReadings,
): KanjiPart[] {
  if (!gloss?.kana || !hasKanji(text)) return [{ text, reading: undefined }]
  const raw = furiganaParts(text, gloss.kana).flatMap<KanjiPart>((part) => {
    if (!part.reading) return [{ text: part.text, reading: undefined }]
    const chars = [...part.text]
    const known = (char: string, index: number) =>
      !hasKanji(char) || isKanjiLearned(char === '々' ? (chars[index - 1] ?? char) : char)
    if (chars.every(known)) return [{ text: part.text, reading: undefined }]
    const split = splitKanjiRun(part.text, part.reading, readings)
    let offset = 0
    return split.map(({ text: piece, kana }) => {
      const pieceChars = [...piece]
      const pieceKnown = pieceChars.every((char, index) => known(char, offset + index))
      offset += pieceChars.length
      if (pieceKnown) return { text: piece, reading: undefined }
      return { text: piece, reading: kana, spans: [{ text: piece, reading: kana }] }
    })
  })
  return raw.reduce<KanjiPart[]>((merged, part) => {
    const last = merged.at(-1)
    if (last?.reading && part.reading) {
      const leftSpans = last.spans ?? [{ text: last.text, reading: last.reading }]
      const rightSpans = part.spans ?? [{ text: part.text, reading: part.reading }]
      merged[merged.length - 1] = {
        text: last.text + part.text,
        reading: last.reading + part.reading,
        spans: [...leftSpans, ...rightSpans],
      }
    } else if (last && !last.reading && !part.reading) {
      merged[merged.length - 1] = { text: last.text + part.text, reading: undefined }
    } else {
      merged.push(part)
    }
    return merged
  }, [])
}
