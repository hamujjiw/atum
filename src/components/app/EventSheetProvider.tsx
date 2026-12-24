import { useCallback, useMemo, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { localDate } from '@/domain/dates'
import { eventProgress } from '@/domain/seasonalEvent'
import { useAppState } from '@/hooks/useAppState'
import { useEventPaused } from '@/hooks/useEventPaused'
import { EventSheetContext } from '@/hooks/useEventSheet'

const SEEN_STORAGE_KEY = 'atum:event-seen'
/** Komik event terakhir yang sudah dibaca di perangkat ini. */
const STORY_STORAGE_KEY = 'atum:event-story'

function readKey(key: string): string {
  try {
    return window.localStorage.getItem(key) ?? ''
  } catch {
    return ''
  }
}

function writeKey(key: string, stamp: string) {
  try {
    window.localStorage.setItem(key, stamp)
  } catch {
    // Abaikan bila penyimpanan lokal tidak tersedia (misalnya mode privat ketat).
  }
}

export function EventSheetProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate()
  const closet = useAppState().user?.closet
  const today = localDate()
  const paused = useEventPaused()
  const progress = useMemo(() => eventProgress(closet, today, paused), [closet, today, paused])
  const [seenStamp, setSeenStamp] = useState(() => readKey(SEEN_STORAGE_KEY))
  const [storySeen, setStorySeen] = useState(() => readKey(STORY_STORAGE_KEY))

  const seenKey = progress ? `${progress.event.id}:${today}` : ''
  const hasNew = Boolean(
    progress &&
    !progress.unlocked &&
    progress.todayDone < progress.todayTotal &&
    seenStamp !== seenKey,
  )

  const markSeen = useCallback(() => {
    if (!seenKey) return
    writeKey(SEEN_STORAGE_KEY, seenKey)
    setSeenStamp(seenKey)
  }, [seenKey])

  const eventId = progress?.event.id ?? ''
  const markStoryRead = useCallback(() => {
    writeKey(STORY_STORAGE_KEY, eventId)
    setStorySeen(eventId)
  }, [eventId])

  const openEvent = useCallback(() => {
    markSeen()
    void navigate('/event', { state: { fromApp: true } })
  }, [markSeen, navigate])

  const value = useMemo(
    () => ({
      progress,
      today,
      hasNew,
      openEvent,
      markSeen,
      storyRead: storySeen === eventId,
      markStoryRead,
    }),
    [progress, today, hasNew, openEvent, markSeen, storySeen, eventId, markStoryRead],
  )

  return <EventSheetContext value={value}>{children}</EventSheetContext>
}
