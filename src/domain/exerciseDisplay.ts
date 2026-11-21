export function exerciseSpelling(
  text: string,
  kana: string | undefined,
  learned: ReadonlySet<string>,
): string {
  const kanji = [...text].filter((char) => /\p{Script=Han}/u.test(char) && char !== '々')
  if (kanji.every((char) => learned.has(char))) return text
  if (!kana) throw new Error(`Missing exercise reading: ${text}`)
  return kana
}
