const pad = (value: number) => String(value).padStart(2, '0')

export function localDate(time: number = Date.now()): string {
  const date = new Date(time)
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

function parts(day: string): [number, number, number] {
  const [year = 1970, month = 1, date = 1] = day.split('-').map(Number)
  return [year, month, date]
}

export function addDays(day: string, days: number): string {
  const [year, month, date] = parts(day)
  const next = new Date(year, month - 1, date + days, 12)
  return localDate(next.getTime())
}

export function lastDays(today: string, count: number): string[] {
  return Array.from({ length: count }, (_, index) => addDays(today, index - count + 1))
}

export function dayTime(day: string): number {
  const [year, month, date] = parts(day)
  return new Date(year, month - 1, date, 12).getTime()
}

export function weekday(day: string): number {
  const [year, month, date] = parts(day)
  return new Date(year, month - 1, date, 12).getDay()
}

export const HOUR = 3600 * 1000

export type DayPart = 'morning' | 'day' | 'evening' | 'night'

export function dayPart(time: number): DayPart {
  const hour = new Date(time).getHours()
  if (hour >= 22 || hour < 4) return 'night'
  if (hour < 11) return 'morning'
  if (hour < 18) return 'day'
  return 'evening'
}
