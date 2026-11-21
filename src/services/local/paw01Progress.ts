import { gradePawWrite, pawEvidence, pawReviewReady, pawStepId, type PawStep } from '@/domain/paw01'
import { store } from './store'

export function finishPawStep(step: PawStep, answers: readonly (string | number)[]) {
  const correct = step.exercises.map((question, index) => {
    const answer = answers[index]
    return question.kind === 'write'
      ? typeof answer === 'string' && gradePawWrite(question, answer).status === 'correct'
      : answer === question.answer
  })
  const proof = step.key === 'palm' || step.key === 'review'
  const passed = proof
    ? step.exercises.every((question, index) => question.kind !== 'write' || correct[index])
    : correct.every(Boolean)
  const now = Date.now()
  const progress = store.getState().progress
  if (step.key === 'review' && !pawReviewReady(progress)) return false
  if (!passed || pawEvidence(progress, step.key)) return passed

  store.setState((state) => ({
    ...state,
    user:
      state.user && Object.keys(state.progress.lessons).length === 0
        ? {
            ...state.user,
            badges: { ...state.user.badges, 'langkah-pertama': now },
          }
        : state.user,
    progress: {
      ...state.progress,
      lessons: {
        ...state.progress.lessons,
        [pawStepId(step.key)]: {
          sessionsDone: 1,
          timesCompleted: 1,
          completedAt: now,
          bestAccuracy: correct.filter(Boolean).length / correct.length,
        },
      },
    },
  }))
  return true
}
