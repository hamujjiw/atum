import type { Course, LessonMeta, StageMeta, UnitMeta } from './content'
import type { ProgressDoc } from './progressModel'

export type NodeStatus = 'done' | 'current' | 'locked'

export interface LessonView {
  meta: LessonMeta
  index: number
  status: NodeStatus
  sessionsDone: number
}

export interface UnitView {
  meta: UnitMeta
  status: 'completed' | 'current' | 'locked'
  lessons: LessonView[]
  lessonsDone: number
  test: { status: NodeStatus; score?: number }
}

export interface StageView {
  meta: StageMeta
  units: UnitView[]
  unitsDone: number
  exam: { id: string; title: string; status: NodeStatus } | null
}

export interface CourseView {
  stages: StageView[]
  currentUnitId: string | null
  currentLessonId: string | null
}

export function allUnits(course: Course): UnitMeta[] {
  return course.stages.flatMap((stage) => stage.units)
}

export function findLesson(course: Course, lessonId: string) {
  for (const unit of [...allUnits(course), ...(course.focus ?? [])]) {
    const index = unit.lessons.findIndex((lesson) => lesson.id === lessonId)
    const lesson = unit.lessons[index]
    if (lesson) return { unit, lesson, index }
  }
  return null
}

export function findUnit(course: Course, unitId: string): UnitMeta | null {
  return allUnits(course).find((unit) => unit.id === unitId) ?? null
}

export function nextUnit(course: Course, unitId: string): UnitMeta | null {
  const units = allUnits(course)
  const index = units.findIndex((unit) => unit.id === unitId)
  return units[index + 1] ?? null
}

/** Unit sebelum unit ini di jalur belajar, atau null untuk unit pertama dan paket fokus. */
export function previousUnitId(course: Course, unitId: string): string | null {
  const units = allUnits(course)
  const index = units.findIndex((unit) => unit.id === unitId)
  return index > 0 ? (units[index - 1]?.id ?? null) : null
}

export function isLessonDone(progress: ProgressDoc, lesson: LessonMeta): boolean {
  return (progress.lessons[lesson.id]?.sessionsDone ?? 0) >= lesson.sessions
}

export function buildCourseView(course: Course, progress: ProgressDoc): CourseView {
  let previousCompleted = true
  let currentUnitId: string | null = null
  let currentLessonId: string | null = null

  const stages = course.stages.map((stage): StageView => {
    const units = stage.units.map((unit): UnitView => {
      const completed = progress.units[unit.id]?.status === 'completed'
      const unlocked = previousCompleted
      previousCompleted = completed
      const status = completed ? 'completed' : unlocked ? 'current' : 'locked'

      let currentFound = false
      const lessons = unit.lessons.map((lesson, index): LessonView => {
        const done = completed || isLessonDone(progress, lesson)
        let lessonStatus: NodeStatus = 'locked'
        if (done) lessonStatus = 'done'
        else if (status === 'current' && !currentFound) {
          lessonStatus = 'current'
          currentFound = true
        }
        return {
          meta: lesson,
          index,
          status: lessonStatus,
          sessionsDone: Math.min(lesson.sessions, progress.lessons[lesson.id]?.sessionsDone ?? 0),
        }
      })
      const lessonsDone = lessons.filter((lesson) => lesson.status === 'done').length
      const testStatus: NodeStatus = completed
        ? 'done'
        : status === 'current' && lessonsDone === lessons.length
          ? 'current'
          : 'locked'

      if (status === 'current' && currentUnitId === null) {
        currentUnitId = unit.id
        currentLessonId = lessons.find((lesson) => lesson.status === 'current')?.meta.id ?? null
      }

      return {
        meta: unit,
        status,
        lessons,
        lessonsDone,
        test: { status: testStatus, score: progress.units[unit.id]?.testScore },
      }
    })

    const unitsDone = units.filter((unit) => unit.status === 'completed').length
    const exam = stage.exam
      ? {
          id: stage.exam.id,
          title: stage.exam.title,
          status: (progress.units[stage.exam.id]?.status === 'completed'
            ? 'done'
            : units.length > 0 && unitsDone === units.length
              ? 'current'
              : 'locked') as NodeStatus,
        }
      : null

    return { meta: stage, units, unitsDone, exam }
  })

  return { stages, currentUnitId, currentLessonId }
}
