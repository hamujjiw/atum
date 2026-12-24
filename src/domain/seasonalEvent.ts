import { grantAchievement, type Closet } from './closet'
import type { SetId } from './costume'

/** Logika murni event musiman (tanpa React). Klaim poin disimpan di `closet.claims` agar aman lintas tab dan sinkron. */

export type EventTaskId = 'sesi' | 'target' | 'ulangan'

export const EVENT_TASKS: readonly EventTaskId[] = ['sesi', 'target', 'ulangan']

export type SeasonalEventId = 'santa-2026' | 'oshogatsu-2027' | 'setsubun-2027'

/** Skala kostum hadiah event bulanan (4 bulan Langka + 8 bulan Spesial per tahun). */
export type EventRewardScale = 'spesial' | 'langka'

export interface SeasonalEvent {
  id: SeasonalEventId
  claimPrefix: string
  /** Tanggal mulai inklusif (YYYY-MM-DD, waktu lokal perangkat). */
  start: string
  /** Tanggal selesai inklusif (YYYY-MM-DD, waktu lokal perangkat). */
  end: string
  /** Jumlah cap yang dibutuhkan untuk membuka set hadiah. */
  target: number
  rewardSet: SetId
  rewardScale: EventRewardScale
}

export const SANTA_EVENT: SeasonalEvent = {
  id: 'santa-2026',
  claimPrefix: 'ev:santa2026',
  start: '2026-12-20',
  end: '2026-12-31',
  target: 10,
  rewardSet: 'santa',
  rewardScale: 'langka',
}

export const OSHOGATSU_EVENT: SeasonalEvent = {
  id: 'oshogatsu-2027',
  claimPrefix: 'ev:oshogatsu2027',
  start: '2027-01-01',
  end: '2027-01-25',
  target: 12,
  rewardSet: 'oshogatsu',
  rewardScale: 'langka',
}

export const SETSUBUN_EVENT: SeasonalEvent = {
  id: 'setsubun-2027',
  claimPrefix: 'ev:setsubun2027',
  start: '2027-02-01',
  end: '2027-02-25',
  target: 12,
  rewardSet: 'oni',
  rewardScale: 'spesial',
}

export const SEASONAL_EVENTS: readonly SeasonalEvent[] = [
  SANTA_EVENT,
  OSHOGATSU_EVENT,
  SETSUBUN_EVENT,
]

const EVENT_TASK_SET: ReadonlySet<string> = new Set(EVENT_TASKS)
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/

export const isEventActive = (event: SeasonalEvent, today: string): boolean =>
  today >= event.start && today <= event.end

export const activeEvent = (today: string): SeasonalEvent | null =>
  SEASONAL_EVENTS.find((event) => isEventActive(event, today)) ?? null

export const eventForReward = (setId: SetId): SeasonalEvent | undefined =>
  SEASONAL_EVENTS.find((event) => event.rewardSet === setId)

export const isEventRewardSet = (setId: SetId): boolean => eventForReward(setId) !== undefined

/** Set hadiah event disembunyikan sepenuhnya untuk non-pemilik di luar masa event (tanpa siluet terkunci). */
export function isSetVisible(setId: SetId, closet: Closet | undefined, today: string): boolean {
  if (closet?.owned[setId]) return true
  const event = eventForReward(setId)
  return !event || isEventActive(event, today)
}

/** Urutan set event yang tampil di Tab Event Lemari: hadiah event aktif di depan, lalu koleksi event milik pengguna. */
export function visibleEventSets(closet: Closet | undefined, today: string): SetId[] {
  const current = activeEvent(today)
  const list: SetId[] = []
  if (current) list.push(current.rewardSet)
  for (const event of SEASONAL_EVENTS) {
    if (closet?.owned[event.rewardSet] && !list.includes(event.rewardSet)) {
      list.push(event.rewardSet)
    }
  }
  return list
}

export const eventClaimKey = (event: SeasonalEvent, task: EventTaskId, today: string): string =>
  `${event.claimPrefix}:${task}:${today}`

/** Menghitung poin unik yang sah dalam rentang tanggal event, dibatasi paling banyak `event.target`. */
export function eventPoints(closet: Closet | undefined, event: SeasonalEvent): number {
  const claims = closet?.claims
  if (!claims) return 0
  const prefix = `${event.claimPrefix}:`
  let total = 0
  for (const key of Object.keys(claims)) {
    if (!claims[key] || !key.startsWith(prefix)) continue
    const rest = key.slice(prefix.length)
    const sep = rest.indexOf(':')
    if (sep < 0) continue
    const task = rest.slice(0, sep)
    const date = rest.slice(sep + 1)
    if (!EVENT_TASK_SET.has(task) || !DATE_RE.test(date)) continue
    if (date >= event.start && date <= event.end) total += 1
  }
  return Math.min(total, event.target)
}

export function eventTodayTasks(
  closet: Closet | undefined,
  event: SeasonalEvent,
  today: string,
): Record<EventTaskId, boolean> {
  const claims = closet?.claims
  return {
    sesi: Boolean(claims?.[eventClaimKey(event, 'sesi', today)]),
    target: Boolean(claims?.[eventClaimKey(event, 'target', today)]),
    ulangan: Boolean(claims?.[eventClaimKey(event, 'ulangan', today)]),
  }
}

export interface EventProgress {
  event: SeasonalEvent
  points: number
  target: number
  unlocked: boolean
  todayTasks: Record<EventTaskId, boolean>
  todayDone: number
  todayTotal: number
}

export function eventProgress(closet: Closet | undefined, today: string): EventProgress | null {
  const event = activeEvent(today)
  if (!event) return null
  const points = eventPoints(closet, event)
  const unlocked = Boolean(closet?.owned[event.rewardSet]) || points >= event.target
  const todayTasks = eventTodayTasks(closet, event, today)
  const todayDone = EVENT_TASKS.filter((task) => todayTasks[task]).length
  return {
    event,
    points,
    target: event.target,
    unlocked,
    todayTasks,
    todayDone,
    todayTotal: EVENT_TASKS.length,
  }
}

/** Memberi set hadiah otomatis bila gabungan klaim (misalnya setelah sinkron dua perangkat) sudah mencapai target. */
export function grantEarnedEventSets(closet: Closet, now: number): Closet {
  const earned: SetId[] = []
  for (const event of SEASONAL_EVENTS) {
    if (!closet.owned[event.rewardSet] && eventPoints(closet, event) >= event.target) {
      earned.push(event.rewardSet)
    }
  }
  return earned.length ? grantAchievement(closet, earned, now) : closet
}

export interface EventAwardResult {
  closet: Closet
  eventId: SeasonalEventId | null
  gained: number
  points: number
  target: number
  unlockedSet: SetId | null
}

/**
 * Mencatat tugas event hari ini secara idempoten (maksimal 1 poin per tugas per hari).
 * Setelah target tercapai, set hadiah langsung masuk lemari agar tidak hangus bila pengguna lupa menekan klaim,
 * sementara klaim harian tetap dicatat agar 3 centang harian tetap terisi dan kartu bisa meringkas.
 */
export function awardEventTasks(
  closet: Closet,
  tasks: readonly EventTaskId[],
  today: string,
  now: number,
): EventAwardResult {
  const event = activeEvent(today)
  if (!event || tasks.length === 0) {
    return { closet, eventId: null, gained: 0, points: 0, target: 0, unlockedSet: null }
  }
  const beforePoints = eventPoints(closet, event)
  let claims: Closet['claims'] | undefined
  for (const task of tasks) {
    const key = eventClaimKey(event, task, today)
    if (closet.claims[key] || claims?.[key]) continue
    claims ??= { ...closet.claims }
    claims[key] = 1
  }
  const withClaims = claims ? { ...closet, claims } : closet
  const afterPoints = claims ? eventPoints(withClaims, event) : beforePoints
  const gained = Math.max(0, afterPoints - beforePoints)
  const hadSet = Boolean(withClaims.owned[event.rewardSet])
  const nextCloset =
    !hadSet && afterPoints >= event.target
      ? grantAchievement(withClaims, [event.rewardSet], now)
      : withClaims
  return {
    closet: nextCloset,
    eventId: event.id,
    gained,
    points: afterPoints,
    target: event.target,
    unlockedSet: !hadSet && nextCloset.owned[event.rewardSet] ? event.rewardSet : null,
  }
}

/** Kunci klaim tugas harian sepanjang tahun agar replay dan ulangan belum jatuh tempo tidak terhitung tuntas. */
export function dailyTaskClaimKey(task: EventTaskId, today: string): string {
  return `harian:${task}:${today}`
}

// Kunci lama `target:` dan `ulangan:` dipakai bersama klaim koban; misi tercatat sebelum pemisahan tetap dihitung.
const hasDailyClaim = (claims: Closet['claims'], task: EventTaskId, today: string): boolean =>
  Boolean(claims[dailyTaskClaimKey(task, today)] || (task !== 'sesi' && claims[`${task}:${today}`]))

/** Mencatat penyelesaian tugas harian yang sah sepanjang tahun tanpa memberi poin event di luar masa event. */
export function recordDailyTasks(
  closet: Closet,
  tasks: readonly EventTaskId[],
  today: string,
): Closet {
  if (tasks.length === 0) return closet
  let claims: Closet['claims'] | undefined
  for (const task of tasks) {
    const key = dailyTaskClaimKey(task, today)
    if (hasDailyClaim(closet.claims, task, today) || claims?.[key]) continue
    claims ??= { ...closet.claims }
    claims[key] = 1
  }
  return claims ? { ...closet, claims } : closet
}

/** Status 3 tugas harian di luar masa event berdasarkan sinyal aktivitas sah hari ini. */
export function dailyTodayTasks(
  closet: Closet | undefined,
  today: string,
  goalReached = false,
): Record<EventTaskId, boolean> {
  const claims = closet?.claims ?? {}
  return {
    sesi: hasDailyClaim(claims, 'sesi', today),
    target: goalReached || hasDailyClaim(claims, 'target', today),
    ulangan: hasDailyClaim(claims, 'ulangan', today),
  }
}
