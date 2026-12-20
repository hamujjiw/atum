import { POLL_SLUG, type PollAnswer } from '@/domain/poll'
import { localeService } from './local/localeService'
import { supabase } from './supabase/client'
import type { PollService } from './types'

/** Dimuat malas bersama gerbang polling, bukan bagian muat pertama. */

const doneKey = (account: string) => `atum:poll:${POLL_SLUG}:${account}`
const queueKey = (account: string) => `atum:poll:${POLL_SLUG}:${account}:tunda`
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

type InsertResult = 'ok' | 'closed' | 'failed'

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
  // 23505: jawaban akun ini sudah ada (misalnya dari perangkat lain), anggap selesai.
  if (!error || error.code === '23505') return 'ok'
  // 42501: kebijakan baris menolak. Kalau jendela polling sudah tutup, dicoba lagi pun tetap ditolak; selain itu
  // (misalnya lencana kana belum tersinkron ke server) jawaban disimpan untuk dicoba lagi.
  if (error.code === '42501') {
    const { data } = await supabase.rpc('_poll_open', { p_slug: POLL_SLUG })
    if (data === false) return 'closed'
  }
  return 'failed'
}

export const pollService: PollService = {
  cloud: supabase !== null,

  answered(account) {
    return read(doneKey(account)) === '1'
  },

  async pending(account) {
    if (this.answered(account) || read(queueKey(account)) !== null) return false
    if (!supabase) return read(SIM_KEY) === '1'
    const { data, error } = await supabase.rpc('poll_pending', { p_slug: POLL_SLUG })
    return !error && data === true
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
    return result
  },

  async retry(account) {
    const saved = read(queueKey(account))
    if (!saved) return
    try {
      const { answer, locale } = JSON.parse(saved) as { answer: PollAnswer; locale: string }
      if ((await insert(answer, locale)) !== 'failed') {
        write(doneKey(account), '1')
        write(queueKey(account), null)
      }
    } catch {
      write(queueKey(account), null)
    }
  },
}
