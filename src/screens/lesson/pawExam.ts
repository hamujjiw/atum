import type { ExamContent, Question } from '@/domain/content'
import { paw01 } from '@/domain/paw01'
import { paw02 } from '@/domain/paw02'
import { pawCourse } from '@/domain/pawCourse'
import {
  allPawStageExams,
  fukuokaPaws,
  hiroshimaPaws,
  okayamaPaws,
  PAW_CITY_EXAM,
  PAW_HIROSHIMA_EXAM,
  PAW_OKAYAMA_EXAM,
  PAWS_PER_STAGE,
} from '@/domain/pawMap'
import { contentService } from '@/services'
import { coursePawQuestions, paw01Questions, paw02Questions } from './pawQuestions'

const PASS = 0.8

type Pool = { listen: Question[]; read: Question[]; kanji: Question[]; sentences: Sentence[] }
/** Kalimat dengar atau baca beserta pola yang dipakainya, untuk ujian kota. */
type Sentence = { question: Question; patterns: (string | null)[] }
type PoolStep = { key: string; questions: Question[]; exercises: readonly object[] }
const patternsOf = (exercise: object | undefined): (string | null)[] =>
  exercise && 'lines' in exercise && Array.isArray(exercise.lines)
    ? exercise.lines.map((line: { pattern: string | null }) => line.pattern)
    : []

const isKanjiCard = (question: Question) => question.items.some((id) => id.startsWith('kanji:'))

const sentenceOf = (question: Question) =>
  question.type === 'L02'
    ? question.audioText
    : question.type === 'L03'
      ? question.prompt.jp
      : question.id

/** Satu kalimat cukup diuji sekali, dengar atau baca, supaya jawabannya tidak bocor ke soal lain. */
function onceEach(questions: Question[]): Question[] {
  const seen = new Set<string>()
  return questions.filter((question) => {
    const key = sentenceOf(question)
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

/**
 * Soal dengar dan baca dari langkah pelajaran dan telapak tiap Paw, tanpa ulasan yang mengulangnya. Kalimat ujian
 * kota hanya yang memakai kata baru Paw itu dan pola Paw itu sendiri (`own`), bukan ulangan Paw sebelumnya.
 */
function poolOf(id: string, steps: PoolStep[], own: readonly string[] | null): Pool {
  const tagged = steps
    .filter((step) => step.key !== 'review')
    .flatMap((step) =>
      step.questions.map((question, index) => ({
        question: { ...question, id: `${id}:${question.id}` },
        patterns: patternsOf(step.exercises[index]),
      })),
    )
  for (const entry of tagged) sentencePatterns.set(entry.question.id, entry.patterns)
  const unique = new Set(onceEach(tagged.map((entry) => entry.question)))
  const kept = tagged.filter((entry) => unique.has(entry.question))
  const questions = kept.map((entry) => entry.question)
  const read = questions.filter((question) => question.type === 'L03')
  return {
    listen: questions.filter((question) => question.type === 'L02'),
    read,
    kanji: read.filter(isKanjiCard),
    sentences: kept.filter(
      ({ question, patterns }) =>
        (question.type === 'L02' || question.type === 'L03') &&
        patterns.length > 0 &&
        patterns.every((pattern) => pattern !== null && (!own || own.includes(pattern))) &&
        question.items.some((item) => item.startsWith(`vocab:${id}:`)),
    ),
  }
}

const sentencePatterns = new Map<string, (string | null)[]>()
/** Pola kalimat yang dipakai satu soal bank Paw, untuk pemeriksaan cakupan ujian kota. */
export const patternsOfQuestion = (id: string) => sentencePatterns.get(id) ?? []

const pools = new Map<string, Pool>([
  [
    paw01.id,
    poolOf(
      paw01.id,
      paw01.steps.map((step) => ({
        key: step.key,
        questions: paw01Questions(step),
        exercises: step.exercises,
      })),
      null,
    ),
  ],
  [
    paw02.id,
    poolOf(
      paw02.id,
      paw02.steps.map((step) => ({
        key: step.key,
        questions: paw02Questions(step),
        exercises: step.exercises,
      })),
      null,
    ),
  ],
  ...pawCourse.map((paw): [string, Pool] => [
    paw.id,
    poolOf(
      paw.id,
      paw.steps.map((step) => ({
        key: step.key,
        questions: coursePawQuestions(paw, step),
        exercises: step.exercises,
      })),
      Object.keys(paw.patterns),
    ),
  ]),
])

const bare = (question: Question): Question => ({ ...question, bare: true })
const kanjiOf = (question: Question) =>
  question.items.filter((id) => id.startsWith('kanji:')).map((id) => id.slice('kanji:'.length))

/**
 * Ujian kota (juga tes penempatan), berurutan per kelompok Paw (satu tahap peta, `PAWS_PER_STAGE` Paw): tiap Paw
 * satu kalimat dengan bantuan (dengar dan baca bergantian) dan satu kalimat baca tanpa bantuan dengan pola lain,
 * keduanya memakai kata dan pola Paw itu sendiri, lalu satu kartu kanji tanpa bantuan dari Paw kelompok itu.
 */
function cityExam(id: string, pawIds: readonly string[]): ExamContent {
  // Paw yang berdekatan bisa berbagi kalimat, jadi tiap soal memakai kalimat yang belum dipakai soal lain.
  const said = new Set<string>()
  const fresh = (question: Question) => !said.has(sentenceOf(question))
  const take = (question: Question) => {
    said.add(sentenceOf(question))
    return question
  }
  const tested = new Set<string>()
  const groups = Array.from({ length: Math.ceil(pawIds.length / PAWS_PER_STAGE) }, (_, index) =>
    pawIds.slice(index * PAWS_PER_STAGE, (index + 1) * PAWS_PER_STAGE),
  )
  let turn = 0
  return {
    id,
    passScore: PASS,
    questions: groups.flatMap((group) => {
      const aided: Question[] = []
      const unaided: Question[] = []
      for (const pawId of group) {
        const sentences = pools.get(pawId)!.sentences.filter(({ question }) => fresh(question))
        const type = turn++ % 2 ? 'L03' : 'L02'
        const first = sentences.find(({ question }) => question.type === type) ?? sentences.at(0)
        if (!first) continue
        aided.push(take(first.question))
        const reads = sentences.filter(({ question }) => question.type === 'L03' && fresh(question))
        const second =
          reads.find(
            ({ patterns }) => !patterns.some((pattern) => first.patterns.includes(pattern)),
          ) ?? reads.at(-1)
        if (second) unaided.push(bare(take(second.question)))
      }
      const cards = group
        .flatMap((pawId) => pools.get(pawId)!.kanji)
        .filter(fresh)
        .map((question) => ({
          question,
          news: kanjiOf(question).filter((char) => !tested.has(char)).length,
        }))
      const card = cards.reduce<(typeof cards)[number] | undefined>(
        (best, entry) => (!best || entry.news > best.news ? entry : best),
        undefined,
      )
      if (card) for (const char of kanjiOf(card.question)) tested.add(char)
      return [...aided, ...unaided, ...(card ? [bare(take(card.question))] : [])]
    }),
  }
}

/** Bank ujian tingkat per tahap peta: soal dengar dengan bantuan, soal baca tanpa bantuan. */
const stageExam = ({ id, paws }: (typeof allPawStageExams)[number]): ExamContent => {
  const own = paws.map((paw) => pools.get(paw)!)
  return {
    id,
    passScore: PASS,
    // Paw kedua sering mengulang kalimat Paw pertama di sesinya; di bank tahap tetap sekali.
    questions: onceEach([
      ...own.flatMap((pool) => pool.listen),
      ...own.flatMap((pool) => pool.read.map(bare)),
    ]),
  }
}

export const pawExams: Record<string, ExamContent> = Object.fromEntries(
  [
    cityExam(
      PAW_CITY_EXAM,
      fukuokaPaws.map((paw) => paw.id),
    ),
    cityExam(
      PAW_HIROSHIMA_EXAM,
      hiroshimaPaws.map((paw) => paw.id),
    ),
    cityExam(
      PAW_OKAYAMA_EXAM,
      okayamaPaws.map((paw) => paw.id),
    ),
    ...allPawStageExams.map(stageExam),
  ].map((exam) => [exam.id, exam]),
)

/**
 * Tes lompat satu Paw dari lembar unit (Keputusan bagian 1, Lompat unit): soal dengar dengan bantuan dan soal baca
 * tanpa bantuan, hanya dari langkah Paw itu sendiri.
 */
export function pawSkipExam(pawId: string): ExamContent | null {
  const pool = pools.get(pawId)
  if (!pool) return null
  return {
    id: `${pawId}:lompat`,
    passScore: PASS,
    questions: onceEach([...pool.listen.slice(0, 6), ...pool.read.slice(0, 6).map(bare)]),
  }
}

export const loadExam = (id: string): Promise<ExamContent | null> =>
  pawExams[id] ? Promise.resolve(pawExams[id]) : contentService.getExam(id)
