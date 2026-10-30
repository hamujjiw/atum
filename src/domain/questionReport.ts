import type { Question } from './content'

export const REPORT_KINDS = ['translation', 'furigana', 'audio', 'answer', 'other'] as const
export type ReportKind = (typeof REPORT_KINDS)[number]

export const REPORT_NOTE_MAX = 500

/** Teks pendek soal untuk laporan, supaya tetap bisa dibaca walaupun id soal sudah berganti di rilis berikutnya. */
export function describeQuestion(question: Question): string {
  const text = (() => {
    switch (question.type) {
      case 'L01':
      case 'L03':
        return question.prompt.jp
      case 'L02':
        return question.audioText
      case 'L04':
        return question.prompt.jp ?? question.prompt.id
      case 'L05':
        return question.pairs.map((pair) => pair.join(' = ')).join(', ')
      case 'L06':
        return 'jp' in question.prompt ? question.prompt.jp : question.prompt.id
      case 'L07':
        return question.prompt.id
      case 'L08':
        return question.kana
      case 'L09':
        return `${question.prompt.before}＿＿${question.prompt.after}`
      case 'L10':
        return question.choices.join(' / ')
    }
  })()
  return text.slice(0, 300)
}
