import { FEEDBACK_MAX } from '@/domain/feedback'
import { localeService } from '../local/localeService'
import type { QuestionReport, ReportResult, ReportService } from '../types'
import type { SupabaseClient } from './client'

let downloadLogPausedUntil = 0

/** Laporan soal masuk ke tabel content_reports; user_id diisi server dari sesi login. */
export function createCloudReports(supabase: SupabaseClient): ReportService {
  return {
    async send(report: QuestionReport): Promise<ReportResult> {
      const { data } = await supabase.auth.getSession()
      if (!data.session) return 'needsAccount'
      const { error } = await supabase.from('content_reports').insert({
        question_id: report.questionId.slice(0, 120),
        question_text: report.questionText.slice(0, 300),
        context: report.context.slice(0, 200),
        kind: report.kind,
        note: report.note.slice(0, 500),
        app_version: __APP_VERSION__.slice(0, 20),
        locale: localeService.locale,
      })
      return error ? 'failed' : 'ok'
    },
    async feedback(note: string) {
      const { error } = await supabase.from('feedback').insert({
        note: note.trim().slice(0, FEEDBACK_MAX),
        app_version: __APP_VERSION__.slice(0, 20),
        locale: localeService.locale,
      })
      return error ? 'failed' : 'ok'
    },
    async listFeedback(page: number, pageSize = 50) {
      const from = Math.max(0, page) * pageSize
      const { data, error } = await supabase
        .from('feedback')
        .select('id, created_at, locale, user_id, app_version, note')
        .order('created_at', { ascending: false })
        .range(from, from + pageSize)
      if (error || !data) return null
      const hasMore = data.length > pageSize
      const items = data.slice(0, pageSize).map((row) => ({
        id: row.id,
        createdAt: row.created_at,
        locale: row.locale,
        hasAccount: row.user_id !== null,
        appVersion: row.app_version,
        note: row.note,
      }))
      return { items, hasMore }
    },
    async recordBukuPawDownload(pawId: string) {
      if (!/^paw-\d{2,3}$/.test(pawId) || Date.now() < downloadLogPausedUntil) return
      try {
        const { data } = await supabase.auth.getSession()
        if (!data.session) return
        const { error } = await supabase.from('buku_paw_downloads').insert({ paw_id: pawId })
        // Server mencatat paling banyak 60 unduhan per jam; sisanya tidak perlu dikirim.
        if (error?.code === '54000') downloadLogPausedUntil = Date.now() + 3_600_000
      } catch {
        // Pencatatan statistik tidak pernah menghalangi unduhan pengguna.
      }
    },
  }
}
