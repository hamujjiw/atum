import { existingAccount } from '@/demo/presets'
import type { AuthService, Provider } from '../types'
import { newUser, wait } from './defaults'
import { initialState, store } from './store'

const SIMULATED_DELAY = 900

function displayNameFromEmail(email: string) {
  const local = email.split('@')[0] ?? ''
  return local.charAt(0).toUpperCase() + local.slice(1)
}

function link(provider: Provider, name: string | null, email: string | null) {
  store.setState((state) => {
    const user = state.user ?? newUser(Date.now())
    return {
      ...state,
      auth: { status: 'linked', provider },
      user: {
        ...user,
        provider,
        displayName: name ?? user.displayName,
        email: email ?? user.email,
      },
    }
  })
}

export const authService: AuthService = {
  startGuest() {
    store.setState((state) =>
      state.user
        ? state
        : { ...state, auth: { status: 'guest', provider: null }, user: newUser(Date.now()) },
    )
  },

  async signInWithGoogle() {
    await wait(SIMULATED_DELAY)
    const { auth } = store.getState()
    if (auth.status === 'signedOut') store.replace(existingAccount('google', 'Qiyala'))
    else link('google', 'Pengguna Google', null)
  },

  async signUpWithEmail(name, email) {
    await wait(SIMULATED_DELAY)
    const { auth } = store.getState()
    if (auth.status === 'signedOut') {
      store.replace({
        ...initialState(),
        auth: { status: 'linked', provider: 'email' },
        user: newUser(Date.now()),
      })
    }
    link('email', name, email)
  },

  async signInWithEmail(email) {
    await wait(SIMULATED_DELAY)
    const { auth } = store.getState()
    if (auth.status === 'signedOut') {
      const state = existingAccount('email', displayNameFromEmail(email))
      store.replace({ ...state, user: state.user && { ...state.user, email } })
    } else link('email', null, email)
  },

  signOut() {
    store.replace(initialState())
  },
}
