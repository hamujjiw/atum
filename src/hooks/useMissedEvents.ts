import { useState, useSyncExternalStore } from 'react'
import { activePlan } from '@/domain/access'
import { chasedEvent, missedEvents, type MissedEvent } from '@/domain/seasonalEvent'
import { catchUpChoice } from '@/services/catchUpChoice'
import { useAccess } from './useAccess'
import { useAppState } from './useAppState'
import { useEventPaused } from './useEventPaused'

/** Kostum event yang kelewat, khusus pemilik Pass atau Maneki. Kosong untuk yang lain. */
export function useMissedEvents(today: string): {
  missed: MissedEvent[]
  chased: MissedEvent | null
  choose: (theme: string) => void
} {
  const access = useAccess()
  const closet = useAppState().user?.closet
  const paused = useEventPaused()
  const [now] = useState(() => Date.now())
  const choice = useSyncExternalStore(catchUpChoice.subscribe, catchUpChoice.get)
  const missed = !paused && activePlan(access, now) ? missedEvents(closet, today) : []
  return { missed, chased: chasedEvent(missed, choice), choose: catchUpChoice.put }
}
