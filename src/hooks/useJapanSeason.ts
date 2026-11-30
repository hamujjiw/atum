import { useLocation } from 'react-router'
import { japanSeason, seasonOverride } from '@/domain/japanSeason'
import { useDemoTools } from './useAdmin'

/** A preview belongs to this URL only; it never changes the account or its saved settings. */
export function useJapanSeason() {
  const { search } = useLocation()
  const previewAllowed = useDemoTools()
  return (previewAllowed ? seasonOverride(search) : null) ?? japanSeason()
}
