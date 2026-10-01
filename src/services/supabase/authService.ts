import { authService as deviceAuth } from '../local/authService'
import { initialState, store } from '../local/store'
import type { AuthError, AuthResult, AuthService } from '../types'
import type { SupabaseClient } from './client'
import { createSync } from './sync'

const OK: AuthResult = { status: 'ok' }

const ERRORS: Record<string, AuthError> = {
  invalid_credentials: 'wrongPassword',
  email_not_confirmed: 'notConfirmed',
  user_already_exists: 'emailTaken',
  email_exists: 'emailTaken',
  weak_password: 'weakPassword',
  over_email_send_rate_limit: 'rateLimited',
  over_request_rate_limit: 'rateLimited',
  // Tautan konfirmasi dibuka di browser lain: emailnya sudah terkonfirmasi, tinggal masuk.
  bad_code_verifier: 'signInAgain',
  flow_state_not_found: 'signInAgain',
  flow_state_expired: 'signInAgain',
}

function failure(error: { code?: string; name?: string } | null | undefined): AuthResult {
  const known = error?.code ? ERRORS[error.code] : undefined
  if (known) return { status: 'error', error: known }
  if (error?.name === 'AuthRetryableFetchError' || !navigator.onLine)
    return { status: 'error', error: 'network' }
  return { status: 'error', error: 'unknown' }
}

/** Alamat kembali setelah Google atau tautan email; hanya jalur di dalam aplikasi yang diterima. */
function callbackUrl(returnTo: string) {
  const target = returnTo.startsWith('/') && !returnTo.startsWith('//') ? returnTo : '/belajar'
  return `${window.location.origin}/masuk/lanjut?dari=${encodeURIComponent(target)}`
}

/** Akun dan progres tersimpan di Supabase; progres tetap dipakai dari perangkat dan dikirim di belakang. */
export function createCloudAuth(supabase: SupabaseClient): AuthService {
  const sync = createSync(supabase)

  supabase.auth.onAuthStateChange((event, session) => {
    if (event === 'SIGNED_OUT') {
      sync.disconnect()
      return
    }
    // Panggilan Supabase di dalam callback ini bisa macet, jadi dijalankan sesudahnya.
    if (session && (event === 'INITIAL_SESSION' || event === 'SIGNED_IN'))
      window.setTimeout(() => void sync.connect(session).catch(() => undefined), 0)
  })

  return {
    cloud: true,
    startGuest: deviceAuth.startGuest,

    async signInWithGoogle(returnTo) {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: callbackUrl(returnTo) },
      })
      return error ? failure(error) : OK
    },

    async signUpWithEmail(name, email, password) {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: name }, emailRedirectTo: callbackUrl('/belajar') },
      })
      if (error) return failure(error)
      // Email yang sudah terdaftar dibalas akun palsu tanpa identitas, supaya tidak bisa ditebak.
      if (data.user && data.user.identities?.length === 0)
        return { status: 'error', error: 'emailTaken' }
      if (!data.session) return { status: 'confirmEmail' }
      try {
        await sync.connect(data.session, name)
        return OK
      } catch (syncError) {
        return failure(syncError as { code?: string })
      }
    },

    async signInWithEmail(email, password) {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) return failure(error)
      try {
        await sync.connect(data.session)
        return OK
      } catch (syncError) {
        return failure(syncError as { code?: string })
      }
    },

    async completeSignIn() {
      const params = new URLSearchParams(window.location.search)
      const denied = params.get('error')
      if (denied)
        return { status: 'error', error: denied === 'access_denied' ? 'cancelled' : 'unknown' }
      // Kode dari Google atau tautan email ditukar jadi sesi saat klien dibuat; getSession menunggunya.
      const { data, error } = await supabase.auth.getSession()
      if (error || !data.session) return failure(error ?? { code: 'flow_state_not_found' })
      try {
        await sync.connect(data.session)
        return OK
      } catch (syncError) {
        return failure(syncError as { code?: string })
      }
    },

    async signOut() {
      await sync.flush()
      sync.disconnect()
      try {
        await supabase.auth.signOut()
      } catch {
        // Offline: sesi di perangkat tetap dihapus oleh Supabase.
      }
      store.replace(initialState())
    },

    async deleteAccount() {
      const { error } = await supabase.rpc('delete_account')
      if (error) return failure(error)
      sync.disconnect()
      await supabase.auth.signOut({ scope: 'local' })
      store.replace(initialState())
      return OK
    },
  }
}
