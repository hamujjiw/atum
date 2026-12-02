import { FEEDBACK_MAX } from '@/domain/feedback'
import { localeService } from '../local/localeService'
import type { QuestionReport, ReportResult, ReportService } from '../types'
import type { SupabaseClient } from './client'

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
  }
}
