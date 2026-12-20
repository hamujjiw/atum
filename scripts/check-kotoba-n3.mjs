// Pemeriksa otomatis paket Kotoba N3 (content/kotoba-n3.json):
// - bebas duplikat terhadap 2.664 kata Paw 1-168 (key, tulisan, kana, dan kesetaraan hiragana/katakana)
// - bebas duplikat internal
// - furigana kata dan contoh kalimat cocok secara unik (G45) tanpa kanji tak diajarkan di luar kata target
// - semua judul tema, arti kata, dan arti contoh ada di content/i18n/en.json
// - semua kata dan contoh kalimat punya klip Azure biasa dan pelan di src/assets/voice/index.json
// - tanpa tanda pisah di arti dan terjemahan, pasangan transitif/intransitif simetris
import { existsSync, readFileSync } from 'node:fs'

const KANJI_RE = /[一-龯々]/
const KANJI_GLOBAL = /[一-龯々]/g
const KANJI_RUN = /[一-龯々]+|[^一-龯々]+/g
const KANA_ONLY = /^[ぁ-ゖァ-ヶー]+$/
const DASH_RE = /[-–—]/
const SENTENCE_END = /[.?]$/
const VALID_CLASSES = new Set(['adverb', 'noun', 'verb', 'adjective', 'time'])

const read = (path) => JSON.parse(readFileSync(new URL(`../${path}`, import.meta.url), 'utf8'))
const escapeRe = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const clipKey = (text, slow = false) =>
  `${slow ? 'slow:' : ''}${text
    .trim()
    .replace(/\s+/g, '')
    .replace(/[。．.！!]+$/, '')}`

const toHira = (text) =>
  [...text]
    .map((char) => {
      const code = char.charCodeAt(0)
      return code >= 0x30a1 && code <= 0x30f6 ? String.fromCharCode(code - 0x60) : char
    })
    .join('')

function furiganaAligns(text, kana) {
  if (!KANJI_RE.test(text)) return text === kana
  const runs = text.match(KANJI_RUN) ?? [text]
  const greedy = new RegExp(
    `^${runs.map((run) => (KANJI_RE.test(run) ? '(.+)' : escapeRe(run))).join('')}$`,
  )
  const lazy = new RegExp(
    `^${runs.map((run) => (KANJI_RE.test(run) ? '(.+?)' : escapeRe(run))).join('')}$`,
  )
  const mg = greedy.exec(kana)
  const ml = lazy.exec(kana)
  if (!mg || !ml) return false
  for (let i = 1; i < mg.length; i += 1) {
    if (mg[i] !== ml[i] || !mg[i] || !KANA_ONLY.test(mg[i])) return false
  }
  return true
}

export function checkKotobaN3(recordedClips) {
  const path = new URL('../content/kotoba-n3.json', import.meta.url)
  if (!existsSync(path)) return ['content/kotoba-n3.json tidak ada']

  const data = read('content/kotoba-n3.json')
  const english = read('content/i18n/en.json')
  const problems = []

  // Muat seluruh kosakata & kanji diajarkan di Paw 1-168 (N5-N3).
  const pawKeys = new Set()
  const pawJp = new Set()
  const pawSpellings = new Set()
  const pawHira = new Set()
  const taughtKanji = new Set()
  for (let n = 1; n <= 168; n += 1) {
    const paw = read(`content/paw-${String(n).padStart(2, '0')}.json`)
    for (const carrier of paw.carriers ?? []) {
      const ch = typeof carrier === 'string' ? carrier : carrier?.char
      if (ch) taughtKanji.add(ch)
    }
    for (const word of paw.words ?? []) {
      pawKeys.add(word.key)
      pawJp.add(word.jp)
      pawHira.add(toHira(word.jp))
      for (const sp of word.spellings ?? []) pawSpellings.add(sp)
    }
  }

  const seenIds = new Set()
  const seenKeys = new Set()
  const seenJp = new Set()
  const seenKana = new Set()
  const seenHira = new Set()
  const byKey = new Map()
  let count = 0

  for (const theme of data.themes ?? []) {
    if (!theme.id || !theme.title) problems.push(`kotoba-n3 tema tanpa id/judul`)
    if (DASH_RE.test(theme.title))
      problems.push(`kotoba-n3 tema ${theme.id}: judul pakai tanda pisah`)
    if (!english[theme.title])
      problems.push(`kotoba-n3 tema ${theme.id}: judul tanpa terjemahan EN`)

    const themeMeanings = new Set()
    for (const word of theme.words ?? []) {
      count += 1
      const at = `kotoba-n3 ${theme.id}/${word.key}`
      if (word.id !== `kn3-${word.key}`) problems.push(`${at}: id harus kn3-${word.key}`)
      if (seenIds.has(word.id)) problems.push(`${at}: id kembar`)
      if (pawKeys.has(word.key) || seenKeys.has(word.key))
        problems.push(`${at}: key duplikat dengan Paw 1-168 atau internal`)
      if (pawJp.has(word.jp) || pawSpellings.has(word.jp) || seenJp.has(word.jp))
        problems.push(`${at}: tulisan ${word.jp} duplikat dengan Paw 1-168 atau internal`)
      if (
        pawJp.has(word.kana) ||
        seenKana.has(word.kana) ||
        pawHira.has(toHira(word.kana)) ||
        seenHira.has(toHira(word.kana))
      )
        problems.push(`${at}: bacaan ${word.kana} duplikat dengan Paw 1-168 atau internal`)
      if (!KANA_ONLY.test(word.kana ?? '')) problems.push(`${at}: kana tidak valid (${word.kana})`)
      if (!furiganaAligns(word.jp, word.kana))
        problems.push(`${at}: furigana kata tidak cocok (${word.jp} / ${word.kana})`)
      if (!VALID_CLASSES.has(word.wordClass)) problems.push(`${at}: wordClass tidak valid`)
      if (!word.meaning || DASH_RE.test(word.meaning))
        problems.push(`${at}: arti kosong atau bertanda pisah`)
      if (themeMeanings.has(word.meaning)) problems.push(`${at}: arti kembar dalam satu tema`)
      themeMeanings.add(word.meaning)
      if (!english[word.meaning]) problems.push(`${at}: arti tanpa terjemahan EN`)
      else if (DASH_RE.test(english[word.meaning]))
        problems.push(`${at}: terjemahan EN bertanda pisah`)

      const ex = word.example
      if (!ex?.jp || !ex?.kana || !ex?.meaning) {
        problems.push(`${at}: contoh kalimat tidak lengkap`)
      } else {
        if (!furiganaAligns(ex.jp, ex.kana))
          problems.push(`${at}: furigana contoh tidak cocok (${ex.jp})`)
        if (DASH_RE.test(ex.meaning) || !SENTENCE_END.test(ex.meaning))
          problems.push(`${at}: arti contoh tidak valid (${ex.meaning})`)
        if (!english[ex.meaning]) problems.push(`${at}: contoh tanpa terjemahan EN`)
        else if (DASH_RE.test(english[ex.meaning]) || !SENTENCE_END.test(english[ex.meaning]))
          problems.push(`${at}: terjemahan EN contoh tidak valid (${english[ex.meaning]})`)
        const targetKanji = new Set(word.jp.match(KANJI_GLOBAL) ?? [])
        const extraKanji = [...new Set(ex.jp.match(KANJI_GLOBAL) ?? [])].filter(
          (ch) => !taughtKanji.has(ch) && !targetKanji.has(ch),
        )
        if (extraKanji.length)
          problems.push(`${at}: contoh memakai kanji luar N5-N3 (${extraKanji.join('')})`)
      }

      if (recordedClips) {
        const spokenWord = word.audioText ?? word.kana
        for (const slow of [false, true]) {
          const wk = clipKey(spokenWord, slow)
          if (!(wk in recordedClips)) problems.push(`${at}: klip kata tidak ada (${wk})`)
          if (ex?.kana) {
            const ek = clipKey(ex.kana, slow)
            if (!(ek in recordedClips)) problems.push(`${at}: klip contoh tidak ada (${ek})`)
          }
        }
      }

      seenIds.add(word.id)
      seenKeys.add(word.key)
      seenJp.add(word.jp)
      seenKana.add(word.kana)
      seenHira.add(toHira(word.kana))
      byKey.set(word.key, word)
    }
  }

  for (const [key, word] of byKey) {
    if (!word.pair) continue
    const other = byKey.get(word.pair)
    if (!other || other.pair !== key)
      problems.push(`kotoba-n3 pasangan ${key} <-> ${word.pair} tidak simetris`)
    if (!['vi', 'vt'].includes(word.pairRole) || other?.pairRole === word.pairRole)
      problems.push(`kotoba-n3 pasangan ${key} <-> ${word.pair} peran vi/vt salah`)
  }

  if (count !== data.totalWords)
    problems.push(`kotoba-n3: totalWords (${data.totalWords}) != jumlah kata (${count})`)

  return problems
}
