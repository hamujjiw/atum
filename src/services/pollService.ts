import { awardKoban, CLOSET_VERSION, emptyCloset } from '@/domain/closet'
import { localDate } from '@/domain/dates'
import { POLL_KOBAN, POLL_SLUG, type PollAnswer } from '@/domain/poll'
import { localeService } from './local/localeService'
import { store } from './local/store'
import { supabase } from './supabase/client'
import type { PollService } from './types'

/** Dimuat malas bersama gerbang polling, bukan bagian muat pertama. */

const doneKey = (account: string) => `atum:poll:${POLL_SLUG}:${account}`
const queueKey = (account: string) => `atum:poll:${POLL_SLUG}:${account}:tunda`
/** Tanggal terakhir server menjawab polling tidak buka untuk akun ini; ditanya lagi besok, bukan tiap aplikasi dibuka. */
const closedKey = (account: string) => `atum:poll:${POLL_SLUG}:${account}:tutup`
/** Tanpa Supabase (dev dan pratinjau), polling hanya buka kalau kunci ini berisi "1", untuk tes dan screenshot. */
const SIM_KEY = 'atum:poll-sim'

function read(key: string): string | null {
  try {
    return window.localStorage.getItem(key)
  } catch {
    return null
  }
}

function write(key: string, value: string | null) {
  try {
    if (value === null) window.localStorage.removeItem(key)
    else window.localStorage.setItem(key, value)
  } catch {
    // Penyimpanan diblokir: polling bisa tampil lagi di sesi berikutnya, tidak apa-apa.
  }
}

/** `dup`: akun ini sudah punya jawaban di server, dari perangkat lain atau kiriman sebelumnya yang balasannya hilang. */
type InsertResult = 'ok' | 'dup' | 'closed' | 'failed'

async function insert(answer: PollAnswer, locale: string): Promise<InsertResult> {
  if (!supabase) return 'ok'
  const { error } = await supabase.from('poll_answers').insert({
    poll: POLL_SLUG,
    feature: answer.feature,
    feature_other: answer.feature === 'lainnya' ? answer.featureOther.trim().slice(0, 120) : '',
    price: answer.price,
    chat: answer.chat,
    note: answer.note.trim().slice(0, 500),
    level: answer.level,
    last_paw: answer.lastPaw,
    streak: Math.max(0, Math.min(100000, Math.round(answer.streak))),
    locale,
    app_version: __APP_VERSION__.slice(0, 20),
  })
  if (!error) return 'ok'
  if (error.code === '23505') return 'dup'
  // 42501: kebijakan baris menolak. Kalau jendela polling sudah tutup, dicoba lagi pun tetap ditolak; selain itu
  // (misalnya lencana kana belum tersinkron ke server) jawaban disimpan untuk dicoba lagi.
  if (error.code === '42501') {
    const { data } = await supabase.rpc('_poll_open', { p_slug: POLL_SLUG })
    if (data === false) return 'closed'
  }
  return 'failed'
}

/** Koban polling, sekali per akun lewat kunci klaim (ikut tersinkron), di luar batas harian. */
function claimReward() {
  const state = store.getState()
  const user = state.user
  if (!user) return 0
  const { closet, gained } = awardKoban(
    user.closet ?? emptyCloset(CLOSET_VERSION),
    [{ key: `polling:${POLL_SLUG}`, amount: POLL_KOBAN, daily: false }],
    localDate(Date.now()),
  )
  if (closet !== user.closet) store.replace({ ...state, user: { ...user, closet } })
  return gained
}

export const pollService: PollService = {
  cloud: supabase !== null,

  answered(account) {
    return read(doneKey(account)) === '1'
  },

  async pending(account) {
    if (this.answered(account) || read(queueKey(account)) !== null) return false
    if (!supabase) return read(SIM_KEY) === '1'
    const today = localDate(Date.now())
    if (read(closedKey(account)) === today) return false
    const { data, error } = await supabase.rpc('poll_pending', { p_slug: POLL_SLUG })
    if (error) return false
    if (data !== true) write(closedKey(account), today)
    return data === true
  },

  async submit(account, answer) {
    // Jawaban disimpan dulu, supaya aplikasi yang ditutup di tengah kiriman masih bisa mengirim ulang.
    const payload = { answer, locale: localeService.locale }
    write(queueKey(account), JSON.stringify(payload))
    const result = await insert(answer, payload.locale).catch((): InsertResult => 'failed')
    if (result !== 'failed') {
      write(doneKey(account), '1')
      write(queueKey(account), null)
    }
    // Jawaban yang sudah ada dari perangkat lain tidak diberi hadiah lagi: hadiahnya ikut dari perangkat itu.
    if (result === 'ok') return { status: 'ok', reward: claimReward() }
    return { status: result === 'dup' ? 'ok' : result, reward: 0 }
  },

  async retry(account) {
    const saved = read(queueKey(account))
    if (!saved) return 0
    let payload: { answer: PollAnswer; locale: string }
    try {
      payload = JSON.parse(saved) as { answer: PollAnswer; locale: string }
    } catch {
      write(queueKey(account), null)
      return 0
    }
    const result = await insert(payload.answer, payload.locale).catch((): InsertResult => 'failed')
    if (result === 'failed') return 0
    write(doneKey(account), '1')
    write(queueKey(account), null)
    // Antrean berarti perangkat ini mengirim saat polling buka. `dup` biasanya kiriman sendiri yang sudah
    // tersimpan tapi balasannya hilang, dan `closed` bisa jadi kiriman yang tersimpan sebelum polling tutup.
    return claimReward()
  },
}
