import { pawStageExamId } from './pawMap'
import type { ExamContent, Question } from './content'
import type { CourseView, StageView } from './courseView'

/** Panjang tes lompat tahap kalau yang dilewati lebih dari satu tahap. */
const SKIP_EXAM_SIZE = 30
const PER_STAGE_MIN = 4
const PER_STAGE_MAX = 12

/** Tahap bisa dituju lewat lompat tahap kalau unit pertamanya masih terkunci. */
export function canSkipTo(stage: StageView): boolean {
  return stage.units[0]?.status === 'locked'
}

/**
 * Tahap yang dilewati kalau melompat ke tahap `target` dari daftar tahap yang sedang tampil (bisa
 * tahap kurikulum standar maupun tahap peta Paw 18 Paw / kota 2+ nanti).
 */
export function skippedStagesFrom(stages: readonly StageView[], target: number): StageView[] {
  const index = stages.findIndex((stage) => stage.meta.id === target)
  const stage = stages[index]
  if (!stage || index <= 0 || !canSkipTo(stage)) return []
  // Lompat tahap hanya di dalam satu kota; kota berikutnya dibuka lewat tes tiket.
  const before = stages.slice(0, index).filter((entry) => entry.city === stage.city)
  const first = before.findIndex((entry) => entry.units.some((unit) => unit.status !== 'completed'))
  return first < 0 ? [] : before.slice(first)
}

/** Tahap yang dilewati kalau melompat ke tahap `target`: tahap sebelumnya yang unitnya belum semua selesai. */
export function skippedStages(view: CourseView, target: number): StageView[] {
  return skippedStagesFrom(view.stages, target)
}

/** Id ujian tahap untuk mengambil bank soal lompat tahap, baik tahap standar maupun tahap peta Paw. */
export function stageSkipExamId(stage: StageView): string | null {
  return stage.meta.exam?.id ?? pawStageExamId(stage.meta.id)
}

function sample<T>(list: T[], count: number, random: () => number): T[] {
  const copy = [...list]
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j] as T, copy[i] as T]
  }
  return copy.slice(0, count)
}

/**
 * Soal tes lompat tahap, diambil dari ujian tiap tahap yang dilewati. Satu tahap memakai ujiannya utuh
 * (dibatasi sampai SKIP_EXAM_SIZE bila bank soal Paw cukup besar); beberapa tahap dibagi rata sampai sekitar
 * 30 soal, masing-masing dengan satu soal tanpa bantuan bila tersedia.
 * Soal tanpa bantuan dikumpulkan di akhir. Id diberi awalan ujiannya karena id soal hanya unik per ujian.
 */
export function stageSkipQuestions(exams: ExamContent[], random = Math.random): Question[] {
  const nonEmpty = exams.filter((exam) => exam.questions.length > 0)
  if (nonEmpty.length === 0) return []
  const only = nonEmpty.length === 1 ? nonEmpty[0] : undefined
  if (only && only.questions.length <= SKIP_EXAM_SIZE) return only.questions
  const per = Math.max(
    PER_STAGE_MIN,
    Math.min(PER_STAGE_MAX, Math.floor(SKIP_EXAM_SIZE / nonEmpty.length)),
  )
  const practice: Question[] = []
  const bare: Question[] = []
  for (const exam of nonEmpty) {
    const tag = (question: Question): Question => ({ ...question, id: `${exam.id}:${question.id}` })
    const aided = exam.questions.filter((question) => !question.bare)
    const unaided = exam.questions.filter((question) => question.bare)
    const bareCount =
      unaided.length === 0
        ? 0
        : aided.length === 0
          ? Math.min(per, unaided.length)
          : Math.min(unaided.length, nonEmpty.length === 1 ? Math.ceil(per / 3) : 1)
    const aidedCount = Math.max(0, per - bareCount)
    practice.push(...sample(aided, aidedCount, random).map(tag))
    bare.push(...sample(unaided, bareCount, random).map(tag))
  }
  return [...practice, ...bare]
}
