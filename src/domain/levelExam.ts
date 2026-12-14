import { cityOfStage, HIDDEN_CITIES } from './city'
import type { Course, ExamContent, Question } from './content'
import { isPawMapCity, pawMapDone, pawStageExamsOf, unitDone } from './pawMap'
import type { ProgressDoc } from './progressModel'
import { sample, shuffle } from './shuffle'

export const LEVEL_EXAM_PASS = 0.8

/** Batas tingkat mengikuti kota terakhirnya, termasuk kota yang belum dirilis. */
/** `open`: admin (`adminOpen`) membuka ujian level kapan pun, dengan semua ujian tahapnya. */
export function levelExamOf(course: Course, progress: ProgressDoc, level: string, open = false) {
  const stages = course.stages.filter((stage) => stage.level === level)
  const last = stages.at(-1)
  if (!last) return null
  const city = cityOfStage(course, last)
  if (HIDDEN_CITIES.includes(city)) return null
  const units = stages.flatMap((stage) => stage.units)
  const id = `jlpt-${level.toLowerCase()}`
  const saved = progress.units[id]
  return {
    id,
    level,
    city,
    stageId: last.id,
    // Kota peta Paw diuji dari Paw-nya kalau Paw kota itu tuntas; ujian tahap lamanya dipakai untuk akun unit lama.
    examIds: stages.flatMap((stage) => {
      if (!stage.exam) return []
      const stageCity = cityOfStage(course, stage)
      if (!isPawMapCity(stageCity)) return [stage.exam.id]
      const cityExamStages = stages.filter(
        (entry) => entry.exam && cityOfStage(course, entry) === stageCity,
      )
      if (open || pawMapDone(progress, stageCity)) {
        return stage === cityExamStages.at(-1)
          ? pawStageExamsOf(stageCity).map((exam) => exam.id)
          : []
      }
      return open || stage.units.every((unit) => progress.units[unit.id]?.status === 'completed')
        ? [stage.exam.id]
        : []
    }),
    unlocked:
      open ||
      Boolean(saved) ||
      (units.length > 0 && units.every((unit) => unitDone(course, progress, unit.id))),
    passed:
      saved?.status === 'completed' ||
      Boolean(saved?.attempts?.some((attempt) => attempt.official && attempt.passed)),
  }
}

/** Dua soal tiap tahap: satu dengan bantuan dan satu tanpa bantuan, bukan format ujian resmi JLPT. */
export function levelExamQuestions(exams: ExamContent[]): Question[] {
  const aided: Question[] = []
  const bare: Question[] = []
  for (const exam of exams) {
    const tag = (question: Question): Question => ({ ...question, id: `${exam.id}:${question.id}` })
    aided.push(
      ...sample(
        exam.questions.filter((question) => !question.bare),
        1,
      ).map(tag),
    )
    bare.push(
      ...sample(
        exam.questions.filter((question) => question.bare),
        1,
      ).map(tag),
    )
  }
  return [...shuffle(aided), ...shuffle(bare)]
}
