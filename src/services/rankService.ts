import { awardKoban, CLOSET_VERSION, emptyCloset } from '@/domain/closet'
import { localDate } from '@/domain/dates'
import { parseBoard, type RankBoard, type RankLevel, type RankPrize } from '@/domain/rank'
import { store } from './local/store'
import { supabase } from './supabase/client'

/** Dimuat malas bersama layar Peringkat, bukan bagian muat pertama. */

/** Hadiah yang baru masuk dan belum dilihat, supaya popupnya tidak hilang kalau layar dimuat dua kali. */
let won: { uid: string | undefined; prizes: RankPrize[] } = { uid: undefined, prizes: [] }

/** Tiap minggu sekali seumur akun lewat kunci klaim (ikut tersinkron), di luar batas harian. */
function claim(prizes: readonly RankPrize[]) {
  const state = store.getState()
  const { user } = state
  if (!user) return
  const closet = user.closet ?? emptyCloset(CLOSET_VERSION)
  const fresh = prizes.filter((prize) => !closet.claims[`peringkat:${prize.week}`])
  if (won.uid !== state.auth.uid) won = { uid: state.auth.uid, prizes: [] }
  if (fresh.length === 0) return
  const given = awardKoban(
    closet,
    fresh.map((prize) => ({
      key: `peringkat:${prize.week}`,
      amount: prize.koban,
      daily: false,
    })),
    localDate(),
  )
  won.prizes.push(...fresh)
  store.replace({ ...state, user: { ...user, closet: given.closet } })
}

function read(value: unknown): RankBoard {
  const board = parseBoard(value)
  if (!board) throw new Error('Jawaban peringkat tidak dikenal')
  claim(board.prizes)
  return board
}

const sample = async () => (await import('./local/rankSample')).rankSample

export type JoinResult = { status: 'ok'; board: RankBoard } | { status: 'name' | 'failed' }

export const rankService = {
  /** Tanpa Supabase (pengembangan dan pratinjau) papannya data contoh. */
  cloud: supabase !== null,

  async load(level: RankLevel): Promise<RankBoard> {
    if (!supabase) return read((await sample()).board())
    const { data, error } = await supabase.rpc('rank_state', { p_level: level })
    if (error) throw error
    return read(data)
  },

  async join(name: string, level: RankLevel): Promise<JoinResult> {
    try {
      if (!supabase) return { status: 'ok', board: read((await sample()).join(name)) }
      const { data, error } = await supabase.rpc('rank_join', { p_name: name, p_level: level })
      if (error) return { status: error.code === '22023' ? 'name' : 'failed' }
      return { status: 'ok', board: read(data) }
    } catch {
      return { status: 'failed' }
    }
  },

  async leave(): Promise<boolean> {
    if (!supabase) {
      ;(await sample()).leave()
      return true
    }
    const { error } = await supabase.rpc('rank_leave')
    return !error
  },

  won: (): readonly RankPrize[] => (won.uid === store.getState().auth.uid ? won.prizes : []),
  seenPrizes() {
    won.prizes = []
  },
}
