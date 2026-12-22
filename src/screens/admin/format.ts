const numberFmt = new Intl.NumberFormat('id-ID')
const rupiahFmt = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
})
const wibDateTimeFmt = new Intl.DateTimeFormat('id-ID', {
  timeZone: 'Asia/Jakarta',
  day: '2-digit',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
})
const shortDayFmt = new Intl.DateTimeFormat('id-ID', {
  timeZone: 'UTC',
  day: '2-digit',
  month: 'short',
})
const shortMonthFmt = new Intl.DateTimeFormat('id-ID', {
  timeZone: 'UTC',
  month: 'short',
  year: '2-digit',
})

export function fmtNum(value: number): string {
  return numberFmt.format(value)
}

export function fmtRupiah(value: number): string {
  return rupiahFmt.format(value)
}

export function fmtPct(value: number): string {
  return `${numberFmt.format(Math.round(value * 10) / 10)}%`
}

export function fmtRatioPct(returned: number, eligible: number): string {
  if (eligible <= 0) return '-'
  return fmtPct((returned / eligible) * 100)
}

export function fmtWib(iso: string | null | undefined): string {
  if (!iso) return '-'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso
  return `${wibDateTimeFmt.format(date)} WIB`
}

export function fmtShortDay(ymd: string): string {
  const date = new Date(`${ymd}T00:00:00Z`)
  if (Number.isNaN(date.getTime())) return ymd
  return shortDayFmt.format(date)
}

export function fmtShortMonth(ym: string): string {
  const date = new Date(`${ym}-01T00:00:00Z`)
  if (Number.isNaN(date.getTime())) return ym
  return shortMonthFmt.format(date)
}

/** Tanggal WIB (YYYY-MM-DD). */
export const wibDate = (time: string | number) =>
  new Date(new Date(time).getTime() + 7 * 3600_000).toISOString().slice(0, 10)

/** `endsAt` pengumuman tersimpan sebagai awal hari sesudahnya; yang ditampilkan menit terakhir tayangnya (23.59). */
export const lastMoment = (endsAt: string) => new Date(new Date(endsAt).getTime() - 1).toISOString()
