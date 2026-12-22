import { feedPromptDue, recoverGuestKanaPrompt, shownFeedPrompt } from '@/domain/feedAtum'
import { localDate } from '@/domain/dates'
import { feedbackAskDue, noteFeedbackDay } from '@/domain/feedback'
import type { AppState } from '@/services/types'
import { store } from './store'

const FEED_GAP = 12 * 60 * 60 * 1000

function learned(state: AppState) {
  return Object.values(state.user?.history ?? {}).some((day) => day.lessons + day.reviews > 0)
}

export const feedService = {
  takePrompt(now = Date.now()): boolean {
    let state = store.getState()
    if (
      state.auth.status === 'signedOut' ||
      !state.user?.onboarding ||
      state.user.settings.resetNotice
    )
      return false
    const recovered = recoverGuestKanaPrompt(state, now)
    if (recovered !== state) {
      store.replace(recovered)
      state = recovered
    }
    const feedbackAsked = state.user?.settings.feedbackAsk?.askedAt
    if (feedbackAsked && now - feedbackAsked < FEED_GAP) return false
    if (!feedPromptDue(state.user?.settings.feedPrompt, now)) return false
    store.setState((current) => ({
      ...current,
      user: current.user && {
        ...current.user,
        settings: {
          ...current.user.settings,
          feedPrompt: shownFeedPrompt(current.user.settings.feedPrompt, now),
        },
      },
    }))
    return true
  },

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

  /** Ajakan saran sekali seumur akun. Tidak muncul di hari yang sama dengan ajakan Feed Atum. */
  takeFeedbackAsk(now = Date.now()): boolean {
    const state = store.getState()
    const user = state.user
    if (state.auth.status === 'signedOut' || !user?.onboarding || user.settings.resetNotice)
      return false
    if (!feedbackAskDue(user.settings.feedbackAsk, learned(state))) return false
    const feedShown = user.settings.feedPrompt?.lastShownAt
    if (feedShown && now - feedShown < FEED_GAP) return false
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

  /** True bila ajakan Feed Atum baru saja tampil dalam jeda 12 jam terakhir, supaya popup lain tidak menumpuk. */
  recentFeedPrompt(now = Date.now()): boolean {
    const feedShown = store.getState().user?.settings.feedPrompt?.lastShownAt
    return Boolean(feedShown && now - feedShown < FEED_GAP)
  },
}
