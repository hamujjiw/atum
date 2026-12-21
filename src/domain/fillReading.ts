import { furiganaParts, hasKanji, tokenize, type Gloss } from './hints.ts'
import { splitKanjiRun, type KanjiReadings } from './readingLetters.ts'

const ONLY_KANJI = /^[一-龯々]+$/

/** Satuan bacaan sebuah kata berkanji: satu huruf kana, satu kanji, atau sekelompok kanji yang bacaannya tidak bisa dibagi. */
interface Cell {
  end: number
  kana: string
}

function cellsOf(text: string, kana: string, readings: KanjiReadings): Cell[] | undefined {
  const cells: Cell[] = []
  let end = 0
  for (const part of furiganaParts(text, kana)) {
    if (part.reading === undefined) {
      for (const char of part.text) {
        end += char.length
        cells.push({ end, kana: char })
      }
      continue
    }
    // Kana kata tidak cocok dengan tulisannya (furiganaParts mengembalikan satu bagian utuh): tidak bisa dipotong.
    if (!ONLY_KANJI.test(part.text)) return undefined
    for (const piece of splitKanjiRun(part.text, part.reading, readings)) {
      end += piece.text.length
      cells.push({ end, kana: piece.kana })
    }
  }
  return cells
}

/** Bacaan potongan [from, to) sebuah kata; tidak ada kalau potongannya jatuh di tengah satu satuan bacaan. */
function pieceReading(cells: Cell[], from: number, to: number): string | undefined {
  let reading = ''
  let start = 0
  for (const cell of cells) {
    const { end } = cell
    if (end > from && start < to) {
      if (start < from || end > to) return undefined
      reading += cell.kana
    }
    start = end
  }
  return reading
}

/**
 * Kamus tampilan untuk soal yang memotong kalimat di rumpang (soal isian Paw, Latihan soal tata bahasa). Kata berkanji
 * bisa terbelah di rumpang: 買っ dari 買って, 忘れ dari 忘れてしまいました, 高 dari 高すぎます. Potongan itu bukan kata
 * kamus, jadi tiap kanjinya jatuh ke bacaan kanji tunggal (買 ばい, 高 こう, 忘 ぼう) padahal di kalimat utuh dibaca か,
 * たか, わす. Kalimat utuh (sebelum + jawaban + sesudah) dipotong lewat kamus, dan potongan kata yang terbelah
 * ditambahkan ke kamus dengan bacaan potongannya. Kamus ini hanya untuk membaca bagian sebelum dan sesudah soal itu.
 */
export function fillDictionary(
  before: string,
  answer: string,
  after: string,
  dictionary: ReadonlyMap<string, Gloss>,
  readings: KanjiReadings,
): ReadonlyMap<string, Gloss> {
  const whole = before + answer + after
  const left = before.length
  const right = left + answer.length
  // Potongan yang sama bacaannya berbeda di dua kata (sangat jarang): tidak diberi entri, supaya tidak salah baca.
  const found = new Map<string, Gloss | null>()
  let offset = 0
  for (const segment of tokenize(whole, dictionary as Map<string, Gloss>)) {
    const start = offset
    const end = start + segment.text.length
    offset = end
    const { gloss } = segment
    if (!gloss?.kana || !hasKanji(segment.text)) continue
    let cells: Cell[] | undefined
    for (const [from, to] of [
      [start, Math.min(end, left)],
      [Math.max(start, right), end],
    ] as const) {
      if (from >= to || (from === start && to === end)) continue
      const text = whole.slice(from, to)
      if (!hasKanji(text)) continue
      cells ??= cellsOf(segment.text, gloss.kana, readings)
      const kana = cells && pieceReading(cells, from - start, to - start)
      if (kana === undefined) continue
      const known = found.get(text)
      found.set(
        text,
        known === undefined || known?.kana === kana ? { ...gloss, kana, romaji: '' } : null,
      )
    }
  }
  const extra = [...found].filter((entry): entry is [string, Gloss] => entry[1] !== null)
  return extra.length ? new Map([...dictionary, ...extra]) : dictionary
}

/**
 * Kamus tampilan untuk ubin soal susun: tiap ubin diberi furigana sendiri, padahal bacaan kanji bisa bergantung pada
 * kata di sebelahnya (人 dibaca にん di 五人, 何 dibaca なん di 何ですか). Kalimat jawaban utuh dipotong lewat kamus,
 * lalu tiap ubin yang jatuh di dalam satu kata mendapat bacaan dari kata itu. Ubin pengecoh tetap memakai kamus biasa.
 */
export function tileDictionary(
  tokens: readonly string[],
  dictionary: ReadonlyMap<string, Gloss>,
  readings: KanjiReadings,
): ReadonlyMap<string, Gloss> {
  const whole = tokens.join('')
  const ranges: [number, number][] = []
  let at = 0
  for (const token of tokens) {
    ranges.push([at, at + token.length])
    at += token.length
  }
  const found = new Map<string, Gloss | null>()
  let offset = 0
  for (const segment of tokenize(whole, dictionary as Map<string, Gloss>)) {
    const start = offset
    const end = start + segment.text.length
    offset = end
    const { gloss } = segment
    if (!gloss?.kana || !hasKanji(segment.text)) continue
    let cells: Cell[] | undefined
    for (const [from, to] of ranges) {
      if (from < start || to > end) continue
      const text = whole.slice(from, to)
      if (!hasKanji(text)) continue
      const exact = from === start && to === end
      let kana: string | undefined = gloss.kana
      if (!exact) {
        cells ??= cellsOf(segment.text, gloss.kana, readings)
        kana = cells && pieceReading(cells, from - start, to - start)
      }
      if (kana === undefined) continue
      const known = found.get(text)
      found.set(
        text,
        known === undefined || known?.kana === kana
          ? { ...gloss, kana, romaji: exact ? gloss.romaji : '' }
          : null,
      )
    }
  }
  const extra = [...found].filter((entry): entry is [string, Gloss] => entry[1] !== null)
  return extra.length ? new Map([...dictionary, ...extra]) : dictionary
}
