import type { ReportService } from '../types'

/** Tanpa akun di server (pratinjau dan mode demo) tidak ada tempat mengirim laporan. */
export const reportService: ReportService = {
  async send() {
    return 'needsAccount'
  },
}
