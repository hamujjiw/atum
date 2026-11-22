import { createContext, use } from 'react'

export const KanaLockContext = createContext<() => void>(() => {})

export function useKanaLock() {
  return use(KanaLockContext)
}
