import { useCallback, useSyncExternalStore } from 'react'
import { prefService, type DevicePrefs } from '@/services'

export function useDevicePref<K extends keyof DevicePrefs>(key: K) {
  const read = useCallback(() => prefService.get(key), [key])
  const value = useSyncExternalStore(prefService.subscribe, read, read)
  const update = useCallback((next: DevicePrefs[K]) => prefService.set(key, next), [key])
  return [value, update] as const
}
