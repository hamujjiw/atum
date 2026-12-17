import { safeReturnPath } from '@/domain/returnPath'
import type { AuthError } from '../types'

/**
 * Login Google langsung ke Google (OpenID Connect, response_type id_token), lalu tokennya ditukar jadi sesi
 * Supabase lewat signInWithIdToken. Halaman Google jadi menampilkan alamat atum, bukan alamat proyek
 * Supabase. Kosong kalau VITE_GOOGLE_CLIENT_ID tidak diisi; saat itu dipakai alur Supabase biasa.
 */
export const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || null

const KEY = 'atum:google'
const CALLBACK = '/masuk/lanjut'
const PENDING_TTL_MS = 10 * 60_000

interface Pending {
  state: string
  nonce: string
  returnTo: string
  createdAt: number
}

export function clearGoogleReturn() {
  try {
    sessionStorage.removeItem(KEY)
  } catch {
    // Penyimpanan diblokir: tidak ada yang perlu dihapus.
  }
}

export type GoogleReturn = { token: string; nonce: string } | { error: AuthError }

const hex = (bytes: Uint8Array) =>
  Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')

const randomHex = () => hex(crypto.getRandomValues(new Uint8Array(32)))

/** Supabase membandingkan nonce di token dengan SHA-256 (hex) dari nonce yang diberikan ke signInWithIdToken. */
async function sha256(text: string) {
  return hex(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))))
}

export async function redirectToGoogle(clientId: string, returnTo: string) {
  const pending: Pending = {
    state: randomHex(),
    nonce: randomHex(),
    returnTo: safeReturnPath(returnTo),
    createdAt: Date.now(),
  }
  sessionStorage.setItem(KEY, JSON.stringify(pending))
  const url = new URL('https://accounts.google.com/o/oauth2/v2/auth')
  url.search = new URLSearchParams({
    client_id: clientId,
    // Harus sama persis dengan yang didaftarkan di Google Cloud, jadi tujuan kembali disimpan di sesi.
    redirect_uri: `${window.location.origin}${CALLBACK}`,
    response_type: 'id_token',
    scope: 'openid email profile',
    // Selalu tampilkan pilihan akun: tanpa ini Google langsung memakai akun terakhir di browser, jadi pengguna
    // bisa masuk ke akun lain dari yang ia maksud (laporan pemilik 3 Desember 2026).
    prompt: 'select_account',
    state: pending.state,
    nonce: await sha256(pending.nonce),
  }).toString()
  window.location.assign(url)
}

/**
 * Membaca hasil dari Google di alamat /masuk/lanjut#id_token=...&state=..., lalu menggantinya dengan
 * /masuk/lanjut?dari=... supaya token tidak tertinggal di alamat dan riwayat browser. Harus dipanggil
 * sebelum router membaca alamat.
 */
export function takeGoogleReturn(): GoogleReturn | null {
  if (window.location.pathname !== CALLBACK || !window.location.hash) return null
  const params = new URLSearchParams(window.location.hash.slice(1))
  if (!params.has('state')) return null
  let pending: Pending | null
  try {
    const raw = sessionStorage.getItem(KEY)
    sessionStorage.removeItem(KEY)
    pending = raw ? (JSON.parse(raw) as Pending | null) : null
  } catch {
    pending = null
  }
  const returnTo = safeReturnPath(pending?.returnTo)
  window.history.replaceState(null, '', `${CALLBACK}?dari=${encodeURIComponent(returnTo)}`)
  if (
    !pending ||
    typeof pending !== 'object' ||
    typeof pending.createdAt !== 'number' ||
    !Number.isFinite(pending.createdAt) ||
    Date.now() - pending.createdAt > PENDING_TTL_MS ||
    params.get('state') !== pending.state
  ) {
    return { error: 'unknown' }
  }
  const error = params.get('error')
  if (error) return { error: error === 'access_denied' ? 'cancelled' : 'unknown' }
  const token = params.get('id_token')
  return token ? { token, nonce: pending.nonce } : { error: 'unknown' }
}
