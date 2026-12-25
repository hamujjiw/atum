import { addDays } from './dates'
import { streakView, type Stats } from './goals'
import { activeEvent, eventProgress, EVENT_TASKS, type SeasonalEvent } from './seasonalEvent'
import type { Closet } from './closet'

export const REMINDER_DEFAULT_TIME = '19:00'

/** Tiap hari selama seminggu sejak aplikasi terakhir dibuka, sekali ajakan balik di hari ke-7, lalu berhenti. */
const COMEBACK_DAY = 7
/** Awal event masih diberitahukan sampai sebulan sesudah aplikasi terakhir dibuka. */
const EVENT_LOOKAHEAD = 31
/** Hari-hari terakhir event, termasuk hari penutupannya. */
const EVENT_LAST_DAYS = 3
/** Rangkaian yang lebih pendek belum terasa sayang kalau putus. */
const STREAK_MIN = 3
const FIRST_ID = 4100

/** Id tetap per hari, jadi jadwal lama selalu bisa dibatalkan walau aplikasinya sempat ditutup paksa. */
export const REMINDER_IDS: readonly number[] = Array.from(
  { length: EVENT_LOOKAHEAD + 1 },
  (_, offset) => FIRST_ID + offset,
)

export type ReminderMessage =
  | { kind: 'daily' }
  | { kind: 'comeback' }
  | { kind: 'letter' }
  | { kind: 'streak'; days: number }
  | { kind: 'eventStart'; event: SeasonalEvent }
  | { kind: 'eventEnd'; event: SeasonalEvent; left: number }

export type PlannedReminder = ReminderMessage & {
  id: number
  at: Date
  /** Urutan hari untuk menggilir teks supaya dua hari berurutan tidak sama. */
  turn: number
}

export interface ReminderInput {
  now: number
  today: string
  /** `HH:MM` waktu setempat. */
  time: string
  stats: Stats
  closet: Closet | undefined
  eventPaused: boolean
  /** Ada surat yang belum dibuka. */
  letterWaiting: boolean
}

export function parseReminderTime(value: unknown): { hour: number; minute: number } | null {
  if (typeof value !== 'string') return null
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(value)
  return match ? { hour: Number(match[1]), minute: Number(match[2]) } : null
}

/** Pesan khusus untuk hari itu, dengan anggapan tidak ada belajar lagi sejak sekarang; yang paling mendesak dulu. */
function specialMessage(day: string, input: ReminderInput): ReminderMessage | null {
  const streak = streakView(input.stats, day)
  if (streak.streak >= STREAK_MIN && streak.restBank === 0)
    return { kind: 'streak', days: streak.streak }

  const progress = eventProgress(input.closet, day, input.eventPaused)
  if (!progress || progress.unlocked) return null
  const { event, points, target, reward } = progress
  const left = target - points
  let daysLeft = 1
  while (daysLeft < EVENT_LAST_DAYS && addDays(day, daysLeft) <= event.end) daysLeft += 1
  const closing = addDays(day, EVENT_LAST_DAYS) > event.end
  // Hanya untuk yang sudah mulai mengumpulkan dan masih sempat memenuhinya.
  if (closing && points > 0 && left <= daysLeft * EVENT_TASKS.length)
    return { kind: 'eventEnd', event, left }
  if (day === event.start && reward === 'set') return { kind: 'eventStart', event }
  return null
}

/**
 * Jadwal notifikasi dari sekarang, paling banyak satu sehari di jam pilihan pengguna. Disusun ulang setiap aplikasi
 * dibuka atau ditutup. Hari ini dilewati kalau sudah belajar atau jamnya sudah lewat.
 */
export function planReminders(input: ReminderInput): PlannedReminder[] {
  const { now, today, time, stats } = input
  const clock = parseReminderTime(time)
  if (!clock) return []
  const plan: PlannedReminder[] = []
  let letterWaiting = input.letterWaiting
  for (let offset = 0; offset <= EVENT_LOOKAHEAD; offset += 1) {
    if (offset === 0 && stats.lastGoalDate === today) continue
    const date = addDays(today, offset)
    const [year = 1970, month = 1, day = 1] = date.split('-').map(Number)
    const at = new Date(year, month - 1, day, clock.hour, clock.minute)
    if (at.getTime() <= now) continue
    let message: ReminderMessage | null = null
    if (offset <= COMEBACK_DAY) {
      message = specialMessage(date, input)
      if (!message && offset === COMEBACK_DAY) message = { kind: 'comeback' }
      if (!message && letterWaiting) {
        message = { kind: 'letter' }
        letterWaiting = false
      }
      message ??= { kind: 'daily' }
    } else if (activeEvent(date, input.eventPaused)?.start === date) {
      const special = specialMessage(date, input)
      if (special?.kind === 'eventStart') message = special
    }
    if (!message) continue
    plan.push({
      ...message,
      id: FIRST_ID + offset,
      at,
      turn: Math.floor(Date.UTC(year, month - 1, day) / 86_400_000),
    })
  }
  return plan
}
