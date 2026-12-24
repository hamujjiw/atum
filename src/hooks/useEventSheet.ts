import { createContext, use } from 'react'
import type { EventProgress } from '@/domain/seasonalEvent'

export interface EventSheetValue {
  progress: EventProgress | null
  today: string
  hasNew: boolean
  openEvent: () => void
  markSeen: () => void
  /** Komik pembuka event ini sudah pernah dibuka di perangkat ini. */
  storyRead: boolean
  markStoryRead: () => void
}

export const EventSheetContext = createContext<EventSheetValue | null>(null)

export function useEventSheet(): EventSheetValue | null {
  return use(EventSheetContext)
}
