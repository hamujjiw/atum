import type { ChoiceQuestionL02, ChoiceQuestionL03, ChoiceQuestionL04, Question } from './content'
import { shuffle } from './shuffle'
import { isOneMora } from './voice'

/**
 * Peluang soal latihan diganti bentuknya. Soal kembar (bentuk dan butir sama) selalu diganti. Soal susun kalimat
 * tidak diganti selain kembar, karena latihan menyusun kalimat sengaja diperbanyak.
 */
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

/** Kunci pembanding pilihan: tanda baca dan spasi diabaikan, jadi こんにちは dan こんにちは。 dianggap sama. */
const choiceKey = (text: string) => text.replace(/[\s。、．.,!！?？「」]/g, '').toLowerCase()

/** Teks unik menurut kuncinya, tanpa yang sama dengan jawaban. */
function distinct(texts: string[], answer: string) {
  const seen = new Set([choiceKey(answer)])
  return texts.filter((text) => {
    const key = choiceKey(text)
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

function reshape(question: Question, entry: Entry, bank: Entry[]): Question | null {
  const others = shuffle(
    bank.filter(
      (other) =>
        choiceKey(other.jp) !== choiceKey(entry.jp) &&
        choiceKey(other.meaning) !== choiceKey(entry.meaning),
    ),
  )
  const jps = distinct(
    others.map((other) => other.jp),
    entry.jp,
  ).slice(0, 3)
  const meanings = distinct(
    others.map((other) => other.meaning),
    entry.meaning,
  ).slice(0, 3)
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

/** Satu kata paling banyak muncul sekian kali di bagian utama sesi; kelebihannya diganti soal kalimat. */
export const MAX_REPEAT = 3
/** Porsi soal kalimat yang dikejar di bagian latihan. */
const SENTENCE_SHARE = 0.4

/** Soal yang berupa kalimat: susun kalimat, isi bagian kosong, atau soal yang teks Jepangnya kalimat. */
export function isSentence(question: Question): boolean {
  if (question.type === 'L06' || question.type === 'L09') return true
  const jp =
    question.type === 'L03'
      ? question.prompt.jp
      : question.type === 'L04'
        ? (question.prompt.jp ?? question.answer)
        : question.type === 'L02'
          ? question.audioText
          : ''
  return /[。？！]|\S\s+\S/.test(jp.trim())
}

/** Kalimat Jepang di dalam soal, tanpa spasi dan tanda baca, supaya kalimat yang sama tidak muncul dua kali. */
function textOf(question: Question): string {
  const text =
    question.type === 'L06'
      ? 'jp' in question.prompt
        ? question.prompt.jp
        : question.tokens.join('')
      : question.type === 'L09'
        ? `${question.prompt.before}${question.answer}${question.prompt.after}`
        : question.type === 'L03'
          ? question.prompt.jp
          : question.type === 'L04'
            ? (question.prompt.jp ?? question.answer)
            : question.type === 'L02'
              ? question.audioText
              : question.id
  return text.replace(/[\s。、？！?!.,]/g, '')
}

/** Batas soal perkenalan: soal terakhir yang mengenalkan butir yang belum dikenal. */
function introLength(main: Question[], known: ReadonlySet<string>): number {
  const seen = new Set(known)
  let boundary = -1
  main.forEach((question, index) => {
    if (question.items.some((id) => !seen.has(id))) boundary = index
    question.items.forEach((id) => seen.add(id))
  })
  return boundary + 1
}

/**
 * Supaya sesi tidak mengulang satu kata dan satu konteks terus-menerus: soal yang pertama kali mengenalkan
 * kata tetap di tempatnya, sedangkan soal kata lain yang katanya sudah muncul cukup sering diganti soal kalimat
 * lain dari unit ini atau unit sebelumnya, lalu soal kata ditukar dengan soal kalimat sampai porsi kalimat cukup. Kalimat
 * pengganti hanya memakai butir yang sudah dikenal sebelum posisinya, dan soal dengar hanya kalau ada
 * rekamannya. Pasangkan tidak dihitung karena memang memuat banyak kata sekaligus.
 */
export function diversifyLesson(
  questions: Question[],
  pool: Question[],
  known: ReadonlySet<string>,
  voiced: (text: string) => boolean,
): Question[] {
  const main = questions.filter((question) => !question.bare)
  const ending = questions.filter((question) => question.bare)
  const counts = new Map<string, number>()
  // Yang dibatasi hanya kata. Pola memang muncul di hampir setiap kalimat sesi itu.
  const capped = (question: Question) => question.items.filter((id) => id.startsWith('vocab:'))
  const count = (question: Question, step = 1) => {
    if (question.type === 'L05') return
    capped(question).forEach((id) => counts.set(id, (counts.get(id) ?? 0) + step))
  }
  const texts = new Set(questions.map(textOf))
  const sessionItems = new Set(main.flatMap((question) => question.items))
  const candidates = shuffle(
    pool.filter(
      (question) =>
        isSentence(question) &&
        !questions.includes(question) &&
        question.type !== 'L05' &&
        question.type !== 'L08' &&
        (question.type !== 'L02' || voiced(question.audioText)),
    ),
  )
  const fits = (question: Question, usable: ReadonlySet<string>) =>
    !texts.has(textOf(question)) &&
    question.items.every((id) => usable.has(id)) &&
    capped(question).every((id) => (counts.get(id) ?? 0) < MAX_REPEAT)
  // Kalimat yang memuat kata soal itu didahulukan, lalu kata lain di sesi ini, lalu kalimat pengingat.
  const replacement = (wanted: string[], usable: ReadonlySet<string>) =>
    candidates.find(
      (question) => fits(question, usable) && question.items.some((id) => wanted.includes(id)),
    ) ??
    candidates.find(
      (question) => fits(question, usable) && question.items.some((id) => sessionItems.has(id)),
    ) ??
    candidates.find((question) => fits(question, usable))
  // Id soal hanya unik di dalam satu sesi, jadi soal pengganti diberi id baru.
  let swaps = 0
  const take = (question: Question): Question => {
    candidates.splice(candidates.indexOf(question), 1)
    texts.add(textOf(question))
    count(question)
    swaps += 1
    return { ...question, id: `mix${swaps}-${question.id}`, bare: false }
  }

  // Bagian tanpa bantuan di akhir ikut dihitung, karena katanya juga muncul di sesi yang sama.
  ending.forEach((question) => count(question))
  const seen = new Set(known)
  const usableAt: ReadonlySet<string>[] = []
  const fixed: boolean[] = []
  const out = main.map((question) => {
    const introduces = question.items.some((id) => !seen.has(id))
    question.items.forEach((id) => seen.add(id))
    usableAt.push(new Set(seen))
    fixed.push(introduces || question.type === 'L05')
    if (!introduces && question.type !== 'L05' && !isSentence(question)) {
      const over = capped(question).some((id) => (counts.get(id) ?? 0) >= MAX_REPEAT)
      const swap = over ? replacement(question.items, seen) : undefined
      if (swap) return take(swap)
    }
    count(question)
    return question
  })

  const free = out.filter((_, index) => !fixed[index])
  let sentences = free.filter(isSentence).length
  const target = Math.ceil(free.length * SENTENCE_SHARE)
  for (let index = out.length - 1; index >= 0 && sentences < target; index -= 1) {
    const question = out[index]!
    if (fixed[index] || isSentence(question)) continue
    count(question, -1)
    const swap = replacement(question.items, usableAt[index]!)
    if (!swap) {
      count(question)
      continue
    }
    out[index] = take(swap)
    sentences += 1
  }
  return [...out, ...ending]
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
  const boundary = introLength(main, known)
  const intro = main.slice(0, boundary)
  const practice = main.slice(boundary)
  const bank = questions
    .map(entryOf)
    .filter((entry): entry is Entry => entry !== null && voiced(entry.jp))
  const varied = practice.map((question, index) => {
    const entry = entryOf(question)
    if (!entry || !voiced(entry.jp)) return question
    const twin = [...intro, ...practice.slice(0, index)].some(
      (other) => other.type === question.type && sameItems(other.items, question.items),
    )
    if (!twin && (question.type === 'L06' || Math.random() >= RESHAPE_CHANCE)) return question
    return reshape(question, entry, bank) ?? question
  })
  return [...intro, ...spread(varied), ...ending]
}

/** Ulangan unit dan ujian tahap tidak mengenalkan butir baru, jadi semua soal selain tanpa bantuan ikut diacak. */
export function varyTest(questions: Question[], voiced: (text: string) => boolean): Question[] {
  return varyLesson(questions, new Set(questions.flatMap((question) => question.items)), voiced)
}
