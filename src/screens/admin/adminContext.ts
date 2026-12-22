import { useOutletContext } from 'react-router'
import type { IconName } from '@/components/ui/Icon'
import type { DaysRange } from '@/services/adminDashboardTypes'

export interface DashboardOutletContext {
  days: DaysRange
}

export function useDashboardDays(): DaysRange {
  return useOutletContext<DashboardOutletContext>().days
}

export type AdminTone = 'primary' | 'info' | 'success' | 'warn' | 'streak' | 'accent' | 'danger'

export interface AdminNavItem {
  to: string
  label: string
  icon: IconName
  tone: AdminTone
}

export const ADMIN_NAV_ITEMS: readonly AdminNavItem[] = [
  { to: '/', label: 'Ringkasan', icon: 'home', tone: 'primary' },
  { to: '/login', label: 'Login', icon: 'user', tone: 'info' },
  { to: '/progres', label: 'Progres', icon: 'map', tone: 'success' },
  { to: '/latsol', label: 'Latsol', icon: 'trophy', tone: 'warn' },
  { to: '/saweria', label: 'Saweria', icon: 'heart', tone: 'streak' },
  { to: '/buku-paw', label: 'Buku Paw', icon: 'book', tone: 'accent' },
  { to: '/polling', label: 'Polling', icon: 'chat', tone: 'info' },
  { to: '/pengumuman', label: 'Pengumuman', icon: 'flag', tone: 'warn' },
  { to: '/paket', label: 'Paket', icon: 'ticket', tone: 'success' },
  { to: '/kesehatan', label: 'Kesehatan', icon: 'alert', tone: 'danger' },
]
