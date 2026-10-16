import { demoEnabled } from '@/demo/applyPreset'
import { useAppState } from './useAppState'

/** Akun admin, atau data demo yang dipasang dari akun admin: semua pelajaran, ulangan, ujian, dan obrolan terbuka. */
export function useAdmin(): boolean {
  const { auth, demo } = useAppState()
  return auth.admin === true || (demo.admin === true && !auth.uid)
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
