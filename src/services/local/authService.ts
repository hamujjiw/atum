import { existingAccount } from '@/demo/presets'
import type { AuthResult, AuthService, Provider } from '../types'
import { newUser, wait } from './defaults'
import { initialState, store } from './store'

const SIMULATED_DELAY = 900
const OK: AuthResult = { status: 'ok' }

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

/** Akun simulasi di perangkat, untuk mockup dan pratinjau artifact. */
export const authService: AuthService = {
  cloud: false,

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
    return OK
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
    return OK
  },

  async signInWithEmail(email) {
    await wait(SIMULATED_DELAY)
    const { auth } = store.getState()
    if (auth.status === 'signedOut') {
      const state = existingAccount('email', displayNameFromEmail(email))
      store.replace({ ...state, user: state.user && { ...state.user, email } })
    } else link('email', null, email)
    return OK
  },

  async completeSignIn() {
    return OK
  },

  async requestPasswordReset() {
    await wait(SIMULATED_DELAY)
    return OK
  },

  async setNewPassword() {
    await wait(SIMULATED_DELAY)
    return OK
  },

  async requestEmailChange(email) {
    await wait(SIMULATED_DELAY)
    store.setState((state) => (state.user ? { ...state, user: { ...state.user, email } } : state))
    return { status: 'confirmEmail' }
  },

  async signOut() {
    store.replace(initialState())
  },

  async deleteAccount() {
    store.replace(initialState())
    return OK
  },

  async adminReport() {
    return null
  },

  async emailSignupOpen() {
    return true
  },
}
