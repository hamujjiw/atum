// Bagian yang dipakai bersama synth.mjs dan check-pauses.mjs: suara tiap pembicara, kunci klip di cache, dan
// aturan jeda tanda baca.
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'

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

// Kata tunggal berhuruf は yang memang dibaca "wa", bukan "ha": tetap dikirim dalam hiragana.
const WA_PARTICLE_WORDS = new Set([
  'こんにちは',
  'こんばんは',
  'それでは',
  'ひつようはありません',
  'では',
  'または',
  'あるいは',
  'じつは',
])

let haHeVocab = null
function standaloneHaHeVocab() {
  if (haHeVocab) return haHeVocab
  const set = new Set()
  const addPaw = (paw) => {
    for (const word of paw.words ?? []) {
      const jp = word.jp
      if (
        /^[ぁ-ゖー]+$/.test(jp) &&
        jp.length >= 2 &&
        /[はへ]/.test(jp) &&
        !WA_PARTICLE_WORDS.has(jp)
      ) {
        set.add(jp)
      }
    }
  }
  try {
    addPaw(JSON.parse(readFileSync('content/paw-01.json', 'utf8')))
    addPaw(JSON.parse(readFileSync('content/paw-02.json', 'utf8')))
    const index = JSON.parse(readFileSync('content/paw-index.json', 'utf8'))
    for (const paw of index.paws ?? []) addPaw(paw)
  } catch {
    // Jika dipanggil dari luar root repo, daftar kosong tanpa mengganggu kalimat lain.
  }
  haHeVocab = set
  return set
}

const toKatakana = (text) =>
  [...text]
    .map((char) => {
      const code = char.charCodeAt(0)
      return code >= 0x3041 && code <= 0x3096 ? String.fromCharCode(code + 0x60) : char
    })
    .join('')

/**
 * Kata tunggal murni hiragana yang mengandung は atau へ (misalnya はなたば, へや) dikirim dalam bentuk Katakana
 * (ハナタバ, ヘヤ) agar Azure Speech tidak salah membacanya sebagai partikel wa/e (wanataba).
 */
export function needsKatakanaHaHe(entry) {
  if (entry.speaker && entry.speaker !== 'guide') return false
  const plain = entry.slow ? entry.text.replace(/、/g, '') : entry.text
  if (!/^[ぁ-ゖー]+$/.test(plain) || !/[はへ]/.test(plain) || WA_PARTICLE_WORDS.has(plain))
    return false
  return standaloneHaHeVocab().has(plain)
}

export const voiceOf = (entry) => VOICES[entry.speaker ?? 'guide']

/** Tanda baca asli di tengah teks (yang di ujung dibuang), berurutan; 、 buatan di versi pelan tidak dihitung. */
export function midMarks(entry) {
  const body = entry.text.replace(TRAILING, '').replace(LEADING, '')
  return [...body].filter((char) => (entry.slow ? /[，。？！]/ : MARKS).test(char))
}

/**
 * Versi hash cache:
 * 1 = teks biasa, 2 = jeda tanda baca eksplisit, 4 = kata tunggal は/へ dikirim dalam Katakana (versi 3 dulu
 * terisi rekaman hiragana dari paket lama, jadi cache versi 3 di komputer mana pun tidak boleh dipakai lagi).
 */
export const clipHash = (entry) =>
  createHash('sha1')
    .update(
      JSON.stringify([
        needsKatakanaHaHe(entry) ? 4 : midMarks(entry).length ? 2 : 1,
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
  const source = needsKatakanaHaHe(entry) ? toKatakana(entry.text) : entry.text
  const trail = source.match(TRAILING)?.[0] ?? ''
  const lead = source.match(LEADING)?.[0] ?? ''
  const body = source.slice(lead.length, source.length - trail.length)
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
