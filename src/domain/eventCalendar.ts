import type { SetId } from './costume'

/** Kalender event bulanan. Berdiri sendiri supaya Dashboard bisa memakainya tanpa ikut memuat data pelajaran. */

export type EventTaskId = 'sesi' | 'target' | 'ulangan'

export const EVENT_TASKS: readonly EventTaskId[] = ['sesi', 'target', 'ulangan']

/** Tema event yang sudah jadi, satu per bulan. Bulan tanpa tema tidak punya event. */
export type EventTheme =
  | 'oshogatsu'
  | 'setsubun'
  | 'hinamatsuri'
  | 'hanami'
  | 'tango'
  | 'hotaru'
  | 'tanabata'
  | 'natsu'
  | 'santa'

export type SeasonalEventId = `${EventTheme}-${number}`

/** Skala kostum hadiah event bulanan. */
export type EventRewardScale = 'spesial' | 'langka'

export interface SeasonalEvent {
  id: SeasonalEventId
  theme: EventTheme
  claimPrefix: string
  /** Tanggal mulai inklusif (YYYY-MM-DD, waktu lokal perangkat). */
  start: string
  /** Tanggal selesai inklusif (YYYY-MM-DD, waktu lokal perangkat). */
  end: string
  /** Jumlah cap yang dibutuhkan untuk membuka hadiah. */
  target: number
  rewardSet: SetId
  rewardScale: EventRewardScale
}

interface EventPlan {
  theme: EventTheme
  /** Bulan 1 sampai 12; satu bulan paling banyak satu tema. */
  month: number
  /** Tahun pertama event ini jalan, sesudahnya berulang tiap tahun. */
  since: number
  rewardSet: SetId
  rewardScale: EventRewardScale
}

/** Kalender event. Menambah bulan cukup satu baris di sini, ditambah teks, komik, dan kostumnya. */
export const EVENT_PLANS: readonly EventPlan[] = [
  { theme: 'santa', month: 12, since: 2026, rewardSet: 'santa', rewardScale: 'langka' },
  { theme: 'oshogatsu', month: 1, since: 2027, rewardSet: 'oshogatsu', rewardScale: 'langka' },
  { theme: 'setsubun', month: 2, since: 2027, rewardSet: 'oni', rewardScale: 'langka' },
  { theme: 'hinamatsuri', month: 3, since: 2027, rewardSet: 'hina', rewardScale: 'langka' },
  { theme: 'hanami', month: 4, since: 2027, rewardSet: 'sanshoku', rewardScale: 'langka' },
  { theme: 'tango', month: 5, since: 2027, rewardSet: 'koinobori', rewardScale: 'langka' },
  { theme: 'hotaru', month: 6, since: 2027, rewardSet: 'kunang', rewardScale: 'langka' },
  { theme: 'tanabata', month: 7, since: 2027, rewardSet: 'bintang', rewardScale: 'langka' },
  { theme: 'natsu', month: 8, since: 2027, rewardSet: 'kakigori', rewardScale: 'langka' },
]

const EVENT_LAST_DAY = 25
const EVENT_TARGET = 12

/** Koban untuk kartu cap penuh kalau kostumnya sudah dimiliki sejak sebelum event tahun ini. */
export const EVENT_REPEAT_KOBAN = 50

/** Santa perdana jalan 20 sampai 31 Desember dengan 10 cap; tahun berikutnya mengikuti pola biasa. */
const FIRST_RUNS: Partial<
  Record<SeasonalEventId, Pick<SeasonalEvent, 'start' | 'end' | 'target'>>
> = {
  'santa-2026': { start: '2026-12-20', end: '2026-12-31', target: 10 },
}

function eventIn(plan: EventPlan, year: number): SeasonalEvent {
  const id: SeasonalEventId = `${plan.theme}-${year}`
  const month = `${year}-${String(plan.month).padStart(2, '0')}`
  return {
    id,
    theme: plan.theme,
    claimPrefix: `ev:${plan.theme}${year}`,
    start: `${month}-01`,
    end: `${month}-${EVENT_LAST_DAY}`,
    target: EVENT_TARGET,
    rewardSet: plan.rewardSet,
    rewardScale: plan.rewardScale,
    ...FIRST_RUNS[id],
  }
}

/** Event satu tema di tahun tertentu, atau undefined kalau tahun itu belum ada eventnya. */
export function eventOf(theme: string, year: number): SeasonalEvent | undefined {
  const plan = EVENT_PLANS.find((entry) => entry.theme === theme)
  return plan && year >= plan.since ? eventIn(plan, year) : undefined
}

export const isEventActive = (event: SeasonalEvent, today: string): boolean =>
  today >= event.start && today <= event.end

/** Event yang sedang jalan. `paused`: tombol darurat dari Dashboard sedang menyala. */
export function activeEvent(today: string, paused = false): SeasonalEvent | null {
  if (paused) return null
  const month = Number(today.slice(5, 7))
  const plan = EVENT_PLANS.find((entry) => entry.month === month)
  const event = plan && eventOf(plan.theme, Number(today.slice(0, 4)))
  return event && isEventActive(event, today) ? event : null
}

export const isEventRewardSet = (setId: SetId): boolean =>
  EVENT_PLANS.some((plan) => plan.rewardSet === setId)
