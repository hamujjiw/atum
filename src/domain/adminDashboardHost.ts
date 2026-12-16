export const DASHBOARD_HOST = 'dashboard.atum.pet'
export const DASHBOARD_ORIGIN = `https://${DASHBOARD_HOST}`
export const DASHBOARD_DEV_PREFIX = '/admin/dashboard'

const ALLOW_DEV_PREFIX = Boolean(import.meta.env?.DEV || import.meta.env?.VITE_E2E === '1')

export function isDashboardHost(
  loc: Pick<Location, 'hostname' | 'pathname'> = window.location,
): boolean {
  if (loc.hostname === DASHBOARD_HOST) return true
  if (!ALLOW_DEV_PREFIX) return false
  return (
    loc.pathname === DASHBOARD_DEV_PREFIX || loc.pathname.startsWith(`${DASHBOARD_DEV_PREFIX}/`)
  )
}

export function dashboardBasename(
  loc: Pick<Location, 'hostname' | 'pathname'> = window.location,
): string {
  if (loc.hostname === DASHBOARD_HOST || !ALLOW_DEV_PREFIX) return '/'
  return DASHBOARD_DEV_PREFIX
}

export function dashboardShortcutUrl(loc: Pick<Location, 'hostname'> = window.location): string {
  if (!ALLOW_DEV_PREFIX || loc.hostname === 'atum.pet' || loc.hostname === 'www.atum.pet') {
    return DASHBOARD_ORIGIN
  }
  return DASHBOARD_DEV_PREFIX
}
