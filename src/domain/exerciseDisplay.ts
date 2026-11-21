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
