import type { MascotId } from './mascot'

/** Satu suku kata: satu huruf, huruf gabungan (きゃ), atau partikel. */
const ONE_MORA = /^[぀-ヿ][ゃゅょャュョァィゥェォ]?$/

/**
 * Pembicara yang punya suara sendiri di obrolan dan cerita bergambar: keempat kucing dan kucingmu (`me`).
 * `kana` adalah klip huruf tunggal di tab Huruf (suara guru), terpisah supaya partikel seperti は tetap tanpa suara.
 * Teks tanpa pembicara memakai suara soal pelajaran.
 */
export type VoiceSpeaker = MascotId | 'me' | 'kana'

/**
 * Kunci klip suara: spasi dan tanda titik atau seru di akhir diabaikan, tanda tanya tetap
 * karena intonasinya berbeda. Dipakai generator klip dan pemutar supaya teksnya cocok. Klip milik
 * pembicara tertentu diberi awalan namanya, jadi kunci soal pelajaran tidak berubah.
 */
export function voiceKey(text: string, slow = false, speaker?: VoiceSpeaker): string {
  // Titik tengah (なな・しち) ikut diucapkan mesin suara, jadi dua bacaan dipisah koma.
  const key = text
    .replace(/\s+/g, '')
    .replace(/[。．.！!]+$/, '')
    .replace(/・/g, '、')
  const base = slow ? `slow:${key}` : key
  return speaker ? `${speaker}|${base}` : base
}

export function isOneMora(text: string): boolean {
  return ONE_MORA.test(text.replace(/[。、？！?!\s]/g, ''))
}

/** Kanji tunggal yang tidak punya bacaan kana, misalnya kanji di tab Huruf: bisa dibaca ひ atau にち. */
const LONE_KANJI = /^[一-鿿]$/

/**
 * Teks tanpa rekaman kata, dinilai dari bacaan kananya: satu suku kata (mesin suara membaca は sebagai "ha") dan kanji
 * tunggal tanpa bacaan (mesin suara menebak bacaannya dan sering salah). Dipakai `hasVoice` dan pembuat klip, jadi
 * soal dengar dan rekaman tidak dibuat untuknya. Kata satu suku kata tetap bisa diputar lewat klip huruf (`moraLetter`).
 */
export function isSilent(reading: string): boolean {
  return isOneMora(reading) || LONE_KANJI.test(reading.replace(/[。、？！?!\s]/g, ''))
}

/** Bunyi partikel yang berbeda dari hurufnya. */
const PARTICLE_SOUND: Record<string, string> = { は: 'わ', へ: 'え', を: 'お' }

/**
 * Huruf yang klipnya diputar untuk teks satu suku kata. `particle` true kalau teks itu dipakai sebagai partikel
 * (di pelajaran), sehingga は berbunyi わ.
 */
export function moraLetter(reading: string, particle: boolean): string {
  const clean = reading.replace(/[。、？！?!\s]/g, '')
  return particle ? (PARTICLE_SOUND[clean] ?? clean) : clean
}

/** Ambang hening awal klip, sekitar -55 dB agar konsonan awal lembut (r, h, f, s) ikut tertangkap. */
const SILENCE_LEVEL = 10 ** (-55 / 20)
/** Sisa hening sebelum suara pertama (45 ms) supaya serangan konsonan awal seperti ryugakusei tetap utuh. */
const LEAD_PAD = 0.045

/**
 * Detik pertama yang perlu diputar dari klip: hening di awal (rekaman Azure punya sekitar 0,1 detik, ditambah jeda
 * pengode MP3 yang tidak selalu dibuang Safari) dilewati, dengan sisa `LEAD_PAD` sebelum sampel pertama yang terdengar.
 */
export function speechStart(samples: ArrayLike<number>, sampleRate: number): number {
  for (let index = 0; index < samples.length; index += 1) {
    const value = samples[index] as number
    if (value > SILENCE_LEVEL || value < -SILENCE_LEVEL)
      return Math.max(0, index / sampleRate - LEAD_PAD)
  }
  return 0
}
