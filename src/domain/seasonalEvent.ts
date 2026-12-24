import { awardKoban, grantAchievement, type Closet } from './closet'
import type { SetId } from './costume'
import { localDate } from './dates'

/** Logika murni event musiman (tanpa React). Klaim poin disimpan di `closet.claims` agar aman lintas tab dan sinkron. */

export type EventTaskId = 'sesi' | 'target' | 'ulangan'

export const EVENT_TASKS: readonly EventTaskId[] = ['sesi', 'target', 'ulangan']

/** Tema event yang sudah jadi, satu per bulan. Bulan tanpa tema tidak punya event. */
export type EventTheme = 'oshogatsu' | 'setsubun' | 'santa'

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
  { theme: 'setsubun', month: 2, since: 2027, rewardSet: 'oni', rewardScale: 'spesial' },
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

const EVENT_TASK_SET: ReadonlySet<string> = new Set(EVENT_TASKS)
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/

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

/** Set hadiah event disembunyikan sepenuhnya untuk non-pemilik di luar masa event (tanpa siluet terkunci). */
export function isSetVisible(setId: SetId, closet: Closet | undefined, today: string): boolean {
  if (closet?.owned[setId] || !isEventRewardSet(setId)) return true
  return activeEvent(today)?.rewardSet === setId
}

/** Urutan set event yang tampil di Tab Event Lemari: hadiah event aktif di depan, lalu koleksi event milik pengguna. */
export function visibleEventSets(
  closet: Closet | undefined,
  today: string,
  paused = false,
): SetId[] {
  const current = activeEvent(today, paused)
  const list: SetId[] = []
  if (current) list.push(current.rewardSet)
  for (const { rewardSet } of EVENT_PLANS) {
    if (closet?.owned[rewardSet] && !list.includes(rewardSet)) list.push(rewardSet)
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

/** Kostumnya sudah dimiliki sejak sebelum event ini mulai, jadi hadiah tahun ini koban. */
const ownedBefore = (closet: Closet | undefined, event: SeasonalEvent): boolean => {
  const owned = closet?.owned[event.rewardSet]
  return owned !== undefined && localDate(owned.at) < event.start
}

/** Hadiah kartu cap yang sudah penuh, sekali per event: kostumnya, atau koban untuk yang sudah punya. */
function grantReward(
  closet: Closet,
  event: SeasonalEvent,
  now: number,
): { closet: Closet; unlockedSet: SetId | null; koban: number } {
  const none = { closet, unlockedSet: null, koban: 0 }
  if (eventPoints(closet, event) < event.target) return none
  if (!closet.owned[event.rewardSet])
    return {
      closet: grantAchievement(closet, [event.rewardSet], now),
      unlockedSet: event.rewardSet,
      koban: 0,
    }
  if (!ownedBefore(closet, event)) return none
  const award = { key: `${event.claimPrefix}:koban`, amount: EVENT_REPEAT_KOBAN, daily: false }
  const given = awardKoban(closet, [award], localDate(now))
  return { closet: given.closet, unlockedSet: null, koban: given.gained }
}

export interface EventProgress {
  event: SeasonalEvent
  /** Hadiah kartu cap tahun ini untuk lemari ini. */
  reward: 'set' | 'koban'
  points: number
  target: number
  unlocked: boolean
  todayTasks: Record<EventTaskId, boolean>
  todayDone: number
  todayTotal: number
}

export function eventProgress(
  closet: Closet | undefined,
  today: string,
  paused = false,
): EventProgress | null {
  const event = activeEvent(today, paused)
  if (!event) return null
  const points = eventPoints(closet, event)
  const reward = ownedBefore(closet, event) ? 'koban' : 'set'
  const unlocked =
    points >= event.target || (reward === 'set' && Boolean(closet?.owned[event.rewardSet]))
  const todayTasks = eventTodayTasks(closet, event, today)
  const todayDone = EVENT_TASKS.filter((task) => todayTasks[task]).length
  return {
    event,
    reward,
    points,
    target: event.target,
    unlocked,
    todayTasks,
    todayDone,
    todayTotal: EVENT_TASKS.length,
  }
}

const CLAIM_RE = /^ev:([a-z]+)(\d{4}):/

/** Memberi hadiah otomatis bila gabungan klaim (misalnya setelah sinkron dua perangkat) sudah mencapai target. */
export function grantEarnedEventSets(closet: Closet, now: number): Closet {
  const events = new Map<string, SeasonalEvent>()
  for (const key of Object.keys(closet.claims)) {
    const match = CLAIM_RE.exec(key)
    if (!match || events.has(match[0])) continue
    const event = eventOf(match[1]!, Number(match[2]))
    if (event) events.set(match[0], event)
  }
  let next = closet
  for (const event of events.values()) next = grantReward(next, event, now).closet
  return next
}

export interface EventAwardResult {
  closet: Closet
  eventId: SeasonalEventId | null
  gained: number
  points: number
  target: number
  unlockedSet: SetId | null
  /** Koban hadiah kartu cap untuk yang sudah punya kostumnya. */
  koban: number
}

/**
 * Mencatat tugas event hari ini secara idempoten (maksimal 1 poin per tugas per hari).
 * Setelah target tercapai, hadiahnya langsung diberikan agar tidak hangus bila pengguna lupa menekan klaim,
 * sementara klaim harian tetap dicatat agar 3 centang harian tetap terisi dan kartu bisa meringkas.
 */
export function awardEventTasks(
  closet: Closet,
  tasks: readonly EventTaskId[],
  today: string,
  now: number,
  paused = false,
): EventAwardResult {
  const event = activeEvent(today, paused)
  if (!event || tasks.length === 0) {
    return { closet, eventId: null, gained: 0, points: 0, target: 0, unlockedSet: null, koban: 0 }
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
  const reward = grantReward(withClaims, event, now)
  return {
    closet: reward.closet,
    eventId: event.id,
    gained,
    points: afterPoints,
    target: event.target,
    unlockedSet: reward.unlockedSet,
    koban: reward.koban,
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
