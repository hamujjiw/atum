// Bagian yang dipakai bersama synth.mjs dan check-pauses.mjs: suara tiap pembicara, kunci klip di cache, dan
// aturan jeda tanda baca.
import { createHash } from 'node:crypto'

/** Suara tiap pembicara. `guide` dipakai soal pelajaran dan semua teks tanpa pembicara. */
export const VOICES = {
  guide: 'ja-JP-NanamiNeural',
  kana: 'ja-JP-NanamiNeural',
  me: 'ja-JP-AoiNeural',
  atum: 'ja-JP-MasaruMultilingualNeural',
  ace: 'ja-JP-NaokiNeural',
  miko: 'ja-JP-ShioriNeural',
  mochi: 'ja-JP-MayuNeural',
}

// Panjang jeda (ms) yang ditulis eksplisit sebagai SSML break. Di versi pelan 、 hanya jeda antarsuku kata atau
// antarkata buatan (tanpa break); koma asli di teks pelan ditulis ， supaya bisa dibedakan.
export const PAUSE = {
  normal: { comma: 300, stop: 600, mark: 500 },
  slow: { comma: 600, stop: 900, mark: 800 },
}

const MARKS = /[、，。？！]/
const TRAILING = /[、，。？！\s]+$/
const LEADING = /^[、，。？！\s]+/

export const voiceOf = (entry) => VOICES[entry.speaker ?? 'guide']

/** Tanda baca asli di tengah teks (yang di ujung dibuang), berurutan; 、 buatan di versi pelan tidak dihitung. */
export function midMarks(entry) {
  const body = entry.text.replace(TRAILING, '').replace(LEADING, '')
  return [...body].filter((char) => (entry.slow ? /[，。？！]/ : MARKS).test(char))
}

/** Klip bertanda baca di tengah dibuat dengan jeda eksplisit (versi 2); klip lain tetap berkunci versi 1. */
export const clipHash = (entry) =>
  createHash('sha1')
    .update(
      JSON.stringify([
        midMarks(entry).length ? 2 : 1,
        'azure',
        voiceOf(entry),
        entry.text,
        entry.slow,
      ]),
    )
    .digest('hex')

export const escapeXml = (text) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** Isi SSML satu teks: tanda baca di tengah diganti break eksplisit (？ dan ！ tetap ditulis demi intonasi). */
export function spoken(entry) {
  const trail = entry.text.match(TRAILING)?.[0] ?? ''
  const lead = entry.text.match(LEADING)?.[0] ?? ''
  const body = entry.text.slice(lead.length, entry.text.length - trail.length)
  const pause = entry.slow ? PAUSE.slow : PAUSE.normal
  const out = [...body]
    .map((char) => {
      if (char === '、' && entry.slow) return char
      if (char === '、' || char === '，') return `<break time="${pause.comma}ms"/>`
      if (char === '。') return `<break time="${pause.stop}ms"/>`
      if (char === '？' || char === '！') return `${char}<break time="${pause.mark}ms"/>`
      return escapeXml(char)
    })
    .join('')
  return escapeXml(lead) + out + escapeXml(trail)
}
