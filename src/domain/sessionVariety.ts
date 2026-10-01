import type { ChoiceQuestionL02, ChoiceQuestionL03, ChoiceQuestionL04, Question } from './content'
import { shuffle } from './shuffle'
import { isOneMora } from './voice'

/** Peluang soal latihan diganti bentuknya. Soal kembar (bentuk dan butir sama) selalu diganti. */
const RESHAPE_CHANCE = 0.4

interface Entry {
  jp: string
  meaning: string
  items: string[]
}

type Format = 'meaning' | 'pick' | 'listen'

const sameItems = (a: string[], b: string[]) =>
  a.length === b.length && a.every((id) => b.includes(id))

/** Pasangan kalimat Jepang dan artinya dari soal yang isinya bisa dibentuk ulang. */
function entryOf(question: Question): Entry | null {
  if (question.instruction || question.items.every((id) => id.startsWith('kanji:'))) return null
  if (question.type === 'L03')
    return { jp: question.prompt.jp, meaning: question.answer, items: question.items }
  if (question.type === 'L04' && !question.layout && !question.reading && !question.prompt.jp)
    return { jp: question.answer, meaning: question.prompt.id, items: question.items }
  if (question.type === 'L06' && 'id' in question.prompt && !question.kana)
    return { jp: question.tokens.join(''), meaning: question.prompt.id, items: question.items }
  return null
}

function reshape(question: Question, entry: Entry, bank: Entry[]): Question | null {
  const others = shuffle(
    bank.filter((other) => other.jp !== entry.jp && other.meaning !== entry.meaning),
  )
  const jps = [...new Set(others.map((other) => other.jp))].slice(0, 3)
  const meanings = [...new Set(others.map((other) => other.meaning))].slice(0, 3)
  const formats: Format[] = []
  if (question.type !== 'L03' && meanings.length >= 2) formats.push('meaning')
  if (question.type !== 'L04' && jps.length >= 2) formats.push('pick')
  if (!question.bare && jps.length >= 2 && !isOneMora(entry.jp)) formats.push('listen')
  const format = formats[Math.floor(Math.random() * formats.length)]
  const base = { id: `${question.id}~${format}`, items: entry.items }
  if (format === 'meaning')
    return {
      ...base,
      type: 'L03',
      prompt: { jp: entry.jp },
      choices: shuffle([entry.meaning, ...meanings]),
      answer: entry.meaning,
    } satisfies ChoiceQuestionL03
  if (format === 'pick')
    return {
      ...base,
      type: 'L04',
      prompt: { id: entry.meaning },
      choices: shuffle([entry.jp, ...jps]),
      answer: entry.jp,
    } satisfies ChoiceQuestionL04
  if (format === 'listen')
    return {
      ...base,
      type: 'L02',
      audioText: entry.jp,
      choices: shuffle([entry.jp, ...jps]),
      answer: entry.jp,
    } satisfies ChoiceQuestionL02
  return null
}

/** Mengacak urutan sambil menghindari jenis soal atau butir yang sama berdempetan. */
function spread(questions: Question[]): Question[] {
  const rest = shuffle(questions)
  const out: Question[] = []
  while (rest.length > 0) {
    const last = out.at(-1)
    const pick = rest.findIndex(
      (question) =>
        !last || (question.type !== last.type && !sameItems(question.items, last.items)),
    )
    const fallback = rest.findIndex((question) => !last || question.type !== last.type)
    const [next] = rest.splice(pick >= 0 ? pick : Math.max(0, fallback), 1)
    if (next) out.push(next)
  }
  return out
}

/**
 * Membuat sesi pelajaran tidak terasa itu-itu saja: soal perkenalan tetap di depan dan bagian tanpa bantuan
 * tetap di akhir, sedangkan soal latihan di antaranya diacak dan sebagian diganti bentuknya (arti, pilih
 * kalimat, atau dengar) dengan isi yang sama. Hanya kalimat yang punya rekaman yang dipakai.
 */
export function varyLesson(
  questions: Question[],
  known: ReadonlySet<string>,
  voiced: (text: string) => boolean,
): Question[] {
  const main = questions.filter((question) => !question.bare)
  const ending = questions.filter((question) => question.bare)
  const seen = new Set(known)
  let boundary = -1
  main.forEach((question, index) => {
    if (question.items.some((id) => !seen.has(id))) boundary = index
    question.items.forEach((id) => seen.add(id))
  })
  const intro = main.slice(0, boundary + 1)
  const practice = main.slice(boundary + 1)
  const bank = questions
    .map(entryOf)
    .filter((entry): entry is Entry => entry !== null && voiced(entry.jp))
  const varied = practice.map((question, index) => {
    const entry = entryOf(question)
    if (!entry || !voiced(entry.jp)) return question
    const twin = [...intro, ...practice.slice(0, index)].some(
      (other) => other.type === question.type && sameItems(other.items, question.items),
    )
    if (!twin && Math.random() >= RESHAPE_CHANCE) return question
    return reshape(question, entry, bank) ?? question
  })
  return [...intro, ...spread(varied), ...ending]
}

/** Ulangan unit dan ujian tahap tidak mengenalkan butir baru, jadi semua soal selain tanpa bantuan ikut diacak. */
export function varyTest(questions: Question[], voiced: (text: string) => boolean): Question[] {
  return varyLesson(questions, new Set(questions.flatMap((question) => question.items)), voiced)
}
