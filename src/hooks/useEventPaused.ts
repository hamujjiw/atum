import { useSyncExternalStore } from 'react'
import { eventSwitch } from '@/services/eventSwitch'
import { useAppState } from './useAppState'

/** Event sedang dimatikan lewat tombol darurat di Dashboard. */
export function useEventPaused(): boolean {
  const { auth } = useAppState()
  return useSyncExternalStore(eventSwitch.subscribe, () => eventSwitch.pausedFor(auth))
}
