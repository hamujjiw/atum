import { useCallback, useMemo, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { localDate } from '@/domain/dates'
import { eventProgress } from '@/domain/seasonalEvent'
import { useAppState } from '@/hooks/useAppState'
import { EventSheetContext } from '@/hooks/useEventSheet'

const SEEN_STORAGE_KEY = 'atum:event-seen'

function readSeen(): string {
  try {
    return window.localStorage.getItem(SEEN_STORAGE_KEY) ?? ''
  } catch {
    return ''
  }
}

function writeSeen(stamp: string) {
  try {
    window.localStorage.setItem(SEEN_STORAGE_KEY, stamp)
  } catch {
    // Abaikan bila penyimpanan lokal tidak tersedia (misalnya mode privat ketat).
  }
}

export function EventSheetProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate()
  const closet = useAppState().user?.closet
  const today = localDate()
  const progress = useMemo(() => eventProgress(closet, today), [closet, today])
  const [seenStamp, setSeenStamp] = useState(readSeen)

  const seenKey = progress ? `${progress.event.id}:${today}` : ''
  const hasNew = Boolean(
    progress &&
    !progress.unlocked &&
    progress.todayDone < progress.todayTotal &&
    seenStamp !== seenKey,
  )

  const markSeen = useCallback(() => {
    if (!seenKey) return
    writeSeen(seenKey)
    setSeenStamp(seenKey)
  }, [seenKey])

  const openEvent = useCallback(() => {
    markSeen()
    void navigate('/event', { state: { fromApp: true } })
  }, [markSeen, navigate])

  const value = useMemo(
    () => ({ progress, today, hasNew, openEvent, markSeen }),
    [progress, today, hasNew, openEvent, markSeen],
  )

  return <EventSheetContext value={value}>{children}</EventSheetContext>
}
