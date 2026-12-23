import { useMemo, useState, useSyncExternalStore } from 'react'
import {
  accessFor,
  canOpenPaw,
  canOpenPath,
  dailyCapOf,
  type Access,
  type AccessCheck,
} from '@/domain/access'
import { accessStore } from '@/services/accessStore'
import { course } from '@/services/local/contentService'
import { useAdmin } from './useAdmin'
import { useAppState } from './useAppState'

/** Hak akses milik akun yang sedang dipakai. Null sebelum server pernah menjawab: tidak ada yang terkunci. */
export function useAccess(): Access | null {
  const { auth } = useAppState()
  const saved = useSyncExternalStore(accessStore.subscribe, accessStore.get)
  return useMemo(() => accessFor(saved, auth), [saved, auth])
}

/** Batas koban harian akun ini. */
export function useDailyCap(): number {
  const access = useAccess()
  const [now] = useState(() => Date.now())
  return dailyCapOf(access, now)
}

/** Aturan kunci paket untuk peta dan penjaga rute. Waktunya dibekukan saat layar dibuka. */
export function usePaidLock() {
  const own = useAccess()
  const { auth, progress } = useAppState()
  const admin = useAdmin()
  const [now] = useState(() => Date.now())
  // Pengunjung tanpa akun (halaman dengar) mengikuti pengaturan umum, sama dengan tamu.
  const general = auth.status === 'signedOut' ? accessStore.get()?.access : undefined
  return useMemo(() => {
    const access = general ? { ...general, createdAt: null, plans: [] } : own
    const check: AccessCheck = { access, progress, now, admin }
    return {
      access,
      /** Kunci belum berlaku: materi paket masih gratis dan diberi catatan halus. */
      preview: access?.lockAt == null || now < access.lockAt,
      canOpen: (pawId: string) => canOpenPaw(pawId, check),
      canOpenPath: (pathname: string) => canOpenPath(course, pathname, check),
    }
  }, [general, own, progress, now, admin])
}
