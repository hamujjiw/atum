import { useMemo } from 'react'
import { activePlan } from '@/domain/access'
import { HIDDEN_CITIES, isUpcomingLevel } from '@/domain/city'
import { buildCourseView } from '@/domain/courseView'
import { kanaPassed } from '@/domain/kanaGate'
import { course } from '@/services/local/contentService'
import { useAccess, useServerNow } from './useAccess'
import { useAdmin } from './useAdmin'
import { useAppState } from './useAppState'

/**
 * Tampilan kota yang dipakai peta, Pilih Kota, koleksi, dan Profil. Kota pada level `UPCOMING_LEVELS` (seperti N2
 * saat ekspansi) disembunyikan untuk semua pengguna termasuk admin; kirim `includeUpcoming = true` hanya untuk rute
 * uji langsung admin (mis. `TicketRoute`).
 */
export function useCourseView(includeUpcoming = false) {
  const { progress } = useAppState()
  const admin = useAdmin()
  const access = useAccess()
  const now = useServerNow()
  const planned = activePlan(access, now) !== null
  const kanaReady = kanaPassed(progress.kana)
  return useMemo(() => {
    const view = buildCourseView(course, progress, kanaReady, admin, planned)
    return {
      ...view,
      cities: view.cities.filter((city) => {
        if (!includeUpcoming && isUpcomingLevel(city.meta.jlptLevel ?? '')) return false
        return admin || !HIDDEN_CITIES.includes(city.meta.id)
      }),
    }
  }, [progress, kanaReady, admin, planned, includeUpcoming])
}
