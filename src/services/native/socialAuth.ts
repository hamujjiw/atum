import { SocialLogin } from '@capgo/capacitor-social-login'
import { isAppleSignInEnabled, nativePlatform } from '../platform'
import type { AuthError } from '../types'

export type NativeSocialResult =
  { token: string; nonce: string; fullName?: string } | { error: AuthError }

let initPromise: Promise<void> | null = null

const hex = (bytes: Uint8Array) =>
  Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')

const randomNonce = () => hex(crypto.getRandomValues(new Uint8Array(32)))

async function sha256Hex(text: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return hex(new Uint8Array(digest))
}

function classifyError(error: unknown): AuthError {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return 'network'
  const message =
    error instanceof Error
      ? error.message
      : typeof error === 'object' && error !== null && 'message' in error
        ? String((error as { message: unknown }).message)
        : String(error ?? '')
  if (/cancel|dismiss|aborted|1001|user_canceled|no credentials/i.test(message)) return 'cancelled'
  if (/network|timeout|offline|internet/i.test(message)) return 'network'
  return 'unknown'
}

async function ensureInitialized(): Promise<void> {
  if (initPromise) return initPromise
  const webClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || undefined
  const iOSClientId = import.meta.env.VITE_GOOGLE_IOS_CLIENT_ID || undefined
  const platform = nativePlatform()
  const google =
    platform === 'ios'
      ? iOSClientId
        ? {
            iOSClientId,
            ...(webClientId ? { iOSServerClientId: webClientId } : {}),
            mode: 'online' as const,
          }
        : undefined
      : webClientId
        ? {
            webClientId,
            mode: 'online' as const,
            skipAuthOnlyAuthorizationAfterSignIn: true,
          }
        : undefined

  initPromise = SocialLogin.initialize({
    ...(google ? { google } : {}),
    ...(isAppleSignInEnabled() ? { apple: {} } : {}),
  }).catch((error) => {
    initPromise = null
    throw error
  })
  return initPromise
}

/** Login Google native (Android Credential Manager / iOS GoogleSignIn) dengan nonce SHA-256 untuk Supabase `signInWithIdToken`. */
export async function nativeGoogleSignIn(): Promise<NativeSocialResult> {
  try {
    await ensureInitialized()
    const rawNonce = randomNonce()
    const hashedNonce = await sha256Hex(rawNonce)
    const response = await SocialLogin.login({
      provider: 'google',
      options: {
        ...(nativePlatform() === 'ios' ? { scopes: ['email', 'profile'] } : {}),
        nonce: hashedNonce,
        style: 'standard',
        forcePrompt: true,
      },
    })
    if (response.result.responseType !== 'online' || !response.result.idToken) {
      return { error: 'unknown' }
    }
    return {
      token: response.result.idToken,
      nonce: rawNonce,
      ...(response.result.profile.name ? { fullName: response.result.profile.name } : {}),
    }
  } catch (error) {
    return { error: classifyError(error) }
  }
}

/** Sign in with Apple native di iOS (hanya aktif bila penanda `VITE_APPLE_SIGN_IN=1` menyala). */
export async function nativeAppleSignIn(): Promise<NativeSocialResult> {
  if (!isAppleSignInEnabled()) return { error: 'unknown' }
  try {
    await ensureInitialized()
    const rawNonce = randomNonce()
    const hashedNonce = await sha256Hex(rawNonce)
    const response = await SocialLogin.login({
      provider: 'apple',
      options: {
        scopes: ['email', 'name'],
        nonce: hashedNonce,
      },
    })
    const { idToken, profile } = response.result
    if (!idToken) return { error: 'unknown' }
    const fullName = [profile.givenName, profile.familyName].filter(Boolean).join(' ').trim()
    return {
      token: idToken,
      nonce: rawNonce,
      ...(fullName ? { fullName } : {}),
    }
  } catch (error) {
    return { error: classifyError(error) }
  }
}

export async function nativeSocialSignOut(): Promise<void> {
  try {
    await SocialLogin.logout({ provider: 'google' })
  } catch {
    // Abaikan bila sesi Google native memang belum aktif.
  }
}
