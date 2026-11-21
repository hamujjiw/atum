import { localeService } from '@/services/local/localeService'
import * as en from './en'
import * as id from './id'

export type { BubbleLine } from './id'

const pack = localeService.locale === 'en' ? en : id

/** Teks antarmuka dalam bahasa yang dipilih (lihat `localeService`). */
export const t: id.Strings = pack.t
export const formatNumber = pack.formatNumber
const compactNumber = new Intl.NumberFormat(localeService.locale === 'id' ? 'id-ID' : 'en-US', {
  notation: 'compact',
  maximumFractionDigits: 1,
})
/** Angka bar yang ruangnya terbatas; nilai lengkap tetap tersedia pada label aksesibel. */
export const formatCompactNumber = (value: number) =>
  value >= 10_000 ? compactNumber.format(value) : formatNumber(value)
export const formatMonth = pack.formatMonth

export function randomPraise(): string {
  const list = t.feedback.praise
  return list[Math.floor(Math.random() * list.length)] ?? list[0] ?? ''
}
