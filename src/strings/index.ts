import { localeService } from '@/services/local/localeService'
import * as en from './en'
import * as id from './id'

export type { BubbleLine, Strings } from './id'

const pack = localeService.locale === 'en' ? en : id

/** Teks antarmuka dalam bahasa yang dipilih (lihat `localeService`). */
export const t: id.Strings = pack.t
export const formatNumber = pack.formatNumber
export const formatMonth = pack.formatMonth

export function randomPraise(): string {
  const list = t.feedback.praise
  return list[Math.floor(Math.random() * list.length)] ?? list[0] ?? ''
}
