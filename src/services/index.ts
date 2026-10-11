import { authService as deviceAuth } from './local/authService'
import { createCloudAuth } from './supabase/authService'
import { supabase } from './supabase/client'

export { audioService } from './local/audioService'
export { contentService } from './local/contentService'
export { LOCALES, localeService, type Locale } from './local/localeService'
export { progressService } from './local/progressService'
export { store as appStore } from './local/store'
export type * from './types'

/** Akun di Supabase kalau tersedia; di pratinjau artifact dan tanpa konfigurasi, akun simulasi di perangkat. */
export const authService = supabase ? createCloudAuth(supabase) : deviceAuth
