import { demoEnabled } from '@/demo/applyPreset'
import { useAppState } from './useAppState'

/** Akun admin: semua pelajaran, ulangan, ujian, dan obrolan terbuka. */
export function useAdmin(): boolean {
  return useAppState().auth.admin === true
}

/** Menu demo (preset dan gerak kucing) tampil di mode demo dan untuk admin. */
export function useDemoTools(): boolean {
  const admin = useAdmin()
  return demoEnabled || admin
}
