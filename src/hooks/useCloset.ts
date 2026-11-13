import { useMemo } from 'react'
import { balance, CLOSET_VERSION, emptyCloset, type Closet } from '@/domain/closet'
import { useAppState } from './useAppState'

const EMPTY = emptyCloset(CLOSET_VERSION)

/** Kostum yang dimiliki, koban yang dibelanjakan, dan koban bonus. */
export function useCloset(): Closet {
  return useAppState().user?.closet ?? EMPTY
}

/** Saldo koban: XP total + koban bonus - koban yang sudah dibelanjakan. */
export function useKoban(): number {
  const { user } = useAppState()
  return useMemo(() => balance(user?.stats ?? { xpTotal: 0 }, user?.closet ?? EMPTY), [user])
}
