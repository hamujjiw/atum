import { hasKanji, isKanjiWord, isWord, pieces, tokenize, type Gloss } from './hints'
import { wordMora } from './ruby'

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
