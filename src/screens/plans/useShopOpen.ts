import { useAccess } from '@/hooks/useAccess'
import { useAdmin } from '@/hooks/useAdmin'
import { useAppState } from '@/hooks/useAppState'
import { purchaseService } from '@/services/purchaseService'

/** Paket bisa dibeli: sudah dijual, atau akun admin yang mencoba pembayarannya sebelum dijual. */
export function useShopOpen(): boolean {
  const { auth } = useAppState()
  const admin = useAdmin()
  const shop = useAccess()?.shop === true
  return purchaseService.available && (shop || (admin && auth.status === 'linked' && !!auth.uid))
}
