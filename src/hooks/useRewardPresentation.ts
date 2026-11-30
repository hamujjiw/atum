import { useEffectEvent, useLayoutEffect, useSyncExternalStore } from 'react'

// Tiga hadiah berurutan, angka terakhir, dan waktu untuk penghitung muncul.
const MAX_PRESENTATION_MS = 8000
let presentations = 0
let lastPresentationEnd = -Infinity
const listeners = new Set<() => void>()

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export const rewardPresentationActive = () => presentations > 0
export const rewardPresentationJustEnded = () => performance.now() - lastPresentationEnd < 300

export function useRewardPresentationActive() {
  return useSyncExternalStore(subscribe, rewardPresentationActive, () => false)
}

export function useRewardPresentation(active = true, onTimeout?: () => void) {
  const expire = useEffectEvent(() => onTimeout?.())
  useLayoutEffect(() => {
    if (!active) return
    let released = false
    presentations += 1
    listeners.forEach((listener) => listener())
    const release = () => {
      if (released) return
      released = true
      presentations -= 1
      if (!presentations) lastPresentationEnd = performance.now()
      listeners.forEach((listener) => listener())
    }
    const timer = window.setTimeout(() => {
      expire()
      release()
    }, MAX_PRESENTATION_MS)
    return () => {
      window.clearTimeout(timer)
      release()
    }
  }, [active])
}
