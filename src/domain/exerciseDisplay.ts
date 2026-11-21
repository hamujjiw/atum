import { readingLetters, type KanjiReadings } from './readingLetters'

const characters = (text: string) =>
  [...text].filter((char) => /\p{Script=Han}/u.test(char) && char !== '々')

export function learnedKanjiOf(items: Readonly<Record<string, { lvl: number }>>): Set<string> {
  return new Set(
    Object.entries(items).flatMap(([id, item]) =>
      id.startsWith('kanji:') && item.lvl > 0 ? [id.slice('kanji:'.length)] : [],
    ),
  )
}

export function exerciseSpelling(
  text: string,
  kana: string | undefined,
  learned: ReadonlySet<string>,
): string {
  const kanji = characters(text)
  if (kanji.every((char) => learned.has(char))) return text
  if (!kana) throw new Error(`Missing exercise reading: ${text}`)
  return kana
}

export function referenceSpelling(
  text: string,
  kana: string,
  learned: ReadonlySet<string>,
  readings: KanjiReadings,
): { text: string; reading?: string }[] {
  const dictionary = new Map([[text, { kana, meaning: '', romaji: '' }]])
  return readingLetters(text, dictionary, readings)
    .flatMap((word) => word.units)
    .map((unit) => {
      if (unit.kind !== 'kanji') return { text: unit.text }
      return characters(unit.text).every((char) => learned.has(char))
        ? { text: unit.text, reading: unit.kana }
        : { text: unit.kana ?? exerciseSpelling(unit.text, undefined, learned) }
    })
}
