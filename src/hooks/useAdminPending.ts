import { useEffect, useSyncExternalStore } from 'react'
import { authService } from '@/services'
import {
  isAdminCheckSettled,
  markAdminCheckSettled,
  subscribeAdminCheck,
} from '@/services/local/adminCheck'
import { useAppState } from './useAppState'

/**
 * Di produksi `stripAdminFlags` menghapus `auth.admin` sampai verifikasi Supabase selesai.
 * Tahan layar sebentar pada pemuatan awal ketika `active` (mis. kota tersimpan belum terbuka atau
 * gerbang kana akan mengalihkan) agar peta tidak berkedip ke Fukuoka lalu lompat ke kota admin.
 * Penahanan berhenti begitu `isAdmin` selesai/gagal, maksimal `timeoutMs`, dan tidak diulang saat
 * berpindah tab kembali ke `/belajar`.
 */
export function useAdminPending(active: boolean, timeoutMs = 4000): boolean {
  const { auth } = useAppState()
  const key = auth.uid ?? ''
  const settled = useSyncExternalStore(
    subscribeAdminCheck,
    () => isAdminCheckSettled(key),
    () => true,
  )
  const pending =
    active &&
    authService.cloud &&
    auth.status === 'linked' &&
    auth.admin === undefined &&
    (typeof navigator === 'undefined' || navigator.onLine !== false) &&
    !settled

  useEffect(() => {
    if (!pending) return
    const timer = window.setTimeout(() => markAdminCheckSettled(key), timeoutMs)
    return () => window.clearTimeout(timer)
  }, [pending, key, timeoutMs])

  return pending
}
