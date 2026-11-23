import paw01Json from '../../content/paw-01.json' with { type: 'json' }
import { cityOfStage } from './city'
import type { Course } from './content'
import type { LessonView, StageView, UnitView } from './courseView'
import { paw01, pawEvidence, pawReviewReady, pawStepId } from './paw01'
import { paw02 } from './paw02'
import { pawCourse } from './pawCourse'
import type { ProgressDoc } from './progressModel'

type Text = { id: string; en: string }
type MapStep = { key: string; title: Text; sessions?: unknown[] }
type MapPaw = { id: string; title?: Text; steps: MapStep[] }

/** Kota yang petanya memakai Paw kurikulum baru, bukan unit lama. */
export const PAW_MAP_CITY = 'fukuoka'
const TOES = ['one', 'two', 'three', 'four']
const PAWS_PER_STAGE = 2
const STAGE_ID_BASE = 1000

export const mapPaws: MapPaw[] = [{ id: paw01.id, steps: paw01Json.steps }, paw02, ...pawCourse]

export const pawMapDone = (progress: ProgressDoc) =>
  Boolean(pawEvidence(progress, 'palm', mapPaws.at(-1)!.id))

export const PAW_STAGES = Math.ceil(mapPaws.length / PAWS_PER_STAGE)
/** Tahap terakhir peta Paw, tempat ujian kota Fukuoka. */
export const PAW_CITY_STAGE = STAGE_ID_BASE + PAW_STAGES
export const PAW_CITY_EXAM = 'paw-fukuoka-ujian'
/** Bank ujian tingkat per tahap peta Paw, masing-masing dari dua Paw. */
export const pawStageExams = Array.from({ length: PAW_STAGES }, (_, index) => ({
  id: `paw-tahap-${index + 1}-ujian`,
  paws: mapPaws.slice(index * PAWS_PER_STAGE, (index + 1) * PAWS_PER_STAGE).map((paw) => paw.id),
}))

/** Id Paw dari id langkah di peta (`paw-03:two`), atau null untuk pelajaran lama. */
export function pawOfNode(id: string): string | null {
  const paw = id.split(':')[0]!
  return mapPaws.some((entry) => entry.id === paw) ? paw : null
}

/** Rute satu langkah Paw: jari, telapak, atau ulang membuka langkahnya sendiri. */
export function pawStepPath(id: string): string | null {
  const paw = pawOfNode(id)
  const step = id.split(':')[1]
  return paw ? `/pelajaran/${paw}${step ? `?langkah=${step}` : ''}` : null
}

/** Jumlah sesi satu langkah Paw; langkah tanpa daftar sesi berisi satu sesi. */
export const pawStepSessions = (step: MapStep) => Math.max(1, step.sessions?.length ?? 0)

/** Unit lama kota peta Paw tidak tampil lagi; yang menunggunya ikut terbuka begitu semua Paw lulus. */
export function inPawMapCity(course: Course, unitId: string) {
  const stage = course.stages.find((entry) => entry.units.some((unit) => unit.id === unitId))
  return stage !== undefined && cityOfStage(course, stage) === PAW_MAP_CITY
}

export const unitDone = (course: Course, progress: ProgressDoc, unitId: string) =>
  progress.units[unitId]?.status === 'completed' ||
  (inPawMapCity(course, unitId) && pawMapDone(progress))

/**
 * Peta Fukuoka dari Paw kurikulum baru: tiap Paw satu unit, empat langkah pertama jadi jari kaki dan
 * telapak jadi bantalan. Statusnya hanya dari bukti Paw, jadi progres lama tidak dihitung dan tidak hilang.
 */
export function buildPawMap(
  progress: ProgressDoc,
  labels: {
    paw: (paw: MapPaw) => string
    step: (title: Text) => string
    stage: readonly string[]
    exam: string
  },
  openAll = false,
): StageView[] {
  let ready = true
  const units = mapPaws.map((paw, index): UnitView => {
    const unlocked = ready || openAll
    const completed = Boolean(pawEvidence(progress, 'palm', paw.id))
    ready = completed
    const status = completed ? 'completed' : unlocked ? 'current' : 'locked'
    let currentFound = false
    const lessons = TOES.map((key, toe): LessonView => {
      const step = paw.steps.find((entry) => entry.key === key)!
      const sessions = pawStepSessions(step)
      const evidence = progress.lessons[pawStepId(key, paw.id)]
      // Bukti lama satu sesi punya completedAt, jadi jari yang sudah lulus tetap selesai walau sesinya bertambah.
      const done =
        completed || evidence?.completedAt != null || (evidence?.sessionsDone ?? 0) >= sessions
      let lessonStatus: LessonView['status'] = 'locked'
      if (done) lessonStatus = 'done'
      else if (status === 'current' && !currentFound) {
        lessonStatus = 'current'
        currentFound = true
      }
      return {
        meta: {
          id: pawStepId(key, paw.id),
          title: labels.step(step.title),
          kind: 'pola',
          sessions,
          playableSessions: sessions,
        },
        index: toe,
        status: lessonStatus,
        sessionsDone: done ? sessions : Math.min(evidence?.sessionsDone ?? 0, sessions),
      }
    })
    const lessonsDone = lessons.filter((lesson) => lesson.status === 'done').length
    // Setelah telapak lulus, bantalan menjadi langkah ulang esok hari sampai ulangnya selesai.
    const review = completed && !pawEvidence(progress, 'review', paw.id)
    const pad = paw.steps.find((step) => step.key === (review ? 'review' : 'palm'))!
    return {
      meta: {
        id: paw.id,
        stage: STAGE_ID_BASE + Math.floor(index / PAWS_PER_STAGE) + 1,
        order: index + 1,
        code: String(index + 1),
        title: labels.paw(paw),
        goal: '',
        romajiMode: 'never',
        items: [],
        lessons: lessons.map((lesson) => lesson.meta),
        test: { id: pawStepId(pad.key, paw.id), title: labels.step(pad.title), playable: true },
      },
      status,
      lessons,
      lessonsDone,
      test: {
        status: review
          ? pawReviewReady(progress, undefined, paw.id)
            ? 'current'
            : 'locked'
          : completed
            ? 'done'
            : status === 'current' && lessonsDone === lessons.length
              ? 'current'
              : 'locked',
      },
      gated: false,
    }
  })

  return labels.stage.map((title, index): StageView => {
    const own = units.slice(index * PAWS_PER_STAGE, (index + 1) * PAWS_PER_STAGE)
    return {
      meta: {
        id: STAGE_ID_BASE + index + 1,
        city: PAW_MAP_CITY,
        number: index + 1,
        title,
        units: own.map((unit) => unit.meta),
      },
      city: PAW_MAP_CITY,
      units: own,
      unitsDone: own.filter((unit) => unit.status === 'completed').length,
      exam:
        index === labels.stage.length - 1
          ? {
              id: PAW_CITY_EXAM,
              title: labels.exam,
              status:
                progress.units[PAW_CITY_EXAM]?.status === 'completed'
                  ? 'done'
                  : pawMapDone(progress)
                    ? 'current'
                    : 'locked',
            }
          : null,
    }
  })
}
