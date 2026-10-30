import type { ExamContent, Item, Question } from './content'
import { TICKET_PER_STAGE } from './city'
import { shuffle } from './shuffle'

const TYPED = 4
const READINGS = 4

function sample<T>(list: T[], count: number, random: () => number): T[] {
  const copy = [...list]
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j] as T, copy[i] as T]
  }
  return copy.slice(0, count)
}

/**
 * Soal tes tiket ke kota berikutnya, sekitar 40 soal: dari ujian tiap tahap kota sebelumnya separuh dengan
 * bantuan dan separuh tanpa bantuan, lalu soal mengetik kata dan cara baca kanji (keduanya tanpa bantuan).
 * `itemIds` adalah butir yang diajarkan di kota itu, supaya soal ketik dan kanji tidak keluar dari materinya.
 */
export function ticketQuestions(
  exams: ExamContent[],
  dictionary: Record<string, Item>,
  itemIds: string[],
  random = Math.random,
): Question[] {
  const half = Math.ceil(TICKET_PER_STAGE / 2)
  const aided: Question[] = []
  const bare: Question[] = []
  for (const exam of exams) {
    const tag = (question: Question): Question => ({ ...question, id: `${exam.id}:${question.id}` })
    const unaided = exam.questions.filter((question) => question.bare)
    const withAid = exam.questions.filter((question) => !question.bare)
    const fromBare = Math.min(half, unaided.length)
    aided.push(...sample(withAid, TICKET_PER_STAGE - fromBare, random).map(tag))
    bare.push(...sample(unaided, fromBare, random).map(tag))
  }

  const items = itemIds.flatMap((id) => (dictionary[id] ? [dictionary[id]] : []))
  const words = items.filter(
    (item) => item.type === 'vocab' && item.meaning && item.audioText.length >= 2,
  )
  const typed = sample(words, TYPED, random).map((item, index): Question => ({
    id: `tiket-ketik-${index}`,
    type: 'L07',
    prompt: { id: item.meaning ?? '' },
    accept: item.jp === item.audioText ? [item.jp] : [item.jp, item.audioText],
    items: [item.id],
    bare: true,
  }))

  const byJp = Object.fromEntries(
    Object.values(dictionary)
      .filter((item) => item.type === 'vocab')
      .map((item) => [item.jp, item]),
  )
  const kanji = items.filter((item) => item.type === 'kanji' && item.example && byJp[item.example])
  const readingOf = (item: Item) => (item.example ? (byJp[item.example]?.audioText ?? '') : '')
  const readings = sample(kanji, READINGS, random).flatMap((item, index): Question[] => {
    const word = byJp[item.example ?? '']
    if (!word) return []
    const wrong = sample(
      kanji.filter(
        (other) => other !== item && readingOf(other) && readingOf(other) !== word.audioText,
      ),
      2,
      random,
    ).map(readingOf)
    if (wrong.length < 2) return []
    return [
      {
        id: `tiket-baca-${index}`,
        type: 'L04',
        reading: true,
        prompt: { id: word.meaning ?? '', jp: word.jp },
        choices: shuffle([word.audioText, ...wrong]),
        answer: word.audioText,
        items: [item.id],
        bare: true,
      },
    ]
  })

  return [...shuffle(aided), ...shuffle([...bare, ...typed, ...readings])]
}
