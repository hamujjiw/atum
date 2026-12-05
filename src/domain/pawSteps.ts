import { paw01, pawStepWordIds } from './paw01'
import { stepSessions } from './pawDrill'
import { paw02, paw02StepItemIds } from './paw02'
import { coursePawStepItemIds, pawCourse } from './pawCourse'

const teaching = <Step extends Parameters<typeof stepSessions>[0]>(
  id: string,
  steps: Step[],
  itemIds: (step: Step) => string[],
) =>
  steps.flatMap((step) =>
    stepSessions(step).map(({ cards }, session) => ({
      id,
      key: (step as Step & { key: string }).key,
      session,
      items: itemIds({ ...step, cards }),
    })),
  )

/** Butir yang dikenalkan tiap sesi langkah Paw, berurutan. */
export const pawTeaching = [
  ...teaching(paw01.id, paw01.steps, pawStepWordIds),
  ...teaching(paw02.id, paw02.steps, paw02StepItemIds),
  // Indeks ringkas tidak membawa soal; sesinya cukup untuk kartu yang dikenalkan.
  ...pawCourse.flatMap((paw) =>
    teaching(
      paw.id,
      paw.steps.map((step) => ({
        ...step,
        exercises: [],
        sessions: step.sessions.map(({ cards }) => ({ cards, exercises: [] })),
      })),
      coursePawStepItemIds,
    ),
  ),
]
