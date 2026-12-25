import { supabase } from './supabase/client'

/** Dimuat malas bersama popupnya, bukan bagian muat pertama. */

const KEY = 'atum:pengumuman'

interface Done {
  id: string
  cta: boolean
  answer: number | null
  /** Paket yang bakal dipilih; hanya polling tanggal mulai paket. */
  plan?: number | null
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
    ...(typeof done.plan === 'number' ? { p_plan: done.plan } : {}),
  })
}

export const announcementService = {
  /**
   * Boleh ditampilkan sekarang. Pengumuman yang sudah ditutup di perangkat ini tapi masih dikirim server berarti
   * catatannya belum sampai (misalnya sedang offline): dikirim ulang, bukan ditampilkan lagi.
   */
  ready(uid: string, id: string): boolean {
    const done = readDone(uid).find((entry) => entry.id === id)
    if (done) {
      void send(done).then(undefined, () => undefined)
      return false
    }
    return true
  },

  /** Jumlah jawaban per pilihan; null kalau gagal dimuat, dan popupnya jalan tanpa hasil. */
  async votes(id: string, options: number): Promise<number[] | null> {
    try {
      const { data, error } = (await supabase?.rpc('announcement_votes', { p_id: id })) ?? {}
      if (error || typeof data !== 'object' || data === null) return null
      const counts = data as Record<string, unknown>
      return Array.from({ length: options }, (_, index) => Number(counts[String(index)] ?? 0) || 0)
    } catch {
      return null
    }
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
