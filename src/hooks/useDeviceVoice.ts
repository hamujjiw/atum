import { useSyncExternalStore } from 'react'
import { audioService } from '@/services'

/** Nama suara Jepang perangkat yang dipakai, atau null kalau perangkat tidak punya. */
export function useDeviceVoice(): string | null {
  return useSyncExternalStore(audioService.onVoicesChange, audioService.deviceVoiceName, () => null)
}
