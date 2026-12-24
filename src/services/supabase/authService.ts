import { safeReturnPath } from '@/domain/returnPath'
import { localeService } from '@/services/local/localeService'
import { markAdminCheckSettled } from '../local/adminCheck'
import { authService as deviceAuth } from '../local/authService'
import { prefService } from '../local/prefService'
import { initialState, store } from '../local/store'
import { isAppleSignInEnabled, isNativeApp, publicAppOrigin } from '../platform'
import type { Session } from '@supabase/supabase-js'
import type { AuthError, AuthResult, AuthService, RetentionReport } from '../types'
import type { SupabaseClient } from './client'
import {
  clearGoogleReturn,
  googleClientId,
  redirectToGoogle,
  takeGoogleReturn,
  type GoogleReturn,
} from './google'
import { createSync } from './sync'

const OK: AuthResult = { status: 'ok' }

const ERRORS: Record<string, AuthError> = {
  invalid_credentials: 'wrongPassword',
  email_not_confirmed: 'notConfirmed',
  user_already_exists: 'emailTaken',
  email_exists: 'emailTaken',
  email_address_invalid: 'invalidEmail',
  validation_failed: 'invalidEmail',
  weak_password: 'weakPassword',
  same_password: 'samePassword',
  over_email_send_rate_limit: 'rateLimited',
  over_request_rate_limit: 'rateLimited',
  email_provider_disabled: 'emailUnavailable',
  captcha_failed: 'humanCheck',
  // Tautan konfirmasi dibuka di browser lain: emailnya sudah terkonfirmasi, tinggal masuk.
  bad_code_verifier: 'signInAgain',
  flow_state_not_found: 'signInAgain',
  flow_state_expired: 'signInAgain',
}

function failure(
  error: { code?: string; name?: string; message?: string; status?: number } | null | undefined,
): AuthResult {
  const known = error?.code ? ERRORS[error.code] : undefined
  if (known) return { status: 'error', error: known }
  if (
    (error?.code === 'unexpected_failure' ||
      (typeof error?.status === 'number' && error.status >= 500) ||
      error?.status === 429) &&
    typeof error?.message === 'string' &&
    /mail|smtp|quota/i.test(error.message)
  ) {
    return { status: 'error', error: 'emailUnavailable' }
  }
  if (error?.name === 'AuthRetryableFetchError' || !navigator.onLine)
    return { status: 'error', error: 'network' }
  return { status: 'error', error: 'unknown' }
}

/**
 * Membaca galat callback dari query atau hash. Supabase mengirim `error=access_denied` beserta
 * `error_code=otp_expired` untuk tautan email yang sudah terpakai/kedaluwarsa, jadi kode dicek dulu
 * agar tidak salah tampil sebagai pembatalan login Google.
 */
function callbackErrorFromUrl(): AuthError | null {
  const search = new URLSearchParams(window.location.search)
  const hash = window.location.hash ? new URLSearchParams(window.location.hash.slice(1)) : null
  const code = search.get('error_code') || hash?.get('error_code') || null
  const error = search.get('error') || hash?.get('error') || null
  if (!code && !error) return null
  if (code === 'otp_expired') return 'linkUsed'
  if (code && ERRORS[code]) return ERRORS[code]
  if (error === 'access_denied' && (!code || code === 'access_denied')) return 'cancelled'
  return 'unknown'
}

/** Hapus sisa token sesi Supabase di localStorage bila signOut gagal saat offline. */
function clearStoredSupabaseSession() {
  try {
    const rawUrl = import.meta.env.VITE_SUPABASE_URL
    if (typeof rawUrl !== 'string' || !rawUrl) return
    const ref = new URL(rawUrl).hostname.split('.')[0]
    if (!ref) return
    const prefix = `sb-${ref}-auth-token`
    for (let i = window.localStorage.length - 1; i >= 0; i -= 1) {
      const key = window.localStorage.key(i)
      if (key && key.startsWith(prefix)) window.localStorage.removeItem(key)
    }
  } catch {
    // Abaikan bila URL tidak valid atau localStorage diblokir.
  }
}

/** Alamat kembali setelah Google atau tautan email. */
function callbackUrl(returnTo: string) {
  return `${publicAppOrigin()}/masuk/lanjut?dari=${encodeURIComponent(safeReturnPath(returnTo))}`
}

/** Akun dan progres tersimpan di Supabase; progres tetap dipakai dari perangkat dan dikirim di belakang. */
export function createCloudAuth(supabase: SupabaseClient): AuthService {
  const sync = createSync(supabase)
  // Dibaca saat layanan dibuat, sebelum router membaca alamat halaman.
  const googleReturn = googleClientId ? takeGoogleReturn() : null
  // StrictMode memanggil completeSignIn dua kali; token Google hanya boleh ditukar sekali.
  let googleSignIn: Promise<AuthResult> | null = null

  async function connect(session: Session, name?: string): Promise<AuthResult> {
    try {
      await sync.connect(session, name, true)
      return OK
    } catch (syncError) {
      return failure(syncError as { code?: string })
    }
  }

  async function restoreSession(previousUid: string | null) {
    if (!previousUid) return
    const currentUid = store.getState().auth.uid ?? null
    if (currentUid !== previousUid) {
      if (!currentUid) markAdminCheckSettled(null)
      return
    }
    const { data } = await supabase.auth.getSession()
    const afterUid = store.getState().auth.uid ?? null
    if (data.session?.user.id === previousUid && afterUid === previousUid) {
      void sync.connect(data.session).catch(() => undefined)
    } else if (!data.session && !afterUid) {
      markAdminCheckSettled(null)
    } else if (!data.session && afterUid === previousUid) {
      markAdminCheckSettled(previousUid)
    }
  }

  async function finishIdToken(
    provider: 'google' | 'apple',
    result: GoogleReturn & { fullName?: string },
  ): Promise<AuthResult> {
    if ('error' in result) return { status: 'error', error: result.error }
    const previousUid = store.getState().auth.uid ?? null
    await sync.handover()
    const { data, error } = await supabase.auth.signInWithIdToken({
      provider,
      token: result.token,
      nonce: result.nonce,
    })
    if (error || !data.session) {
      await restoreSession(previousUid)
      return failure(error)
    }
    return connect(data.session, result.fullName)
  }

  const finishGoogle = (result: GoogleReturn) => finishIdToken('google', result)

  supabase.auth.onAuthStateChange((event, session) => {
    if (event === 'SIGNED_OUT') {
      sync.disconnect()
      clearGoogleReturn()
      prefService.remove('adminAllLearned')
      if (store.getState().auth.status === 'linked') store.replace(initialState())
      return
    }
    if (event === 'INITIAL_SESSION' && !session) {
      markAdminCheckSettled(null)
      return
    }
    // Panggilan Supabase di dalam callback ini bisa macet, jadi dijalankan sesudahnya.
    if (session && (event === 'INITIAL_SESSION' || event === 'SIGNED_IN'))
      window.setTimeout(() => void sync.connect(session).catch(() => undefined), 0)
  })

  return {
    cloud: true,
    appleSignInReady: import.meta.env.MODE === 'mobile' && isAppleSignInEnabled(),
    startGuest: deviceAuth.startGuest,

    async signInWithGoogle(returnTo) {
      if (import.meta.env.MODE === 'mobile' && isNativeApp()) {
        const { nativeGoogleSignIn } = await import('../native/socialAuth')
        return finishIdToken('google', await nativeGoogleSignIn())
      }
      if (googleClientId) {
        try {
          await redirectToGoogle(googleClientId, safeReturnPath(returnTo))
          return { status: 'ok', redirecting: true }
        } catch {
          return failure(null)
        }
      }
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: callbackUrl(returnTo), queryParams: { prompt: 'select_account' } },
      })
      return error ? failure(error) : { status: 'ok', redirecting: true }
    },

    async signInWithApple() {
      if (import.meta.env.MODE !== 'mobile' || !isAppleSignInEnabled())
        return { status: 'error', error: 'unknown' }
      const { nativeAppleSignIn } = await import('../native/socialAuth')
      return finishIdToken('apple', await nativeAppleSignIn())
    },

    async signUpWithEmail(name, email, password, returnTo, captchaToken) {
      const previousUid = store.getState().auth.uid ?? null
      await sync.handover()
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        // Bahasa disimpan di akun supaya email Supabase (konfirmasi, atur ulang sandi) memakai bahasa yang sama.
        options: {
          data: { full_name: name, locale: localeService.locale },
          emailRedirectTo: callbackUrl(returnTo),
          captchaToken,
        },
      })
      if (error) {
        await restoreSession(previousUid)
        return failure(error)
      }
      // Email yang sudah terdaftar dibalas konfirmasi yang sama, supaya akun tidak bisa ditebak.
      if (data.user && data.user.identities?.length === 0) {
        await restoreSession(previousUid)
        return { status: 'confirmEmail' }
      }
      if (!data.session) {
        await restoreSession(previousUid)
        return { status: 'confirmEmail' }
      }
      return connect(data.session, name)
    },

    async signInWithEmail(email, password, captchaToken) {
      const previousUid = store.getState().auth.uid ?? null
      await sync.handover()
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
        options: { captchaToken },
      })
      if (error) {
        await restoreSession(previousUid)
        return failure(error)
      }
      return connect(data.session)
    },

    async completeSignIn() {
      if (googleReturn) return (googleSignIn ??= finishGoogle(googleReturn))
      const urlError = callbackErrorFromUrl()
      if (urlError) return { status: 'error', error: urlError }
      // Kode dari Google atau tautan email ditukar jadi sesi saat klien dibuat; getSession menunggunya.
      const { data, error } = await supabase.auth.getSession()
      if (error || !data.session) return failure(error ?? { code: 'flow_state_not_found' })
      return connect(data.session)
    },

    async requestPasswordReset(email, captchaToken) {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${publicAppOrigin()}/masuk/sandi-baru`,
        captchaToken,
      })
      if (!error) return OK
      const result = failure(error)
      // Selain gangguan jaringan, batas kirim, dan pengecekan bot, hasilnya selalu "terkirim" supaya akun tidak bisa ditebak.
      return result.status === 'error' &&
        (result.error === 'network' ||
          result.error === 'rateLimited' ||
          result.error === 'humanCheck')
        ? result
        : OK
    },

    async setNewPassword(password) {
      const urlError = callbackErrorFromUrl()
      if (urlError) {
        return {
          status: 'error',
          error:
            urlError === 'linkUsed' || urlError === 'cancelled' || urlError === 'signInAgain'
              ? 'linkExpired'
              : urlError,
        }
      }
      // Kode dari tautan email ditukar jadi sesi saat klien dibuat; getSession menunggunya.
      // Jika penukaran PKCE gagal, `code` tetap ada di URL dan sesi lama tidak boleh dipakai mengganti sandi.
      const { data, error: sessionError } = await supabase.auth.getSession()
      if (sessionError || !data.session || new URLSearchParams(window.location.search).has('code'))
        return { status: 'error', error: 'linkExpired' }
      const { error } = await supabase.auth.updateUser({ password })
      if (error) return failure(error)
      return connect(data.session)
    },

    async requestEmailChange(email) {
      const { error } = await supabase.auth.updateUser(
        { email },
        { emailRedirectTo: callbackUrl('/pengaturan') },
      )
      if (!error) return { status: 'confirmEmail' }
      const result = failure(error)
      // Jangan bocorkan apakah email tujuan sudah terdaftar di akun lain.
      if (result.status === 'error' && result.error === 'emailTaken')
        return { status: 'confirmEmail' }
      return result
    },

    async signOut() {
      await sync.flush().catch(() => {})
      sync.disconnect()
      clearGoogleReturn()
      prefService.remove('adminAllLearned')
      if (import.meta.env.MODE === 'mobile' && isNativeApp()) {
        await import('../native/socialAuth')
          .then((module) => module.nativeSocialSignOut())
          .catch(() => {})
      }
      try {
        const { error } = await supabase.auth.signOut()
        if (error) {
          await supabase.auth.signOut({ scope: 'local' }).catch(() => {})
          clearStoredSupabaseSession()
        }
      } catch {
        // Offline: paksa hapus sesi lokal agar refresh_token tidak memicu masuk ulang diam-diam.
        await supabase.auth.signOut({ scope: 'local' }).catch(() => {})
        clearStoredSupabaseSession()
      }
      store.replace(initialState())
    },

    async deleteAccount() {
      const { error } = await supabase.rpc('delete_account')
      if (error) return failure(error)
      sync.disconnect()
      clearGoogleReturn()
      prefService.remove('adminAllLearned')
      try {
        await supabase.auth.signOut({ scope: 'local' })
      } catch {
        clearStoredSupabaseSession()
      }
      store.replace(initialState())
      return OK
    },

    async adminReport() {
      const { data, error } = await supabase.rpc('admin_retention')
      if (error || !data) return null
      return data as unknown as RetentionReport
    },

    async emailSignupOpen() {
      try {
        const { data, error } = await supabase.rpc('email_signup_open')
        if (error || typeof data !== 'boolean') return true
        return data
      } catch {
        return true
      }
    },
  }
}
