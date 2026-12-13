import { demoBuild, demoEnabled } from '@/demo/applyPreset'
import { adminOpen } from '@/domain/adminAccess'
import { learnedAllView } from '@/domain/adminView'
import { itemsById } from '@/services/local/contentService'
import type { AppState } from '@/services/types'
import { useDevicePref } from './useDevicePref'
import { useAppState } from './useAppState'

/** Akun admin, atau data demo yang dipasang dari akun admin: semua isi terbuka (`adminOpen`). */
export function useAdmin(): boolean {
  return adminOpen(useAppState())
}

/** Menu demo (preset dan gerak kucing) tampil di mode demo dan untuk admin. */
export function useDemoTools(): boolean {
  const admin = useAdmin()
  return demoEnabled || admin
}

/** Sedang memakai data demo dari akun admin: akunnya tetap aman di server dan bisa dipulihkan. */
export function useAdminDemo(): boolean {
  const { auth, demo } = useAppState()
  return demo.admin === true && !auth.uid
}

/**
 * Belajar di rumah dan Buku Paw sedang dikunci (keputusan pemilik 5 Desember 2026): terbuka untuk admin dan build
 * demo saja. Sengaja tanpa `?demo=1`, yang bisa dipasang pengunjung di build produksi.
 */
export function useHomeLearningOpen(): boolean {
  const admin = useAdmin()
  return admin || demoBuild
}

let lastView: { source: AppState; value: AppState } | null = null

/**
 * Keadaan untuk tampilan Huruf, Kanji, Kata, Ulangan, dan Profil. Untuk admin (bisa dimatikan di Pengaturan) semua
 * kana, kanji, dan kata tampil sudah dipelajari; yang disimpan tetap progres akun yang asli.
 */
export function useLearnedView(): AppState {
  const state = useAppState()
  const [allLearned] = useDevicePref('adminAllLearned')
  return allLearned && adminOpen(state) ? sharedLearnedView(state) : state
}

// Banyak komponen memakai tampilan ini sekaligus; satu hasil per keadaan supaya turunannya tidak dihitung ulang.
function sharedLearnedView(state: AppState): AppState {
  if (lastView?.source !== state) {
    lastView = { source: state, value: learnedAllView(state, Object.values(itemsById)) }
  }
  return lastView.value
}
