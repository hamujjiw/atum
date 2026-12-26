import { useMemo } from 'react'
import type { PracticeCheck } from '@/domain/patternPractice'
import { useAccess, useServerNow } from './useAccess'
import { useAdmin } from './useAdmin'
import { useAppState } from './useAppState'
import { useDevicePref } from './useDevicePref'

/** Bahan untuk menentukan pola dan partikel mana yang bisa dilatih pengguna ini. */
export function usePracticeCheck(): PracticeCheck {
  const { progress, srs } = useAppState()
  const access = useAccess()
  const now = useServerNow()
  const admin = useAdmin()
  const [adminAllLearned] = useDevicePref('adminAllLearned')
  const allLearned = admin && adminAllLearned
  return useMemo(
    () => ({ access, progress, srs, now, admin, allLearned }),
    [access, progress, srs, now, admin, allLearned],
  )
}
