import { pawOfNode } from './pawMap'
import type { ExamContent, Question } from './content'
import type { CourseView, StageView } from './courseView'

/** Panjang tes lompat tahap kalau yang dilewati lebih dari satu tahap. */
const SKIP_EXAM_SIZE = 30
const PER_STAGE_MIN = 4
const PER_STAGE_MAX = 12

/** Tahap bisa dituju lewat lompat tahap kalau unit pertamanya masih terkunci. */
export function canSkipTo(stage: StageView): boolean {
  return stage.units[0]?.status === 'locked' && !pawOfNode(stage.units[0].meta.id)
}

/** Tahap yang dilewati kalau melompat ke tahap `target`: tahap sebelumnya yang unitnya belum semua selesai. */
export function skippedStages(view: CourseView, target: number): StageView[] {
  const index = view.stages.findIndex((stage) => stage.meta.id === target)
  const stage = view.stages[index]
  if (!stage || index <= 0 || !canSkipTo(stage)) return []
  // Lompat tahap hanya di dalam satu kota; kota berikutnya dibuka lewat tes tiket.
  const before = view.stages.slice(0, index).filter((entry) => entry.city === stage.city)
  const first = before.findIndex((entry) => entry.units.some((unit) => unit.status !== 'completed'))
  return first < 0 ? [] : before.slice(first)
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
 * Soal tes lompat tahap, diambil dari ujian tiap tahap yang dilewati. Satu tahap memakai ujiannya utuh;
 * beberapa tahap dibagi rata sampai sekitar 30 soal, masing-masing dengan satu soal tanpa bantuan.
 * Soal tanpa bantuan dikumpulkan di akhir. Id diberi awalan ujiannya karena id soal hanya unik per ujian.
 */
export function stageSkipQuestions(exams: ExamContent[], random = Math.random): Question[] {
  const only = exams.length === 1 ? exams[0] : undefined
  if (only) return only.questions
  const per = Math.max(
    PER_STAGE_MIN,
    Math.min(PER_STAGE_MAX, Math.floor(SKIP_EXAM_SIZE / exams.length)),
  )
  const practice: Question[] = []
  const bare: Question[] = []
  for (const exam of exams) {
    const tag = (question: Question): Question => ({ ...question, id: `${exam.id}:${question.id}` })
    const aided = exam.questions.filter((question) => !question.bare)
    const unaided = exam.questions.filter((question) => question.bare)
    const lastOne = unaided.length > 0 ? 1 : 0
    practice.push(...sample(aided, per - lastOne, random).map(tag))
    bare.push(...sample(unaided, lastOne, random).map(tag))
  }
  return [...practice, ...bare]
}
