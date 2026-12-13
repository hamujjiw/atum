import { useOutletContext } from 'react-router'
import type { IconName } from '@/components/ui'
import type { DaysRange } from '@/services/adminDashboardTypes'

export interface DashboardOutletContext {
  days: DaysRange
}

export function useDashboardDays(): DaysRange {
  return useOutletContext<DashboardOutletContext>().days
}

export interface AdminNavItem {
  to: string
  label: string
  icon: IconName
}

export const ADMIN_NAV_ITEMS: readonly AdminNavItem[] = [
  { to: '/', label: 'Ringkasan', icon: 'home' },
  { to: '/login', label: 'Login', icon: 'user' },
  { to: '/progres', label: 'Progres', icon: 'map' },
  { to: '/latsol', label: 'Latsol', icon: 'trophy' },
  { to: '/saweria', label: 'Saweria', icon: 'heart' },
  { to: '/buku-paw', label: 'Buku Paw', icon: 'book' },
  { to: '/kesehatan', label: 'Kesehatan', icon: 'alert' },
]
