import { mergeClosets, type Closet } from './closet'
import { grantEarnedEventSets } from './seasonalEvent'
import { applyStudied, dayDiff, type DayHistory } from './goals'
import { mergeKanaProgress } from './kanaGate'
import type { ExamAttempt, LessonProgress, ProgressDoc, UnitProgress } from './progressModel'
import type { SrsItem } from './srs'
import type { AppState, SrsDoc, UserDoc } from '@/services/types'

/**
 * Penggabungan progres dua perangkat satu akun (Keputusan bagian 9, sinkron). Aturannya hanya menambah: entri yang
 * ada di salah satu sisi tetap ada, angka yang hanya naik (sesi, skor terbaik) memakai yang terbesar, dan XP serta
 * koban dijumlah lewat nilai dasar, jadi perangkat yang lama tidak dibuka tidak pernah menurunkan progres perangkat lain.
 */

const UNSAFE_KEYS = new Set(['__proto__', 'constructor', 'prototype'])

function mergeRecords<T>(
  a: Record<string, T> | undefined,
  b: Record<string, T> | undefined,
  pick: (a: T, b: T) => T,
): Record<string, T> {
  const out: Record<string, T> = {}
  if (b) {
    for (const key of Object.keys(b)) {
      if (UNSAFE_KEYS.has(key)) continue
      out[key] = b[key]!
    }
  }
  if (a) {
    for (const key of Object.keys(a)) {
      if (UNSAFE_KEYS.has(key)) continue
      out[key] = b && Object.hasOwn(b, key) ? pick(a[key]!, b[key]!) : a[key]!
    }
  }
  return out
}

const maxOf = (a: number | undefined, b: number | undefined) =>
  a === undefined ? b : b === undefined ? a : Math.max(a, b)
const minOf = (a: number | undefined, b: number | undefined) =>
  a === undefined ? b : b === undefined ? a : Math.min(a, b)
const optional = <K extends string, V>(key: K, value: V | undefined) =>
  (value === undefined ? {} : { [key]: value }) as Partial<Record<K, V>>

/** Tanda migrasi hilang begitu pelajaran atau unitnya dikerjakan di salah satu perangkat. */
function legacyBoth<T extends { fromLegacy?: boolean }>(merged: T, a: T, b: T): T {
  if (a.fromLegacy && b.fromLegacy) return merged
  const { fromLegacy: _dropped, ...rest } = merged
  void _dropped
  return rest as T
}

export function mergeLesson(a: LessonProgress, b: LessonProgress): LessonProgress {
  return legacyBoth(combineLesson(a, b), a, b)
}

function combineLesson(a: LessonProgress, b: LessonProgress): LessonProgress {
  // XP putaran berjalan ikut sisi yang sesinya lebih jauh.
  const ahead = b.sessionsDone > a.sessionsDone ? b : a
  const completedAt =
    a.completedAt == null
      ? b.completedAt
      : b.completedAt == null
        ? a.completedAt
        : Math.min(a.completedAt, b.completedAt)
  return {
    ...b,
    ...a,
    completedAt,
    bestAccuracy: Math.max(a.bestAccuracy, b.bestAccuracy),
    timesCompleted: Math.max(a.timesCompleted, b.timesCompleted),
    sessionsDone: Math.max(a.sessionsDone, b.sessionsDone),
    ...optional('xpEarned', ahead.xpEarned ?? a.xpEarned ?? b.xpEarned),
    ...optional('cafePrepared', a.cafePrepared ?? b.cafePrepared),
    ...optional('openedAt', minOf(a.openedAt, b.openedAt)),
    ...optional('readMsBest', minOf(a.readMsBest, b.readMsBest)),
    ...optional('cpmBest', maxOf(a.cpmBest, b.cpmBest)),
  }
}

export function mergeUnit(a: UnitProgress, b: UnitProgress): UnitProgress {
  return legacyBoth(combineUnit(a, b), a, b)
}

function combineUnit(a: UnitProgress, b: UnitProgress): UnitProgress {
  return {
    ...b,
    ...a,
    status: a.status === 'completed' || b.status === 'completed' ? 'completed' : a.status,
    ...optional('testScore', maxOf(a.testScore, b.testScore)),
    ...optional('attempts', mergeAttempts(a.attempts, b.attempts)),
  }
}

/** Percobaan ujian dari kedua perangkat, tanpa ganda (kunci waktu selesai dan set), urut waktu, paling banyak 20. */
export const MAX_EXAM_ATTEMPTS = 20
export function mergeAttempts(
  a: ExamAttempt[] | undefined,
  b: ExamAttempt[] | undefined,
): ExamAttempt[] | undefined {
  const left = Array.isArray(a) ? a : []
  const right = Array.isArray(b) ? b : []
  if (left.length === 0 && right.length === 0) return undefined
  const byKey = new Map<string, ExamAttempt>()
  for (const attempt of [...right, ...left]) byKey.set(`${attempt.at}:${attempt.set}`, attempt)
  return [...byKey.values()].sort((x, y) => x.at - y.at).slice(-MAX_EXAM_ATTEMPTS)
}

/** Butir SRS: jawaban terakhir yang paling baru menentukan level dan jadwalnya; hitungan benar dan salah tidak turun. */
export function mergeSrsItem(a: SrsItem, b: SrsItem): SrsItem {
  const newer = b.last > a.last || (b.last === a.last && b.lvl > a.lvl) ? b : a
  return {
    ...newer,
    ok: Math.max(a.ok, b.ok),
    ng: Math.max(a.ng, b.ng),
    ...optional('savedFrom', a.savedFrom ?? b.savedFrom),
  }
}

export function mergeProgress(a: ProgressDoc, b: ProgressDoc): ProgressDoc {
  const placement =
    !a.placement || (b.placement && b.placement.takenAt > a.placement.takenAt)
      ? b.placement
      : a.placement
  const kana = mergeKanaProgress(a.kana, b.kana) ?? mergeKanaProgress(b.kana, a.kana)
  return {
    ...b,
    ...a,
    lessons: mergeRecords(a.lessons, b.lessons, mergeLesson),
    units: mergeRecords(a.units, b.units, mergeUnit),
    placement,
    ...optional('kana', kana),
    guestLessonUsed: a.guestLessonUsed || b.guestLessonUsed,
  }
}

export function mergeSrs(a: SrsDoc, b: SrsDoc): SrsDoc {
  return {
    items: mergeRecords(a.items, b.items, mergeSrsItem),
    words: mergeRecords(a.words, b.words, mergeSrsItem),
    kanji: mergeRecords(a.kanji, b.kanji, mergeSrsItem),
  }
}

/**
 * Penghitung yang hanya bertambah dan dijumlah lintas perangkat. `base` nilai akun saat perangkat ini terakhir
 * sinkron, disimpan di penanda sinkron perangkat.
 */
export interface Counters {
  xp: number
  lessons: number
  earned: number
  spent: number
}

export function countersOf(state: AppState): Counters | undefined {
  const user = state.user
  if (!user) return undefined
  return {
    xp: user.stats.xpTotal,
    lessons: user.stats.lessonsCompleted,
    earned: user.closet?.earned ?? 0,
    spent: user.closet?.spent ?? 0,
  }
}

/**
 * Tambahan dari perangkat ini sejak sinkron terakhir ditambahkan ke nilai akun, jadi XP dari dua perangkat yang
 * belajar bersamaan tidak hilang. Tanpa nilai dasar yang cocok, diambil yang terbesar.
 */
function addUp(mine: number, theirs: number, base: number | undefined) {
  if (base === undefined || mine < base || theirs < base) return Math.max(mine, theirs)
  return theirs + (mine - base)
}

function mergeStats(
  a: UserDoc['stats'],
  b: UserDoc['stats'],
  add: (a: number, b: number, key: 'xp' | 'lessons') => number,
): UserDoc['stats'] {
  // Streak ikut hari belajar terakhir yang paling baru; pada hari yang sama, yang lebih panjang.
  // Jika dua perangkat belajar di hari berurutan dan perangkat yang lebih baru sempat mereset ke 1 karena belum
  // menerima sinkronisasi kemarin, sambungkan kembali streak perangkat sebelumnya.
  const aDay = a.lastGoalDate ?? ''
  const bDay = b.lastGoalDate ?? ''
  const bNewer = bDay > aDay || (bDay === aDay && b.streakCurrent > a.streakCurrent)
  const streak = bNewer ? b : a
  const older = bNewer ? a : b
  const resolved =
    streak.lastGoalDate &&
    older.lastGoalDate &&
    older.streakCurrent > 0 &&
    streak.streakCurrent === 1 &&
    dayDiff(older.lastGoalDate, streak.lastGoalDate) === 1
      ? applyStudied(older, streak.lastGoalDate)
      : streak
  return {
    ...b,
    ...a,
    xpTotal: add(a.xpTotal, b.xpTotal, 'xp'),
    lessonsCompleted: add(a.lessonsCompleted, b.lessonsCompleted, 'lessons'),
    streakCurrent: resolved.streakCurrent,
    lastGoalDate: resolved.lastGoalDate,
    streakLongest: Math.max(a.streakLongest, b.streakLongest, resolved.streakCurrent),
    restBank: resolved.restBank ?? 0,
    restEarn: resolved.restEarn ?? 0,
    restDates: [...(resolved.restDates ?? [])],
  }
}

const mergeDay = (a: DayHistory, b: DayHistory): DayHistory => ({
  xp: Math.max(a.xp, b.xp),
  lessons: Math.max(a.lessons, b.lessons),
  reviews: Math.max(a.reviews, b.reviews),
  // `repeat` bagian dari `xp`, jadi ikut sisi yang XP-nya dipakai.
  ...optional(
    'repeat',
    (a.xp === b.xp ? Math.max(a.repeat ?? 0, b.repeat ?? 0) : (a.xp > b.xp ? a : b).repeat) ||
      undefined,
  ),
})

function mergeCloset(
  a: Closet | undefined,
  b: Closet | undefined,
  add: (a: number, b: number, key: 'earned' | 'spent') => number,
  allowAnyWear = false,
  now = Date.now(),
): Closet | undefined {
  if (!a || !b) return a ?? b
  const merged = grantEarnedEventSets(mergeClosets(a, b), now)
  const shopSum = (closet: Closet) =>
    Object.values(closet.owned).reduce(
      (total, item) => total + (item?.from === 'shop' ? item.price : 0),
      0,
    )
  // Set yang dibeli di dua perangkat tetap terbayar, tapi belanja set yang sama tidak dihitung dua kali.
  const bought = shopSum(merged)
  const extraSpent = Math.max(0, a.spent - shopSum(a), b.spent - shopSum(b))
  // Pilihan kostum (termasuk melepas kostum saat `wear` kosong) harus mengikuti sisi yang didahulukan (`a`),
  // tidak boleh menarik balik kostum lama dari sisi lain (`b`).
  const wear = a.wear && (merged.owned[a.wear] || allowAnyWear) ? a.wear : undefined
  const next: Closet = {
    ...merged,
    earned: add(a.earned, b.earned, 'earned'),
    spent: Math.max(a.spent, b.spent, bought + extraSpent),
    ...(a.seen || b.seen ? { seen: 1 } : {}),
    ...(a.shopNudged || b.shopNudged ? { shopNudged: 1 } : {}),
    ...(a.shopSeen || b.shopSeen ? { shopSeen: 1 } : {}),
  }
  if (wear) next.wear = wear
  else delete next.wear
  return next
}

/**
 * `a` sisi yang pilihannya didahulukan (nama, kucing, pengaturan, tujuan harian): perangkat yang punya perubahan
 * belum terkirim, selain itu akun. Daftar kota yang dikunjungi dan jeda tes tiket tetap digabung.
 */
function mergeUser(
  a: UserDoc,
  b: UserDoc,
  add: (a: number, b: number, key: keyof Counters) => number,
  allowAnyWear = false,
  now = Date.now(),
): UserDoc {
  const ticketFailedAt = mergeRecords(
    a.settings.ticketFailedAt,
    b.settings.ticketFailedAt,
    Math.max,
  )
  const arrivals = [...new Set([...(a.settings.arrivals ?? []), ...(b.settings.arrivals ?? [])])]
  const badges = mergeRecords(
    a.badges as Record<string, number>,
    b.badges as Record<string, number>,
    Math.min,
  ) as UserDoc['badges']
  const settings: UserDoc['settings'] = {
    ...b.settings,
    ...a.settings,
    ...(arrivals.length ? { arrivals } : {}),
    ...(Object.keys(ticketFailedAt).length ? { ticketFailedAt } : {}),
    ...(a.settings.tourSeen || b.settings.tourSeen ? { tourSeen: true } : {}),
  }
  // Nama kucing hanya dihapus bila perangkat yang didahulukan mengosongkannya secara eksplisit (`''`);
  // nilai `undefined` berarti perangkat belum pernah menerima nama dari akun sehingga nama tersimpan tetap dijaga.
  if (a.settings.catName === undefined && b.settings.catName !== undefined) {
    settings.catName = b.settings.catName
  }
  // Penutupan pemberitahuan reset mengikuti sisi yang didahulukan (`a`), seperti `wear`.
  if (a.settings.resetNotice === undefined) delete settings.resetNotice
  return {
    ...b,
    ...a,
    displayName: a.displayName ?? b.displayName,
    onboarding: a.onboarding ?? b.onboarding,
    mascot: a.mascot ?? b.mascot,
    contentVersion: Math.max(a.contentVersion, b.contentVersion),
    createdAt: Math.min(a.createdAt, b.createdAt),
    ...optional('closet', mergeCloset(a.closet, b.closet, add, allowAnyWear, now)),
    settings,
    stats: mergeStats(a.stats, b.stats, add),
    history: mergeRecords(a.history, b.history, mergeDay),
    badges,
  }
}

/**
 * Menggabungkan salinan akun di perangkat ini (`mine`) dengan salinan di server (`theirs`). `preferMine`: pilihan
 * yang bukan progres (nama, pengaturan) diambil dari perangkat, karena di sana ada perubahan yang belum terkirim.
 */
export function mergeAccountState(
  mine: AppState,
  theirs: AppState,
  { preferMine, base, now = Date.now() }: { preferMine: boolean; base?: Counters; now?: number },
): AppState {
  const [preferred, other] = preferMine ? [mine, theirs] : [theirs, mine]
  const add = (a: number, b: number, key: keyof Counters) => {
    const [own, account] = preferMine ? [a, b] : [b, a]
    return addUp(own, account, base?.[key])
  }
  return {
    ...preferred,
    user:
      preferred.user && other.user
        ? mergeUser(
            preferred.user,
            other.user,
            add,
            Boolean(mine.auth.admin || theirs.auth.admin),
            now,
          )
        : (preferred.user ?? other.user),
    progress: mergeProgress(preferred.progress, other.progress),
    srs: mergeSrs(preferred.srs, other.srs),
  }
}
