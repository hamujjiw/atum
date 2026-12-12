import { isDashboardHost } from '@/domain/adminDashboardHost'

const { default: Entry } = isDashboardHost()
  ? await import('@/screens/admin/AdminDashboardApp')
  : await import('./App').then((module) => ({ default: module.App }))

export default Entry
