import type { Item, Question } from './content'
import { katakanaToHiragana } from './romaji'

const kanaSound = (text: string) =>
  katakanaToHiragana(text).replaceAll('を', 'お').replaceAll('ぢ', 'じ').replaceAll('づ', 'ず')

/** Di luar tahap kana, uji bunyi lewat klip huruf, bukan tulisan romaji. */
export function kanaListeningQuestion(
  question: Question,
  dictionary: Record<string, Item>,
): Question {
  if (question.type !== 'L01' && question.type !== 'L04') return question
  const target = question.items
    .map((id) => dictionary[id])
    .find(
      (item) =>
        item?.type === 'kana' &&
        item.jp === (question.type === 'L01' ? question.prompt.jp : question.answer),
    )
  if (!target) return question
  if (
    question.type === 'L01'
      ? !question.choices.some((choice) => /[a-z]/i.test(choice))
      : question.prompt.id !== target.romaji
  )
    return question
  const katakana = target.id.startsWith('kana:kata:')
  const letters = Object.values(dictionary).filter(
    (item) =>
      item.type === 'kana' &&
      item.id.startsWith('kana:kata:') === katakana &&
      (item.id === target.id ||
        (item.romaji !== target.romaji && kanaSound(item.jp) !== kanaSound(target.jp))),
  )
  const mapped = question.choices.flatMap((choice) => {
    const item = letters.find((item) => item.jp === choice || item.romaji === choice)
    return item ? [item.jp] : []
  })
  return {
    id: question.id,
    type: 'L02',
    audioText: target.jp,
    choices: [...new Set([target.jp, ...mapped, ...letters.map((item) => item.jp)])].slice(
      0,
      question.choices.length,
    ),
    answer: target.jp,
    items: question.items,
    bare: question.bare,
  }
}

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
