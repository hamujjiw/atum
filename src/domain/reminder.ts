import { addDays } from './dates'

export const REMINDER_DEFAULT_TIME = '19:00'

/**
 * Hari yang dijadwalkan, dihitung dari hari ini: tiap hari selama seminggu, lalu makin jarang dan berhenti. Jadwal
 * disusun ulang setiap aplikasi dibuka, jadi yang tetap belajar selalu dapat pengingat harian, sedangkan yang lama
 * tidak membuka tidak dikejar terus.
 */
export const REMINDER_OFFSETS = [0, 1, 2, 3, 4, 5, 6, 9, 13, 20, 29] as const
/** Mulai selang ini teksnya mengajak kembali, bukan mengingatkan belajar hari itu. */
const COMEBACK_FROM = 9
const FIRST_ID = 4100

/** Id tetap per selang, jadi jadwal lama selalu bisa dibatalkan walau aplikasinya sempat ditutup paksa. */
export const REMINDER_IDS: readonly number[] = REMINDER_OFFSETS.map((_, index) => FIRST_ID + index)

export interface PlannedReminder {
  id: number
  at: Date
  comeback: boolean
  /** Urutan hari untuk menggilir teks supaya dua hari berurutan tidak sama. */
  turn: number
}

export function parseReminderTime(value: unknown): { hour: number; minute: number } | null {
  if (typeof value !== 'string') return null
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(value)
  return match ? { hour: Number(match[1]), minute: Number(match[2]) } : null
}

/** Jadwal pengingat dari sekarang. Hari ini dilewati kalau sudah belajar atau jamnya sudah lewat. */
export function planReminders(
  now: number,
  today: string,
  lastStudyDay: string | null,
  time: string,
): PlannedReminder[] {
  const clock = parseReminderTime(time)
  if (!clock) return []
  const plan: PlannedReminder[] = []
  REMINDER_OFFSETS.forEach((offset, index) => {
    if (offset === 0 && lastStudyDay === today) return
    const [year = 1970, month = 1, day = 1] = addDays(today, offset).split('-').map(Number)
    const at = new Date(year, month - 1, day, clock.hour, clock.minute)
    if (at.getTime() <= now) return
    plan.push({
      id: FIRST_ID + index,
      at,
      comeback: offset >= COMEBACK_FROM,
      turn: Math.floor(Date.UTC(year, month - 1, day) / 86_400_000),
    })
  })
  return plan
}
