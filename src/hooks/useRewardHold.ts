import { useSyncExternalStore } from 'react'

/**
 * Bagian XP, streak, dan koban yang belum "mendarat": penghitung di bar atas menahan angka lamanya sampai hadiah
 * yang terbang dari tengah layar tiba, baru kemudian bertambah.
 */
interface RewardHold {
  xp: number
  streak: number
  koban: number
}

const NONE: RewardHold = { xp: 0, streak: 0, koban: 0 }
let hold = NONE
const listeners = new Set<() => void>()

export function setRewardHold(next: RewardHold) {
  hold = next.xp === 0 && next.streak === 0 && next.koban === 0 ? NONE : next
  listeners.forEach((listener) => listener())
}

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useRewardHold(): RewardHold {
  return useSyncExternalStore(
    subscribe,
    () => hold,
    () => NONE,
  )
}
