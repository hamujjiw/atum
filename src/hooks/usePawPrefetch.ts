import { useEffect } from 'react'
import { nextPaw } from '@/domain/pawCourse'
import { loadCoursePaw } from '@/domain/pawCourseLoad'
import { nextIncompletePawId } from '@/domain/pawMap'
import type { ProgressDoc } from '@/domain/progressModel'

/**
 * Ambil isi Paw yang sedang dijalani dan Paw sesudahnya di latar saat peramban senggang, setelah peta tampil,
 * supaya keduanya tetap bisa dibuka tanpa internet (service worker menyimpan aset yang pernah diambil).
 */
export function usePawPrefetch(progress: ProgressDoc) {
  const current = nextIncompletePawId(progress)
  useEffect(() => {
    if (!current) return
    const ids = [current, nextPaw(current)?.id].filter((id): id is string => Boolean(id))
    const run = () => ids.forEach((id) => void loadCoursePaw(id).catch(() => undefined))
    // Safari belum punya requestIdleCallback.
    if (typeof window.requestIdleCallback === 'function') {
      const handle = window.requestIdleCallback(run, { timeout: 5000 })
      return () => window.cancelIdleCallback(handle)
    }
    const handle = setTimeout(run, 2000)
    return () => clearTimeout(handle)
  }, [current])
}
