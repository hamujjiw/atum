import { useMemo } from 'react'
import {
  adminCloset,
  balance,
  CLOSET_VERSION,
  emptyCloset,
  shopReady,
  type Closet,
} from '@/domain/closet'
import { useAdmin } from './useAdmin'
import { useAppState } from './useAppState'
import { useCourseView } from './useCourseView'

const EMPTY = emptyCloset(CLOSET_VERSION)

/** Kostum yang dimiliki, koban yang dibelanjakan, dan koban bonus. */
export function useCloset(): Closet {
  const closet = useAppState().user?.closet ?? EMPTY
  const admin = useAdmin()
  return useMemo(() => (admin ? adminCloset(closet) : closet), [admin, closet])
}

/** Saldo koban: XP total + koban bonus - koban yang sudah dibelanjakan. */
export function useKoban(): number {
  const { user } = useAppState()
  return useMemo(() => balance(user?.stats ?? { xpTotal: 0 }, user?.closet ?? EMPTY), [user])
}

/** Ikon Toko: saldo cukup untuk set termurah yang belum dimiliki (titik merah) dan sudah pernah memantul. */
export function useShopReady(): { ready: boolean; dot: boolean; nudged: boolean } {
  const { user } = useAppState()
  const view = useCourseView()
  return useMemo(() => {
    const closet = user?.closet ?? EMPTY
    const cities = view.cities.filter((city) => city.unlocked).map((city) => city.meta.id)
    const ready = shopReady(user?.stats ?? { xpTotal: 0 }, closet, cities)
    return { ready, dot: ready && !closet.shopSeen, nudged: Boolean(closet.shopNudged) }
  }, [user, view])
}
