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
  'もしくは',
  'とはいえ',
  'まずは',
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
    try {
      const kn3 = JSON.parse(readFileSync('content/kotoba-n3.json', 'utf8'))
      for (const theme of kn3.themes ?? []) {
        for (const word of theme.words ?? []) {
          const kana = word.audioText ?? word.kana
          if (
            /^[ぁ-ゖー]+$/.test(kana) &&
            kana.length >= 2 &&
            /[はへ]/.test(kana) &&
            !WA_PARTICLE_WORDS.has(kana)
          ) {
            set.add(kana)
          }
        }
      }
    } catch {
      // content/kotoba-n3.json opsional saat dipanggil dari luar root.
    }
  } catch {
    // Jika dipanggil dari luar root repo, daftar kosong tanpa mengganggu kalimat lain.
  }
  haHeVocab = set
  return set
}

// Bacaan kanji yang berdiri sendiri (半 = はん, 白 = はく) selalu dibaca ha/he, bukan partikel. Terpisah dari kosakata
// di atas supaya tidak mengubah kalimat.
let kanjiHaHe = null
function kanjiHaHeReadings() {
  if (kanjiHaHe) return kanjiHaHe
  kanjiHaHe = new Set()
  try {
    for (const item of JSON.parse(readFileSync('content/items.json', 'utf8')))
      if (item.type === 'kanji')
        for (const reading of `${item.on ?? ''}、${item.kun ?? ''}`.split(/[、,・]/)) {
          const kana = [...reading.replace(/[（(].*?[）)]|[.．].*$/g, '').trim()]
            .map((char) =>
              /[ァ-ヶ]/.test(char) ? String.fromCharCode(char.charCodeAt(0) - 0x60) : char,
            )
            .join('')
          if (kana.length >= 2 && /^[はへ]/.test(kana)) kanjiHaHe.add(kana)
        }
  } catch {
    // Dipanggil dari luar root repo.
  }
  return kanjiHaHe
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
  // Tulisan kanji yang sudah lulus nada.py tidak terbaca wa/e dan nadanya benar.
  if (nadaReading(entry)) return false
  const plain = entry.slow ? entry.text.replace(/、/g, '') : entry.text
  if (!/^[ぁ-ゖー]+$/.test(plain) || !/[はへ]/.test(plain) || WA_PARTICLE_WORDS.has(plain))
    return false
  return standaloneHaHeVocab().has(plain) || kanjiHaHeReadings().has(plain)
}

// Kata berhuruf は/へ di dalam kalimat yang langsung diikuti partikel は/へ (はこはいくつですか, はははせんせいです,
// へやはどうしますか): kalimat full hiragana membuat Azure Speech salah memenggal, sehingga partikelnya terbaca
// "ha". Kata itu saja yang dikirim dalam Katakana (ハコはいくつですか); teks tampilan dan kunci klip tidak berubah.
const WORD_START = '(?<=^|[、，。？！\\sのとをにでがもや])'
let haHeTopic = null
function haHeTopicPattern() {
  if (haHeTopic) return haHeTopic
  const words = [...standaloneHaHeVocab()].filter(
    // Kata keterangan dan sifat (はやく, はい, やはり) jarang diikuti partikel; は sesudahnya biasanya awal kata lain
    // (はやくはまなこへ).
    (word) => word !== 'かれは' && !/[いくり]$/.test(word),
  )
  words.sort((a, b) => b.length - a.length)
  haHeTopic = words.length ? new RegExp(`${WORD_START}(${words.join('|')})(?=[はへ])`, 'g') : null
  return haHeTopic
}

/** Teks kalimat dengan kata は/へ sebelum partikel は/へ ditulis Katakana, atau null kalau tidak ada yang diubah. */
export function katakanaHaHeTopic(entry) {
  if (needsKatakanaHaHe(entry)) return null
  const pattern = haHeTopicPattern()
  if (!pattern) return null
  const out = entry.text.replace(pattern, (word) => toKatakana(word))
  return out === entry.text ? null : out
}

/** Klip yang bacaannya dikirim ke Azure dengan sebagian huruf Katakana (kata tunggal atau kata sebelum partikel). */
export const sentInKatakana = (entry) =>
  needsKatakanaHaHe(entry) || katakanaHaHeTopic(entry) !== null

// Partikel は/へ ditulis わ/え di bacaan yang dikirim ke Azure (scripts/voice/particles.json, dibuat
// tools/voice/particles.py dengan MeCab): Azure kadang membaca partikel apa adanya ("ha", "he") kalau salah
// memenggal kalimat hiragana (これはじしょです). Teks tampilan dan kunci klip tidak berubah.
let particleMap = null
function particles() {
  if (particleMap) return particleMap
  try {
    particleMap = JSON.parse(readFileSync('scripts/voice/particles.json', 'utf8'))
  } catch {
    particleMap = {}
  }
  return particleMap
}

/** Bacaan dengan partikel は/へ ditulis わ/え, atau null kalau teks itu tidak punya partikel. */
export function particleReading(entry) {
  if (entry.speaker === 'kana' || needsKatakanaHaHe(entry)) return null
  return particles()[entry.text] ?? null
}

// Kata berisi は/へ di dalam kalimat hiragana kadang dipenggal Azure sebagai partikel (へやに dibaca "e ya ni", はこ
// dibaca "wa ko"), walau partikelnya sudah ditulis わ/え. scripts/voice/ha-he.json (dibuat tools/voice/ha_he.py dari
// perbandingan bunyi rekaman) menulis kata itu dengan kanji atau Katakana. Teks tampilan dan kunci klip tidak berubah.
let haHeMap = null
function haHe() {
  if (haHeMap) return haHeMap
  try {
    haHeMap = JSON.parse(readFileSync('scripts/voice/ha-he.json', 'utf8')).kirim
  } catch {
    haHeMap = {}
  }
  return haHeMap
}

/** Bacaan yang katanya dipastikan berbunyi ha/he, atau null kalau teks itu tidak perlu. */
export function haHeReading(entry) {
  if (entry.speaker === 'kana' || needsKatakanaHaHe(entry)) return null
  return haHe()[entry.text] ?? null
}

// Kalimat serba hiragana sering dipenggal salah sehingga nadanya keliru walau hurufnya benar. scripts/voice/nada.json
// (dibuat tools/voice/nada.py dari perbandingan nada dan bunyi rekaman) menulis kalimat itu dengan kanji. Hanya untuk
// suara normal: versi pelan memang dieja per kata. Teks tampilan dan kunci klip tidak berubah.
let nadaMap = null
function nada() {
  if (nadaMap) return nadaMap
  try {
    nadaMap = JSON.parse(readFileSync('scripts/voice/nada.json', 'utf8')).kirim
  } catch {
    nadaMap = {}
  }
  return nadaMap
}

/** Tulisan kanji yang nadanya sudah dipastikan benar, atau null kalau teks itu tidak perlu. */
export function nadaReading(entry) {
  if (entry.speaker === 'kana' || entry.slow) return null
  return nada()[entry.text] ?? null
}

export const voiceOf = (entry) => VOICES[entry.speaker ?? 'guide']

/** Tanda baca asli di tengah teks (yang di ujung dibuang), berurutan; 、 buatan di versi pelan tidak dihitung. */
export function midMarks(entry) {
  const body = entry.text.replace(TRAILING, '').replace(LEADING, '')
  return [...body].filter((char) => (entry.slow ? /[，。？！]/ : MARKS).test(char))
}

/**
 * Nama klip di cache: suara dan teks yang benar-benar dikirim ke Azure, jadi jeda, partikel, atau bacaan pengganti yang
 * berubah selalu merekam ulang klipnya. Huruf versi pelan direkam dengan kecepatan sendiri (LETTER_SLOW_RATE).
 */
export const clipHash = (entry) =>
  createHash('sha1')
    .update(
      JSON.stringify([
        entry.speaker === 'kana' && entry.slow ? 'letter-0.5' : 'azure',
        voiceOf(entry),
        spoken(entry),
        Boolean(entry.slow),
      ]),
    )
    .digest('hex')

export const escapeXml = (text) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/**
 * Huruf Katakana tunggal yang salah dibaca Azure (デ jadi "di", ダ berakhir "e", シュ tanpa vokal; laporan 25 Desember
 * 2026): dikirim dalam hiragana, bunyinya sama.
 */
const LETTER_AS_HIRAGANA = { デ: 'で', ダ: 'だ', シュ: 'しゅ' }

/** Isi SSML satu teks: tanda baca di tengah diganti break eksplisit (？ dan ！ tetap ditulis demi intonasi). */
export function spoken(entry) {
  const source =
    entry.speaker === 'kana' && LETTER_AS_HIRAGANA[entry.text]
      ? LETTER_AS_HIRAGANA[entry.text]
      : needsKatakanaHaHe(entry)
        ? toKatakana(entry.text)
        : (nadaReading(entry) ??
          haHeReading(entry) ??
          particleReading(entry) ??
          katakanaHaHeTopic(entry) ??
          entry.text)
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
  /(?<=[るたいなすくつむぐぶぬうだ])(ので(?!はあるまいか|す|しょう)|けど|けれど|けれども)|(?<=[いたな])のに|(?<=です|ます)(から|が)/g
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

/** Sidik satu klip: kunci, suara, dan teks yang dikirim ke Azure (termasuk jeda dan bacaan pengganti). */
export const sentFingerprint = (entry) =>
  createHash('sha1')
    .update(`${entry.key}|${voiceOf(entry)}|${spoken(entry)}`)
    .digest('hex')
    .slice(0, 8)
