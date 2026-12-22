import { useState } from 'react'
import { useLocation } from 'react-router'
import { useAppState } from '@/hooks/useAppState'
import { useDevicePref } from '@/hooks/useDevicePref'
import { useSplashDone } from '@/hooks/useSplashDone'
import { kanaPassed } from '@/domain/kanaGate'
import { addTour, hasTour, type TourMode } from '@/domain/tabTour'
import { AppTour } from './AppTour'

const TAB_TOURS: Record<string, TourMode> = {
  '/ulangan': 'review',
  '/kana': 'letters',
  '/kata': 'words',
  '/peringkat': 'rank',
  '/profil': 'profile',
}

/** Petunjuk singkat saat sebuah tab dibuka pertama kali. Belajar dan kana memutar turnya sendiri. */
export function TabTour({ pathname }: { pathname: string }) {
  const state = useAppState()
  const splashDone = useSplashDone()
  const { key } = useLocation()
  const [seen, setSeen] = useDevicePref('toursSeen')
  const [closedAt, setClosedAt] = useState<string | null>(null)
  const mode = TAB_TOURS[pathname]
  if (!mode || !splashDone || closedAt === key || !state.user?.onboarding) return null
  if (hasTour(seen, mode)) return null
  // Pengguna lama hanya dikenalkan ke Peringkat; tab lain menunggu tur pertama versi baru di perangkat ini.
  const started = hasTour(seen, 'home') || hasTour(seen, 'kana')
  if (mode !== 'rank' && !started) return null
  if (mode === 'letters' && !kanaPassed(state.progress.kana)) return null
  return (
    <AppTour
      key={mode}
      mode={mode}
      onClose={() => {
        setClosedAt(key)
        setSeen(addTour(seen, mode))
      }}
    />
  )
}
