import { useMemo, type CSSProperties } from 'react'
import { seasonColors } from '@/components/app/season/art'
import { useJapanSeason } from './useJapanSeason'
import { useSceneNight } from './useSceneNight'

/** Musim, siang atau malam, dan warna pemandangannya. */
export function useSeasonScene() {
  const season = useJapanSeason()
  const night = useSceneNight()
  const style = useMemo(() => seasonColors(season, night) as CSSProperties, [season, night])
  return { season, night, style }
}
