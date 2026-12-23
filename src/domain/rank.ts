import { normalizeLook, type CatLook } from './catLook'
import { weekDates } from './closet'
import { isSet, type SetId } from './costume'
import { RANK_DAY_CAP, RANK_NAME_MAX, RANK_REPEAT_CAP, RANK_REPEAT_FROM } from './rankLimits'
import { DEFAULT_MASCOT, isMascot, type MascotId } from './mascot'

/** Peringkat mingguan. Aturan dan angkanya ada di server (`20261222150000_peringkat.sql`). */

/** Hari capai target untuk koban mingguan (`KOBAN.minggu`). */
export const GOAL_DAYS = 5

export type RankLevel = 'Kana' | 'N5' | 'N4' | 'N3' | 'N2'

export interface RankRow {
  me: boolean
  name: string
  /** Kosong berarti nama bawaan karakternya. */
  cat: string | null
  mascot: MascotId
  look: CatLook | null
  wear: SetId | null
  level: string
  xp: number
  plan: 'maneki' | 'pass' | null
  /** Juara grupnya minggu lalu; mahkotanya tampil seminggu. */
  champion: boolean
}

export interface RankPrize {
  week: string
  place: number
  koban: number
}

export interface RankBoard {
  week: string
  endsAt: number
  /** Nama tampilan pilihan pengguna; kosong berarti belum ikut. */
  name: string | null
  hidden: boolean
  rows: RankRow[]
  prizes: RankPrize[]
}

type Raw = Record<string, unknown>
const list = (value: unknown): Raw[] =>
  Array.isArray(value)
    ? value.filter((item): item is Raw => !!item && typeof item === 'object')
    : []
const text = (value: unknown) => (typeof value === 'string' && value ? value : null)
const count = (value: unknown) =>
  typeof value === 'number' && Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0

export function parseBoard(value: unknown): RankBoard | null {
  const raw = value as Raw | null
  const week = text(raw?.week)
  const endsAt = Date.parse(String(raw?.endsAt))
  if (!raw || !week || Number.isNaN(endsAt)) return null
  return {
    week,
    endsAt,
    name: text(raw.name),
    hidden: raw.hidden === true,
    rows: list(raw.rows).map((row) => ({
      me: row.me === true,
      name: text(row.name) ?? '',
      cat: text(row.cat),
      mascot: isMascot(row.mascot) ? row.mascot : DEFAULT_MASCOT,
      look: row.look && typeof row.look === 'object' ? normalizeLook(row.look as Raw) : null,
      wear: isSet(row.wear) ? row.wear : null,
      level: text(row.level) ?? 'Kana',
      xp: count(row.xp),
      plan: row.plan === 'maneki' || row.plan === 'pass' ? row.plan : null,
      champion: row.champion === true,
    })),
    prizes: list(raw.prizes).flatMap((prize) => {
      const at = text(prize.week)
      return at ? [{ week: at, place: count(prize.place), koban: count(prize.koban) }] : []
    }),
  }
}

type Day = { xp: number; lessons: number; repeat?: number }
type History = Readonly<Record<string, Day | undefined>>

/** XP satu hari yang dihitung di balapan minggu `week`, sama dengan `_rank_xp`. */
export function rankDayXp(day: Day | undefined, week: string): number {
  const xp = Math.max(0, day?.xp ?? 0)
  const over =
    week >= RANK_REPEAT_FROM ? Math.max(0, Math.min(xp, day?.repeat ?? 0) - RANK_REPEAT_CAP) : 0
  return Math.min(RANK_DAY_CAP, xp - over)
}

/** XP pengguna di minggu yang dimulai `week`, dihitung seperti di server. */
export const weekXp = (history: History, week: string) =>
  weekDates(week).reduce((sum, date) => sum + rankDayXp(history[date], week), 0)

/** Hari target harian tercapai di minggu yang memuat `today`. */
export const goalDays = (history: History, today: string, target: number) =>
  weekDates(today).filter((date) => (history[date]?.lessons ?? 0) >= target).length

/**
 * Baris urut XP dengan nomor peringkatnya (seri bernomor sama). XP pengguna diambil dari perangkat kalau lebih besar,
 * karena belajar yang baru selesai belum tentu sudah sampai ke server.
 */
export function rankRows(board: RankBoard, history: History): (RankRow & { place: number })[] {
  const mine = weekXp(history, board.week)
  const rows = board.rows
    .map((row) => (row.me ? { ...row, xp: Math.max(row.xp, mine) } : row))
    .sort((a, b) => b.xp - a.xp)
  return rows.map((row) => ({
    ...row,
    place: 1 + rows.filter((other) => other.xp > row.xp).length,
  }))
}

export const cleanRankName = (value: string) =>
  value.replace(/\s+/g, ' ').trim().slice(0, RANK_NAME_MAX)

/** Usulan awal: kata pertama nama panggilan, supaya tinggal diketuk dan nama lengkap tidak ikut tampil. */
export const suggestRankName = (displayName: string | null | undefined) =>
  cleanRankName(
    displayName
      ?.split('@')[0]
      ?.trim()
      .split(/[\s.]+/)[0] ?? '',
  )
