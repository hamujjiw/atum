import { store } from './local/store'
import { supabase } from './supabase/client'

/** Dimuat malas bersama popupnya, bukan bagian muat pertama. */

const KEY = 'atum:pengumuman'
/** Jeda sesudah ajakan Feed Atum supaya dua popup tidak muncul beruntun. */
const AFTER_FEED_MS = 10 * 60_000

interface Done {
  id: string
  cta: boolean
  answer: number | null
}

function readDone(uid: string): Done[] {
  try {
    const saved = JSON.parse(window.localStorage.getItem(`${KEY}:${uid}`) ?? '[]') as Done[]
    return Array.isArray(saved) ? saved : []
  } catch {
    return []
  }
}

async function send(done: Done) {
  await supabase?.rpc('announcement_done', {
    p_id: done.id,
    p_cta: done.cta,
    p_answer: done.answer,
  })
}

export const announcementService = {
  /**
   * Boleh ditampilkan sekarang. Pengumuman yang sudah ditutup di perangkat ini tapi masih dikirim server berarti
   * catatannya belum sampai (misalnya sedang offline): dikirim ulang, bukan ditampilkan lagi.
   */
  ready(uid: string, id: string, important: boolean): boolean {
    const done = readDone(uid).find((entry) => entry.id === id)
    if (done) {
      void send(done).then(undefined, () => undefined)
      return false
    }
    const feedShown = store.getState().user?.settings.feedPrompt?.lastShownAt ?? 0
    return important || Date.now() - feedShown > AFTER_FEED_MS
  },

  done(uid: string, entry: Done) {
    try {
      const next = [...readDone(uid), entry].slice(-20)
      window.localStorage.setItem(`${KEY}:${uid}`, JSON.stringify(next))
    } catch {
      // Penyimpanan diblokir: server tetap mencatatnya di bawah.
    }
    void send(entry).then(undefined, () => undefined)
  },
}
