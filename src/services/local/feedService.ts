import { feedPromptDue, recoverGuestKanaPrompt, shownFeedPrompt } from '@/domain/feedAtum'
import { store } from './store'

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
}
