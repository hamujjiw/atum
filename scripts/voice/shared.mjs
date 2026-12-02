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
  slow: { comma: 750, stop: 950, mark: 850 },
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

// Jeda dengar (Keputusan bagian 8, 2 Desember 2026): suara normal berhenti sebentar sesudah keterangan waktu atau
// frekuensi di awal kalimat dan di antara dua klausa, walau teksnya ditulis tanpa 、 (ejaan baku). Hanya bacaan
// yang dikirim ke Azure yang diberi 、; teks tampilan dan kunci klip tidak berubah. Topik は tidak diberi jeda.
const TIME_WORDS = [
  'まいあさ',
  'まいにち',
  'まいばん',
  'まいしゅう',
  'まいつき',
  'まいとし',
  'きのう',
  'あした',
  'あさって',
  'おととい',
  'きょう',
  'けさ',
  'こんばん',
  'こんや',
  'こんしゅう',
  'らいしゅう',
  'せんしゅう',
  'しゅうまつ',
  'いつも',
  'ときどき',
  'たまに',
  'いま',
  'あとで',
]
/** Huruf sesudah kata waktu yang menandakan kata itu bukan keterangan di awal (partikel, atau kata lain). */
const NOT_ADVERB = {
  default: /^(は|が|を|に|で|の|も|と|から|まで|です|でした|だ|や|、|，|。|？|！)/,
  きょう: /^(し|と|か|だ|み|い|は|が|を|に|で|の|も|から|まで|です|でした|だ|、|，|。|？|！)/,
  いま: /^(す|せ|し|は|が|を|に|で|の|も|から|まで|です|でした|だ|、|，|。|？|！)/,
}
const CLAUSE =
  /(?<=[るたいなすくつむぐぶぬうだ])(ので|けど|けれど|けれども)|(?<=[いたな])のに|(?<=です|ます)(から|が)/g
const MIN_REST = 4

/** Bacaan kana dengan 、 tambahan untuk jeda dengar; dipakai hanya untuk suara normal (versi pelan sudah dipenggal). */
export function withPauses(reading) {
  return reading.replace(/[^。？！]+[。？！]*/g, (sentence) => {
    let out = sentence
    const word = TIME_WORDS.filter((entry) => out.startsWith(entry)).sort(
      (a, b) => b.length - a.length,
    )[0]
    if (word) {
      const rest = out.slice(word.length)
      const blocked = NOT_ADVERB[word] ?? NOT_ADVERB.default
      if (!blocked.test(rest) && rest.replace(/[。？！、，\s]/g, '').length >= MIN_REST)
        out = `${word}、${rest}`
    }
    return out.replace(CLAUSE, (match, ...args) => {
      const offset = args.at(-2)
      const after = args.at(-1).slice(offset + match.length)
      return /^[、，。？！]/.test(after) || after.replace(/[。？！、，\s]/g, '').length < MIN_REST
        ? match
        : `${match}、`
    })
  })
}
