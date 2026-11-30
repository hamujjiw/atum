import { useLayoutEffect, useSyncExternalStore } from 'react'

let presentations = 0
const listeners = new Set<() => void>()

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export const rewardPresentationActive = () => presentations > 0

export function useRewardPresentationActive() {
  return useSyncExternalStore(subscribe, rewardPresentationActive, () => false)
}

export function useRewardPresentation(active = true) {
  useLayoutEffect(() => {
    if (!active) return
    presentations += 1
    listeners.forEach((listener) => listener())
    return () => {
      presentations -= 1
      listeners.forEach((listener) => listener())
    }
  }, [active])
}
