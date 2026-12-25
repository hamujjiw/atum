import { citiesOf, cityOfStage, cityPassedOver, ticketPassed } from './city'
import type { CityMeta, Course, LessonMeta, StageMeta, UnitMeta } from './content'
import { isPawMapCity, pawMapDone } from './pawMap'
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
  /** Terkunci hanya karena gerbang kana: ujian tahap sebelumnya belum lulus. */
  gated?: boolean
  /** Terkunci karena butuh paket berbayar. */
  paid?: boolean
}

export interface StageView {
  meta: StageMeta
  city: string
  units: UnitView[]
  unitsDone: number
  exam: { id: string; title: string; status: NodeStatus } | null
}

export interface CityView {
  meta: CityMeta
  stages: StageView[]
  /** Kota pertama, tiketnya sudah didapat, atau semua unit kota sebelumnya selesai. */
  unlocked: boolean
  /** Terbuka lewat progres (tanpa pembukaan admin); dipakai untuk memilih kota bawaan. */
  reached: boolean
  ticket: boolean
  unitsDone: number
  unitsTotal: number
}

export interface CourseView {
  stages: StageView[]
  cities: CityView[]
  currentUnitId: string | null
  currentLessonId: string | null
}

export function allUnits(course: Course): UnitMeta[] {
  return course.stages.flatMap((stage) => stage.units)
}

export function findLesson(course: Course, lessonId: string) {
  for (const unit of allUnits(course)) {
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

/** Unit sebelum unit ini di jalur belajar, atau null untuk unit pertama. */
export function previousUnitId(course: Course, unitId: string): string | null {
  const units = allUnits(course)
  const index = units.findIndex((unit) => unit.id === unitId)
  return index > 0 ? (units[index - 1]?.id ?? null) : null
}

export function isLessonDone(progress: ProgressDoc, lesson: LessonMeta): boolean {
  return (progress.lessons[lesson.id]?.sessionsDone ?? 0) >= lesson.sessions
}

/**
 * Gerbang kana terbuka kalau ujiannya lulus, semua kana sudah ada di hafalan (tes awal atau tab Huruf), atau
 * pengguna sudah mulai belajar di tahap itu sebelum gerbangnya ada.
 */
function gateOpen(progress: ProgressDoc, stage: StageMeta, kanaReady: boolean): boolean {
  if (!stage.kanaGate || kanaReady || pawMapDone(progress)) return true
  if (progress.units[stage.kanaGate]?.status === 'completed') return true
  return stage.units.some(
    (unit) =>
      progress.units[unit.id] !== undefined ||
      unit.lessons.some((lesson) => (progress.lessons[lesson.id]?.sessionsDone ?? 0) > 0),
  )
}

export function buildCourseView(
  course: Course,
  progress: ProgressDoc,
  kanaReady = false,
  openAll = false,
  /** Paket aktif: kota yang dilompati lewat tes ikut terbuka. */
  openPassedOver = false,
): CourseView {
  let previousCompleted = true
  // Unit yang sedang berjalan per kota; yang dipakai adalah kota terbuka paling jauh (lewat tiket atau tamat).
  const currentByCity = new Map<string, { unit: string; lesson: string | null }>()

  const cityList = citiesOf(course)
  const firstStage = new Map(cityList.map((city) => [city.stages[0], city.id]))
  const prevCityOf = new Map(cityList.slice(1).map((city, index) => [city.id, cityList[index]!.id]))
  const passedOver = (city: string) => openPassedOver && cityPassedOver(progress, city)
  let cityOpen = true

  const stages = course.stages.map((stage): StageView => {
    const entering = firstStage.get(stage.id)
    if (entering !== undefined && stage.id !== course.stages[0]?.id) {
      const prevCity = prevCityOf.get(entering)
      // Kota berikutnya terbuka lewat tiket atau setelah semua unit/Paw kota sebelumnya selesai.
      cityOpen =
        previousCompleted ||
        ticketPassed(progress, entering) ||
        passedOver(entering) ||
        (prevCity !== undefined && isPawMapCity(prevCity) && pawMapDone(progress, prevCity))
      previousCompleted = cityOpen
    }
    const gated = previousCompleted && !gateOpen(progress, stage, kanaReady)
    if (gated) previousCompleted = false
    const units = stage.units.map((unit, unitIndex): UnitView => {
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

      const city = cityOfStage(course, stage)
      if (status === 'current' && !currentByCity.has(city)) {
        currentByCity.set(city, {
          unit: unit.id,
          lesson: lessons.find((lesson) => lesson.status === 'current')?.meta.id ?? null,
        })
      }

      return {
        meta: unit,
        status,
        lessons,
        lessonsDone,
        test: { status: testStatus, score: progress.units[unit.id]?.testScore },
        gated: gated && unitIndex === 0 && !completed,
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

    return { meta: stage, city: cityOfStage(course, stage), units, unitsDone, exam }
  })

  let open = true
  const cities = citiesOf(course).map((city, index): CityView => {
    const own = stages.filter((stage) => stage.city === city.id)
    const units = own.flatMap((stage) => stage.units)
    const ticket = ticketPassed(progress, city.id)
    const prevCity = prevCityOf.get(city.id)
    const prevPawDone =
      prevCity !== undefined && isPawMapCity(prevCity) && pawMapDone(progress, prevCity)
    // Kota pertama selalu terbuka; kota berikutnya kalau unit pertamanya sudah bisa dimainkan atau Paw kota sebelumnya tuntas.
    const reached =
      index === 0 ||
      ticket ||
      passedOver(city.id) ||
      (open && ((units[0]?.status ?? 'locked') !== 'locked' || prevPawDone))
    open = reached
    return {
      meta: city,
      stages: own,
      unlocked: openAll || reached,
      reached,
      ticket,
      unitsDone: units.filter((unit) => unit.status === 'completed').length,
      unitsTotal: own.reduce((sum, stage) => sum + stage.units.length, 0),
    }
  })

  const current = cities
    .filter((city) => city.reached)
    .map((city) => currentByCity.get(city.meta.id))
    .filter((entry) => entry !== undefined)
    .at(-1)
  return {
    stages,
    cities,
    currentUnitId: current?.unit ?? null,
    currentLessonId: current?.lesson ?? null,
  }
}
