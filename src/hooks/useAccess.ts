import { useMemo, useState, useSyncExternalStore } from 'react'
import { canOpenPaw, canOpenPath, type Access, type AccessCheck } from '@/domain/access'
import { accessStore } from '@/services/accessStore'
import { course } from '@/services/local/contentService'
import { useAdmin } from './useAdmin'
import { useAppState } from './useAppState'

/** Hak akses milik akun yang sedang dipakai. Null sebelum server pernah menjawab: tidak ada yang terkunci. */
export function useAccess(): Access | null {
  const { auth } = useAppState()
  const saved = useSyncExternalStore(accessStore.subscribe, accessStore.get)
  return useMemo(() => {
    if (!saved) return null
    if (auth.status === 'guest') return { ...saved.access, createdAt: null, plans: [] }
    return auth.uid && auth.uid === saved.uid ? saved.access : null
  }, [saved, auth.status, auth.uid])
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
      canOpen: (pawId: string) => canOpenPaw(pawId, check),
      canOpenPath: (pathname: string) => canOpenPath(course, pathname, check),
    }
  }, [general, own, progress, now, admin])
}
