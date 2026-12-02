import { useCallback, useState } from 'react'
import { prefService, type DevicePrefs } from '@/services'

export function useDevicePref<K extends keyof DevicePrefs>(key: K) {
  const [value, setValue] = useState(() => prefService.get(key))
  const update = useCallback(
    (next: DevicePrefs[K]) => {
      prefService.set(key, next)
      setValue(next)
    },
    [key],
  )
  return [value, update] as const
}
