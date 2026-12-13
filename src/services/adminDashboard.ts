import { createLocalAdminDashboard } from './local/adminDashboardMock'
import { createCloudAdminDashboard } from './supabase/adminDashboard'
import { supabase } from './supabase/client'

export { DAYS_OPTIONS, parseDaysRange } from './adminDashboardTypes'
export type * from './adminDashboardTypes'

/** Layanan baca saja untuk Dashboard Admin (`dashboard.atum.pet`). */
export const adminDashboardService = supabase
  ? createCloudAdminDashboard(supabase)
  : createLocalAdminDashboard()
