import { paw01, pawStepWordIds } from './paw01'
import { paw02, paw02StepItemIds } from './paw02'
import { coursePawStepItemIds, pawCourse } from './pawCourse'

export const pawTeaching = [
  ...paw01.steps.map((step) => ({ id: paw01.id, key: step.key, items: pawStepWordIds(step) })),
  ...paw02.steps.map((step) => ({ id: paw02.id, key: step.key, items: paw02StepItemIds(step) })),
  ...pawCourse.flatMap((paw) =>
    paw.steps.map((step) => ({ id: paw.id, key: step.key, items: coursePawStepItemIds(step) })),
  ),
]
