import { localDate } from '@/domain/dates'
import { feedbackAskDue, noteFeedbackDay } from '@/domain/feedback'
import type { AppState } from '@/services/types'
import { store } from './store'

function learned(state: AppState) {
  return Object.values(state.user?.history ?? {}).some((day) => day.lessons + day.reviews > 0)
}

export const feedService = {
  /** Mencatat hari ini sebagai hari atum dibuka, untuk jadwal ajakan saran. */
  noteOpenDay(now = Date.now()) {
    const state = store.getState()
    if (state.auth.status === 'signedOut' || !state.user?.onboarding) return
    const next = noteFeedbackDay(state.user.settings.feedbackAsk, localDate(now))
    if (!next) return
    store.setState((current) => ({
      ...current,
      user: current.user && {
        ...current.user,
        settings: { ...current.user.settings, feedbackAsk: next },
      },
    }))
  },

  /** Ajakan saran sekali seumur akun. */
  takeFeedbackAsk(now = Date.now()): boolean {
    const state = store.getState()
    const user = state.user
    if (state.auth.status === 'signedOut' || !user?.onboarding || user.settings.resetNotice)
      return false
    if (!feedbackAskDue(user.settings.feedbackAsk, learned(state))) return false
    store.setState((current) => ({
      ...current,
      user: current.user && {
        ...current.user,
        settings: {
          ...current.user.settings,
          feedbackAsk: { ...current.user.settings.feedbackAsk, askedAt: now },
        },
      },
    }))
    return true
  },
}
