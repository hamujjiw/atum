import { useMemo, useSyncExternalStore } from 'react'
import {
  accessFor,
  canBrowsePaw,
  canOpenPaw,
  canOpenPath,
  dailyCapOf,
  ownedProgress,
  type Access,
  type AccessCheck,
} from '@/domain/access'
import type { ProgressDoc } from '@/domain/progressModel'
import { accessStore, serverNow } from '@/services/accessStore'
import { course } from '@/services/local/contentService'
import { useAdmin } from './useAdmin'
import { useAppState } from './useAppState'

/** Hak akses milik akun yang sedang dipakai. Null sebelum server pernah menjawab: tidak ada yang terkunci. */
export function useAccess(): Access | null {
  const { auth } = useAppState()
  const saved = useSyncExternalStore(accessStore.subscribe, accessStore.get)
  return useMemo(() => accessFor(saved, auth), [saved, auth])
}

/** Waktu server, dibekukan saat layar dibuka dan dihitung ulang setiap jawaban server berubah. */
export function useServerNow(): number {
  const saved = useSyncExternalStore(accessStore.subscribe, accessStore.get)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(() => serverNow(), [saved])
}

/** Batas koban harian akun ini. */
export function useDailyCap(): number {
  const access = useAccess()
  const now = useServerNow()
  return dailyCapOf(access, now)
}

/** Progres tanpa materi yang terkunci paket, untuk obrolan, cerita, dan surat. */
export function useOwnedProgress(): ProgressDoc {
  const access = useAccess()
  const { progress } = useAppState()
  const admin = useAdmin()
  const now = useServerNow()
  return useMemo(
    () => ownedProgress(course, { access, progress, now, admin }),
    [access, progress, now, admin],
  )
}

/** Aturan kunci paket untuk peta dan penjaga rute. Waktunya dibekukan saat layar dibuka. */
export function usePaidLock() {
  const access = useAccess()
  const { progress } = useAppState()
  const admin = useAdmin()
  const now = useServerNow()
  return useMemo(() => {
    const check: AccessCheck = { access, progress, now, admin }
    return {
      access,
      /** Kunci belum berlaku: materi paket masih gratis dan diberi catatan halus. */
      preview: access?.lockAt == null || now < access.lockAt,
      canOpen: (pawId: string) => canOpenPaw(pawId, check),
      /** Untuk daftar isi Paw di luar pelajarannya: Paw contoh tetap tertutup sampai dipelajari. */
      canBrowse: (pawId: string) => canBrowsePaw(pawId, check),
      canOpenPath: (pathname: string) => canOpenPath(course, pathname, check),
    }
  }, [access, progress, now, admin])
}
