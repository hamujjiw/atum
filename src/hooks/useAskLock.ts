import { useEffect } from 'react'
import { accessStore } from '@/services/accessStore'
import { useAppState } from './useAppState'

/** Tamu dan pengunjung tanpa akun tidak ikut sinkron: pengaturan kuncinya ditanya saat materi berbayar dibuka. */
export function useAskLock(paid: boolean) {
  const { auth } = useAppState()
  const ask = paid && auth.status !== 'linked'
  useEffect(() => {
    if (ask) void accessStore.askAsGuest()
  }, [ask])
}
