import type { AppState } from '@/services/types'

/**
 * Satu sumber keputusan akses admin: akun admin, atau data demo yang dipasang dari akun admin. Admin membuka semua
 * Paw, ujian, tes, tiket, surat, cerita, obrolan, kafe, kanji, dan kota (termasuk yang belum rilis) untuk
 * memeriksa isinya. Membuka saja tidak menulis progres; hanya yang benar-benar dikerjakan yang tercatat.
 */
export function adminOpen(state: Pick<AppState, 'auth' | 'demo'>): boolean {
  return state.auth?.admin === true || (state.demo?.admin === true && !state.auth?.uid)
}
