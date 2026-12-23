import { addDays } from './dates'

export const XP = {
  lesson: 10,
  perfectBonus: 5,
  reviewMax: 15,
  unitTest: 20,
  stageExam: 50,
} as const

export const DAILY_GOALS = [1, 2, 4] as const
export type DailyGoal = (typeof DAILY_GOALS)[number]

export const REVIEW_COUNTS_AS_LESSON = 10

export const REST_MAX = 2
export const REST_EARN_DAYS = 4
export const REST_DATES_MAX = 14

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

export interface Stats {
  xpTotal: number
  lessonsCompleted: number
  streakCurrent: number
  streakLongest: number
  /** Hari belajar terakhir (nama lama dari masa streak terikat target). */
  lastGoalDate: string | null
  /** Saldo hari istirahat kucing yang tersisa (0 sampai 2). */
  restBank?: number
  /** Hitungan hari belajar menuju hari istirahat berikutnya (0 sampai 3). */
  restEarn?: number
  /** Tanggal hari istirahat yang terpakai (maks 14 terakhir, urut naik). */
  restDates?: string[]
  /** Peninggalan kucing yang dulu tumbuh. Dibiarkan di data lama dan tidak dibaca lagi. */
  catStage?: string
}

export interface StreakView {
  streak: number
  restBank: number
  restEarn: number
  restDaysToEarn: number
  restDates: string[]
  restedYesterday: boolean
}

export interface DayHistory {
  xp: number
  lessons: number
  reviews: number
  /** Bagian dari `xp` hasil mengulang materi yang sudah lulus; dibatasi di Balap Kucing. */
  repeat?: number
}

export function lessonXp(perfect: boolean): number {
  return XP.lesson + (perfect ? XP.perfectBonus : 0)
}

export function reviewXp(correct: number): number {
  return Math.min(XP.reviewMax, correct)
}

function clampInt(value: unknown, min: number, max: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return min
  return Math.min(max, Math.max(min, Math.trunc(value)))
}

export function dayDiff(from: string, to: string): number {
  const [fy = 1970, fm = 1, fd = 1] = from.split('-').map(Number)
  const [ty = 1970, tm = 1, td = 1] = to.split('-').map(Number)
  return Math.round((Date.UTC(ty, tm - 1, td) - Date.UTC(fy, fm - 1, fd)) / 86_400_000)
}

export function normalizeRestDates(dates: unknown): string[] {
  if (!Array.isArray(dates)) return []
  const valid = dates.filter((d): d is string => typeof d === 'string' && ISO_DATE.test(d))
  return [...new Set(valid)].sort().slice(-REST_DATES_MAX)
}

export function normalizeRestFields(stats: Partial<Stats> | undefined): {
  restBank: number
  restEarn: number
  restDates: string[]
} {
  const restBank = clampInt(stats?.restBank, 0, REST_MAX)
  const restEarn = restBank >= REST_MAX ? 0 : clampInt(stats?.restEarn, 0, REST_EARN_DAYS - 1)
  const restDates = normalizeRestDates(stats?.restDates)
  return { restBank, restEarn, restDates }
}

/**
 * Rangkaian hari belajar naik sekali per hari begitu satu kegiatan belajar selesai.
 * Hari yang dilewati bisa ditutup saldo `restBank` (hari istirahat tidak menambah angka hari).
 * Setiap 4 hari belajar memberi 1 hari istirahat baru (maksimal 2).
 */
export function applyStudied<T extends Stats>(stats: T, today: string): T {
  if (stats.lastGoalDate === today) return stats
  let { restBank, restEarn, restDates } = normalizeRestFields(stats)
  let streakCurrent: number

  if (!stats.lastGoalDate) {
    streakCurrent = 1
    restEarn = 0
  } else {
    const diff = dayDiff(stats.lastGoalDate, today)
    // Jam perangkat mundur atau pindah zona waktu ke barat: pertahankan streak tersimpan, jangan direset.
    if (diff <= 0) return stats
    const missed = diff - 1
    if (missed === 0) {
      streakCurrent = stats.streakCurrent + 1
    } else if (missed >= 1 && missed <= restBank) {
      const used = Array.from({ length: missed }, (_, i) => addDays(stats.lastGoalDate!, i + 1))
      restBank -= missed
      restDates = normalizeRestDates([...restDates, ...used])
      streakCurrent = stats.streakCurrent + 1
    } else {
      streakCurrent = 1
      restEarn = 0
    }
  }

  if (restBank >= REST_MAX) {
    restEarn = 0
  } else {
    restEarn += 1
    if (restEarn >= REST_EARN_DAYS) {
      restBank = Math.min(REST_MAX, restBank + 1)
      restEarn = 0
    }
  }

  return {
    ...stats,
    streakCurrent,
    streakLongest: Math.max(stats.streakLongest, streakCurrent),
    lastGoalDate: today,
    restBank,
    restEarn,
    restDates,
  }
}

/**
 * Tampilan rangkaian dan hari istirahat pada hari `today` tanpa mengubah data tersimpan.
 * Jika hari yang terlewat sampai kemarin masih bisa ditutup `restBank`, rangkaian tetap tampil
 * dan hari yang terlewat ikut ditandai sebagai hari istirahat.
 */
export function streakView(stats: Stats, today: string): StreakView {
  const {
    restBank: savedBank,
    restEarn: savedEarn,
    restDates: savedDates,
  } = normalizeRestFields(stats)
  let streak = 0
  let restBank = savedBank
  let restEarn = savedEarn
  let restDates = savedDates

  if (stats.lastGoalDate && stats.streakCurrent > 0) {
    const diff = dayDiff(stats.lastGoalDate, today)
    if (diff <= 0) {
      streak = stats.streakCurrent
    } else {
      const missed = diff - 1
      if (missed === 0) {
        streak = stats.streakCurrent
      } else if (missed <= savedBank) {
        const pending = Array.from({ length: missed }, (_, i) =>
          addDays(stats.lastGoalDate!, i + 1),
        )
        streak = stats.streakCurrent
        restBank = savedBank - missed
        restDates = normalizeRestDates([...savedDates, ...pending])
      } else {
        streak = 0
        restBank = savedBank
        restEarn = 0
      }
    }
  }

  const yesterday = addDays(today, -1)
  return {
    streak,
    restBank,
    restEarn,
    restDaysToEarn: restBank >= REST_MAX ? 0 : REST_EARN_DAYS - restEarn,
    restDates,
    restedYesterday: restDates.includes(yesterday),
  }
}

export function displayStreak(stats: Stats, today: string): number {
  return streakView(stats, today).streak
}
