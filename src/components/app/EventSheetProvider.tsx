import { lazy, Suspense, useCallback, useMemo, useState, type ReactNode } from 'react'
import { localDate } from '@/domain/dates'
import { eventProgress } from '@/domain/seasonalEvent'
import { useAppState } from '@/hooks/useAppState'
import { EventSheetContext } from '@/hooks/useEventSheet'

const SEEN_STORAGE_KEY = 'atum:event-seen'

const LazyEventSheet = lazy(() =>
  import('./EventSheet').then((module) => ({ default: module.EventSheet })),
)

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
  const closet = useAppState().user?.closet
  const today = localDate()
  const progress = useMemo(() => eventProgress(closet, today), [closet, today])
  const [open, setOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [seenStamp, setSeenStamp] = useState(readSeen)

  const seenKey = progress ? `${progress.event.id}:${today}` : ''
  const hasNew = Boolean(
    progress &&
    !progress.unlocked &&
    progress.todayDone < progress.todayTotal &&
    seenStamp !== seenKey,
  )

  const openEvent = useCallback(() => {
    if (!seenKey) return
    writeSeen(seenKey)
    setSeenStamp(seenKey)
    setMounted(true)
    setOpen(true)
  }, [seenKey])

  const closeEvent = useCallback(() => setOpen(false), [])

  const value = useMemo(
    () => ({ progress, today, hasNew, openEvent }),
    [progress, today, hasNew, openEvent],
  )

  return (
    <EventSheetContext value={value}>
      {children}
      {mounted && progress && (
        <Suspense fallback={null}>
          <LazyEventSheet open={open} onClose={closeEvent} progress={progress} />
        </Suspense>
      )}
    </EventSheetContext>
  )
}
