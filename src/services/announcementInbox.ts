import { parseAnnouncement, type Announcement } from '@/domain/announcement'

/**
 * Pengumuman yang ikut datang bersama tarikan sinkron. Dipisah dari `announcementService` karena bagian ini ikut
 * muat pertama, sedangkan popup dan pengirimnya baru dimuat kalau ada pengumuman.
 */
let current: { uid: string; announcement: Announcement } | null = null
const listeners = new Set<() => void>()

export const announcementInbox = {
  get: () => current,
  put(uid: string, value: unknown) {
    const announcement = parseAnnouncement(value)
    if (current?.uid === uid && current.announcement.id === announcement?.id) return
    if (!current && !announcement) return
    current = announcement ? { uid, announcement } : null
    listeners.forEach((listener) => listener())
  },
  subscribe(listener: () => void) {
    listeners.add(listener)
    return () => void listeners.delete(listener)
  },
}
