import { useSyncExternalStore } from 'react'

let playing = false
const listeners = new Set<() => void>()

export function setSplashPlaying(value: boolean) {
  playing = value
  for (const listener of listeners) listener()
}

/** Selama animasi pembuka diputar, jendela yang muncul sendiri (misalnya tawaran ngobrol) menunggu. */
export function useSplashDone(): boolean {
  return !useSyncExternalStore(
    (listener) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    () => playing,
  )
}
