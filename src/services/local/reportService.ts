import type { ReportService } from '../types'

/** Tanpa akun di server (pratinjau dan mode demo) tidak ada tempat mengirim laporan. */
export const reportService: ReportService = {
  async send() {
    return 'needsAccount'
  },
  // Tanpa server, saran dianggap terkirim supaya alurnya bisa dicoba di pratinjau.
  async feedback() {
    return 'ok'
  },
  async listFeedback() {
    return { items: [], hasMore: false }
  },
  async recordBukuPawDownload() {},
}
