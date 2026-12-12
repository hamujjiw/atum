export const DASHBOARD_HOST = 'dashboard.atum.pet'
export const DASHBOARD_ORIGIN = `https://${DASHBOARD_HOST}`
export const DASHBOARD_DEV_PREFIX = '/admin/dashboard'

export function isDashboardHost(
  loc: Pick<Location, 'hostname' | 'pathname'> = window.location,
): boolean {
  if (loc.hostname === DASHBOARD_HOST) return true
  return (
    loc.pathname === DASHBOARD_DEV_PREFIX || loc.pathname.startsWith(`${DASHBOARD_DEV_PREFIX}/`)
  )
}

export function dashboardBasename(
  loc: Pick<Location, 'hostname' | 'pathname'> = window.location,
): string {
  if (loc.hostname === DASHBOARD_HOST) return '/'
  return DASHBOARD_DEV_PREFIX
}

export function dashboardShortcutUrl(loc: Pick<Location, 'hostname'> = window.location): string {
  if (loc.hostname === 'atum.pet' || loc.hostname === 'www.atum.pet') return DASHBOARD_ORIGIN
  return DASHBOARD_DEV_PREFIX
}
