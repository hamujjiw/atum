import { authService as deviceAuth } from './local/authService'
import { reportService as deviceReports } from './local/reportService'
import { createCloudAuth } from './supabase/authService'
import { createCloudReports } from './supabase/reportService'
import { supabase } from './supabase/client'

export { audioService } from './local/audioService'
export { contentService } from './local/contentService'
export { LOCALES, localeService, type Locale } from './local/localeService'
export { progressService } from './local/progressService'
export { feedService } from './local/feedService'
export { prefService, type DevicePrefs } from './local/prefService'
export { store as appStore } from './local/store'
export type * from './types'

/** Akun di Supabase kalau tersedia; di pratinjau artifact dan tanpa konfigurasi, akun simulasi di perangkat. */
export const authService = supabase ? createCloudAuth(supabase) : deviceAuth

/** Laporan soal dikirim ke server kalau ada akun di Supabase. */
export const reportService = supabase ? createCloudReports(supabase) : deviceReports
