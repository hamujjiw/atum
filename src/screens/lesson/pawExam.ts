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
} from '@/domain/pawMap'
import { contentService } from '@/services'
import { coursePawQuestions, paw01Questions, paw02Questions } from './pawQuestions'

const PASS = 0.8

type Pool = { listen: Question[]; read: Question[]; kanji: Question[] }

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

/** Soal dengar dan baca dari langkah pelajaran dan telapak tiap Paw, tanpa ulasan yang mengulangnya. */
function poolOf(id: string, steps: { key: string; questions: Question[] }[]): Pool {
  const questions = steps
    .filter((step) => step.key !== 'review')
    .flatMap((step) => step.questions)
    .map((question) => ({ ...question, id: `${id}:${question.id}` }))
  const unique = onceEach(questions)
  const read = unique.filter((question) => question.type === 'L03')
  return {
    listen: unique.filter((question) => question.type === 'L02'),
    read,
    kanji: read.filter(isKanjiCard),
  }
}

const pools = new Map<string, Pool>([
  [
    paw01.id,
    poolOf(
      paw01.id,
      paw01.steps.map((step) => ({ key: step.key, questions: paw01Questions(step) })),
    ),
  ],
  [
    paw02.id,
    poolOf(
      paw02.id,
      paw02.steps.map((step) => ({ key: step.key, questions: paw02Questions(step) })),
    ),
  ],
  ...pawCourse.map((paw): [string, Pool] => [
    paw.id,
    poolOf(
      paw.id,
      paw.steps.map((step) => ({ key: step.key, questions: coursePawQuestions(paw, step) })),
    ),
  ]),
])

const bare = (question: Question): Question => ({ ...question, bare: true })

/**
 * Ujian kota: satu soal tiap Paw kota itu (dengar dan baca bergantian), lalu satu soal baca tanpa bantuan dan satu
 * soal kanji tanpa bantuan tiap tiga Paw.
 */
function cityExam(id: string, pawIds: readonly string[]): ExamContent {
  const paws = pawIds.map((pawId) => pools.get(pawId)!)
  // Paw yang berdekatan bisa berbagi kalimat, jadi tiap soal memakai kalimat yang belum dipakai soal lain.
  const said = new Set<string>()
  const pick = (candidates: Question[]) => {
    const question =
      candidates.find((candidate) => !said.has(sentenceOf(candidate))) ?? candidates[0]!
    said.add(sentenceOf(question))
    return question
  }
  return {
    id,
    passScore: PASS,
    questions: [
      ...paws.map((pool, index) => pick(index % 2 ? pool.read : [...pool.listen].reverse())),
      ...paws.flatMap((pool, index) =>
        index % 3 === 2 ? [bare(pick([...pool.read].reverse()))] : [],
      ),
      // Kalimat Paw ditulis dengan kana, jadi kanji kota itu hanya teruji lewat kartu kanji Paw-nya.
      ...paws.flatMap((_, index) => {
        if (index % 3 !== 2) return []
        const group = paws.slice(index - 2, index + 1).reverse()
        const kanji = group.find((pool) => pool.kanji.some((q) => !said.has(sentenceOf(q))))
        return kanji ? [bare(pick(kanji.kanji))] : []
      }),
    ],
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
