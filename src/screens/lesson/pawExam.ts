import type { ExamContent, Question } from '@/domain/content'
import { paw01 } from '@/domain/paw01'
import { paw02 } from '@/domain/paw02'
import { pawCourse } from '@/domain/pawCourse'
import { PAW_CITY_EXAM, pawStageExams } from '@/domain/pawMap'
import { contentService } from '@/services'
import { coursePawQuestions, paw01Questions, paw02Questions } from './pawQuestions'

const PASS = 0.8

type Pool = { listen: Question[]; read: Question[] }

/** Soal dengar dan baca dari langkah pelajaran dan telapak tiap Paw, tanpa ulasan yang mengulangnya. */
function poolOf(id: string, steps: { key: string; questions: Question[] }[]): Pool {
  const questions = steps
    .filter((step) => step.key !== 'review')
    .flatMap((step) => step.questions)
    .map((question) => ({ ...question, id: `${id}:${question.id}` }))
  // Kalimat yang sama muncul lagi di telapak; cukup sekali, supaya jawabannya tidak bocor ke soal berikutnya.
  const seen = new Set<string>()
  const once = (question: Question) => {
    const key =
      question.type === 'L02'
        ? question.audioText
        : question.type === 'L03'
          ? JSON.stringify(question.prompt)
          : question.id
    if (seen.has(key)) return false
    seen.add(key)
    return true
  }
  return {
    listen: questions.filter((question) => question.type === 'L02' && once(question)),
    read: questions.filter((question) => question.type === 'L03' && once(question)),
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

/** Ujian kota: satu soal tiap Paw (dengar dan baca bergantian), lalu satu soal baca tanpa bantuan tiap tiga Paw. */
function cityExam(): ExamContent {
  const paws = [...pools.values()]
  return {
    id: PAW_CITY_EXAM,
    passScore: PASS,
    questions: [
      ...paws.map((pool, index) => (index % 2 ? pool.read[0]! : pool.listen.at(-1)!)),
      ...paws.flatMap((pool, index) => (index % 3 === 2 ? [bare(pool.read.at(-1)!)] : [])),
    ],
  }
}

/** Bank ujian tingkat per tahap peta: soal dengar dengan bantuan, soal baca tanpa bantuan. */
const stageExam = ({ id, paws }: (typeof pawStageExams)[number]): ExamContent => {
  const own = paws.map((paw) => pools.get(paw)!)
  return {
    id,
    passScore: PASS,
    questions: [
      ...own.flatMap((pool) => pool.listen),
      ...own.flatMap((pool) => pool.read.map(bare)),
    ],
  }
}

export const pawExams: Record<string, ExamContent> = Object.fromEntries(
  [cityExam(), ...pawStageExams.map(stageExam)].map((exam) => [exam.id, exam]),
)

export const loadExam = (id: string): Promise<ExamContent | null> =>
  pawExams[id] ? Promise.resolve(pawExams[id]) : contentService.getExam(id)
