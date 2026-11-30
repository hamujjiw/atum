import { feedPromptDue, shownFeedPrompt } from '@/domain/feedAtum'
import { store } from './store'

export const feedService = {
  takePrompt(now = Date.now()): boolean {
    const state = store.getState()
    if (
      state.auth.status !== 'linked' ||
      !state.user?.onboarding ||
      state.user.settings.resetNotice ||
      !feedPromptDue(state.user.settings.feedPrompt, now)
    )
      return false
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
}
