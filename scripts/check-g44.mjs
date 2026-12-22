// G44 (Pedoman): soal cacat tidak pernah boleh lolos.
//  1. Soal isian materi lama: setiap soal di sesi Paw p (jari, telapak, ulangan) harus memuat kata, pola, atau kanji
//     yang dikenalkan di Paw p atau paling jauh 6 Paw sebelumnya. Paw 1 sampai 6 boleh saling memakai.
//  2. Pilihan salah yang tidak nyambung: pengecoh soal pilih harus mirip jawabannya (pola sama atau kalimat yang
//     hampir sama); pengecoh kata harus kata dari jendela 6 Paw yang sama.
import { readFileSync, readdirSync } from 'node:fs'

export const WINDOW = 6
/** Kemiripan teks minimal (subbarisan bersama dibanding kalimat terpanjang). */
export const SIMILAR = 0.6

const pawNumber = (id) => Number(id.replace('paw-', ''))

const read = (name) =>
  JSON.parse(readFileSync(new URL(`../content/${name}`, import.meta.url), 'utf8'))

export function loadPaws() {
  return readdirSync(new URL('../content/', import.meta.url))
    .filter((name) => /^paw-\d+\.json$/.test(name))
    .map((name) => read(name))
    .sort((a, b) => pawNumber(a.id) - pawNumber(b.id))
}

function linesOf(exercise) {
  const out = []
  for (const line of exercise.lines ?? []) out.push(line)
  for (const choice of exercise.choices ?? []) if (Array.isArray(choice)) out.push(...choice)
  if (exercise.context) out.push(exercise.context)
  return out
}

/** Indeks asal: kata, pola, kanji, dan kalimat, masing-masing ke Paw pertama yang memuatnya. */
export function originIndex(paws) {
  const word = new Map()
  const pattern = new Map()
  const kanji = new Map()
  const line = new Map()
  const meaningLines = new Map()
  const wordJp = new Map()
  const wordShown = new Map()
  const wordMeaning = new Map()
  const wordEntry = new Map()
  const first = (map, key, value) => {
    if (!map.has(key)) map.set(key, value)
  }
  for (const paw of paws) {
    const n = pawNumber(paw.id)
    for (const entry of paw.words ?? []) {
      const { key, jp, meaning } = entry
      first(word, key, n)
      first(wordEntry, key, entry)
      for (const [map, value] of [
        [wordJp, jp],
        [wordMeaning, meaning?.id],
      ]) {
        if (!map.has(value)) map.set(value, [])
        map.get(value).push(key)
      }
      for (const name of formsOf(entry)) {
        if (!wordShown.has(name)) wordShown.set(name, [])
        wordShown.get(name).push(key)
      }
    }
    // Nama diri tanpa kartu kata (リナさん) tetap kata isi dan pokok kalimat.
    for (const entry of paw.names ?? []) {
      first(word, entry.key, n)
      first(wordEntry, entry.key, entry)
    }
    // Pola yang diajarkan lagi di Paw lain (mis. ni-iku di Paw 14 dan 26) dihitung dari Paw terbarunya.
    for (const key of Object.keys(paw.patterns ?? {})) pattern.set(key, n)
    for (const { char } of paw.carriers ?? []) first(kanji, char, n)
    for (const step of paw.steps ?? []) {
      for (const card of step.cards ?? []) {
        if (card.pattern) pattern.set(card.pattern, n)
        for (const example of card.examples ?? []) {
          first(line, example.jp, { n, line: example })
          if (!meaningLines.has(example.meaning?.id)) meaningLines.set(example.meaning?.id, [])
          meaningLines.get(example.meaning?.id).push(example)
        }
      }
      for (const exercise of step.exercises ?? []) {
        if (exercise.kind === 'drill') continue
        for (const l of linesOf(exercise)) {
          first(line, l.jp, { n, line: l })
          // Pakai label pola dari kemunculan mana pun (pilihan jawaban sering tanpa label).
          if (l.pattern && !line.get(l.jp).line.pattern)
            line.set(l.jp, { n: line.get(l.jp).n, line: l })
          if (!meaningLines.has(l.meaning?.id)) meaningLines.set(l.meaning?.id, [])
          meaningLines.get(l.meaning?.id).push(l)
        }
      }
    }
  }
  return { word, pattern, kanji, line, meaningLines, wordJp, wordShown, wordMeaning, wordEntry }
}

const sentenceOf = (exercise) => {
  if (exercise.kind === 'drill') {
    if (exercise.jp) return exercise.jp
    if (exercise.tokens) return exercise.tokens.join('')
    if (exercise.before !== undefined) return exercise.before + exercise.choices[0] + exercise.after
    if (exercise.type === 'L04' && typeof exercise.choices?.[0] === 'string')
      return exercise.choices[0]
  }
  return null
}

/** Paw asal termuda dari materi yang dilatih soal ini (makin besar makin baru). */
export function freshest(exercise, index) {
  const times = []
  const words = new Set(exercise.words ?? [])
  const patterns = new Set()
  for (const l of exercise.kind === 'drill' ? [] : (exercise.lines ?? [])) {
    for (const w of l.words ?? []) words.add(w)
    // Kalimat ulangan bisa tanpa label pola; polanya diambil dari tempat kalimat itu pertama muncul.
    const pattern = l.pattern ?? index.line.get(l.jp)?.line.pattern
    if (pattern) patterns.add(pattern)
  }
  if (exercise.kind === 'write' && exercise.target) patterns.add(exercise.target)
  if (exercise.kind === 'carrier') {
    words.add(exercise.target)
    for (const c of exercise.chars ?? []) times.push(index.kanji.get(c) ?? 0)
  }
  if (exercise.kind === 'drill' && exercise.trains) patterns.add(exercise.trains)
  const jp = sentenceOf(exercise)
  if (jp) {
    const found = index.line.get(jp)
    if (found?.line.pattern) patterns.add(found.line.pattern)
    for (const w of found?.line.words ?? []) words.add(w)
  }
  for (const w of words)
    times.push(
      w.startsWith('kanji:') ? (index.kanji.get(w.slice(6)) ?? 0) : (index.word.get(w) ?? 0),
    )
  for (const p of patterns) times.push(index.pattern.get(p) ?? 0)
  return Math.max(0, ...times)
}

function similarText(a, b) {
  if (!a || !b) return false
  // Panjang subbarisan bersama terpanjang dibanding kalimat yang lebih panjang.
  const m = a.length
  const n = b.length
  const dp = new Array(n + 1).fill(0)
  for (let i = 1; i <= m; i++) {
    let prev = 0
    for (let j = 1; j <= n; j++) {
      const tmp = dp[j]
      dp[j] = a[i - 1] === b[j - 1] ? prev + 1 : Math.max(dp[j], dp[j - 1])
      prev = tmp
    }
  }
  return dp[n] / Math.max(m, n) >= SIMILAR
}

/** Kata jawab dan kata ganti orang tidak membuat dua kalimat mirip (はい、たべます / はい、がくせいです). */
export const WEAK_WORDS = new Set(['yes', 'no', 'yeah', 'cas-yes', 'cas-no', 'self', 'you'])
const YES_WORDS = new Set(['yes', 'yeah', 'cas-yes'])
const NO_WORDS = new Set(['no', 'cas-no'])
function polarity(line) {
  const words = line.words ?? []
  if (words.some((w) => YES_WORDS.has(w)) && /^(はい|ええ|うん)/.test(line.jp)) return 'yes'
  if (words.some((w) => NO_WORDS.has(w)) && /^(いいえ|ううん)/.test(line.jp)) return 'no'
  return null
}

/** Jawaban pendek berlawanan tanpa kata isi (はい、いいですよ / いいえ、だめです) tetap pasangan yang adil. */
function yesNoFlip(a, b, index) {
  const pa = polarity(a)
  const pb = polarity(b)
  return Boolean(
    index &&
    pa &&
    pb &&
    pa !== pb &&
    !contentWords(a, index).some((w) => !WEAK_WORDS.has(w)) &&
    !contentWords(b, index).some((w) => !WEAK_WORDS.has(w)),
  )
}

const VERBAL_CLASSES = new Set(['verb', 'form', 'adjective'])

/** Kata kerja, bentuk, dan kata sifat kalimat: kuncinya dan dua huruf awal bacaannya (たべます/たべた sama). */
function coreStems(line, index) {
  const keys = (line.words ?? []).filter((key) => {
    const entry = index.wordEntry.get(key)
    return entry && VERBAL_CLASSES.has(wordClass(entry))
  })
  return { keys, stems: keys.map((key) => hira(index.wordEntry.get(key).jp).slice(0, 2)) }
}

function sameCore(a, b, index) {
  const ca = coreStems(a, index)
  const cb = coreStems(b, index)
  return ca.keys.some((k) => cb.keys.includes(k)) || ca.stems.some((s) => cb.stems.includes(s))
}

/** Kalimat yang sama, hanya beda sangkal, kala, atau tanya (あめじゃなかったです / あめでしたか). */
function sameSentence(a, b) {
  const stem = (jp) => {
    const body = jp.replace(/[。？?！!]+$/, '').replace(/か$/, '')
    const ending = TENSE_ENDINGS.map(([e]) => e)
      .filter((e) => body.endsWith(e) && body.length > e.length)
      .sort((x, y) => y.length - x.length)[0]
    return ending ? body.slice(0, body.length - ending.length) : null
  }
  const sa = stem(a.jp)
  return sa !== null && sa === stem(b.jp)
}

/**
 * G44 poin 2: pengecoh berbagi pola atau kata kerja inti dengan jawabannya, atau kalimat yang sama dengan sangkal, kala,
 * atau tanya lain, atau jawaban ya/tidak berlawanan, atau teksnya hampir sama. Berbagi kata benda saja tidak cukup.
 */
export const similarLines = (a, b, index) =>
  Boolean(
    (a.pattern && a.pattern === b.pattern) ||
    (index && sameCore(a, b, index)) ||
    sameSentence(a, b) ||
    similarText(a.jp, b.jp) ||
    yesNoFlip(a, b, index),
  )

const QUESTION_JP = new Set([
  'なに',
  'なん',
  'いつ',
  'どこ',
  'だれ',
  'どなた',
  'どう',
  'どれ',
  'どの',
  'いくら',
  'いくつ',
  'どうして',
  'なぜ',
  'どちら',
  'どっち',
  'どんな',
  'なんで',
  'どのくらい',
  'どうやって',
])
const TIME_EN =
  /\b(day|days|week|month|year|morning|noon|afternoon|evening|night|today|tomorrow|yesterday|now|o'clock|minute|minutes|hour|hours|monday|tuesday|wednesday|thursday|friday|saturday|sunday|spring|summer|autumn|winter|every|weekend|holiday|later|soon|already|still|before|after)\b/

/** Kata sifat yang kuncinya tidak berakhiran -a/-na (tools/content-generator/kelas_kata.json). */
const ADJECTIVE_KEYS = new Set(
  JSON.parse(
    readFileSync(new URL('../tools/content-generator/kelas_kata.json', import.meta.url), 'utf8'),
  ).adjective,
)

/** Kelas kata kasar, sama dengan `word_class` di sessions.py. */
export function wordClass(word) {
  const mid = word.meaning.id
  const en = word.meaning.en.toLowerCase()
  const key = word.key
  if (word.form) return 'form'
  if (/\.\.\.|…/.test(mid) || /\.\.\.|…/.test(en)) return 'marker'
  if (
    QUESTION_JP.has(word.jp) ||
    ['what', 'when', 'where', 'who', 'how', 'which', 'why'].includes(en.split(' ')[0])
  )
    return 'question'
  if (key.endsWith('-t') || TIME_EN.test(en)) return 'time'
  if (en.startsWith('to ') || key.endsWith('-v')) return 'verb'
  if (key.endsWith('-a') || key.endsWith('-na') || ADJECTIVE_KEYS.has(key)) return 'adjective'
  return 'noun'
}

// Aturan nama tempat berlaku di semua Paw (N5 sampai N2), sama dengan `PLACE_RULE_UNTIL` di sessions.py.
const PLACE_RULE_UNTIL = 264
const NOT_PLACE_ID = new Set(['TV', 'Wi-Fi'])
const MONTH_EN =
  /^(January|February|March|April|May|June|July|August|September|October|November|December)$/
const capital = (text) => /^\p{Lu}/u.test(text)

/** Nama tempat atau nama diri, dikenali dari arti yang berhuruf besar di kedua bahasa. */
export const isPlace = (word) =>
  capital(word.meaning.id) &&
  capital(word.meaning.en) &&
  !NOT_PLACE_ID.has(word.meaning.id) &&
  !MONTH_EN.test(word.meaning.en) &&
  wordClass(word) === 'noun'

const SIMILAR_MEANINGS = JSON.parse(
  readFileSync(new URL('../tools/content-generator/kata_mirip.json', import.meta.url), 'utf8'),
)
const groupMap = (groups) => {
  const map = new Map()
  for (const [n, group] of groups.entries())
    for (const name of group) map.set(name, [...(map.get(name) ?? []), n])
  return map
}
const similarGroups = groupMap(SIMILAR_MEANINGS.kelompok)
const activeGroups = groupMap(SIMILAR_MEANINGS.kelompok_paw_aktif)
const senses = (text) =>
  text
    .replace(/\([^)]*\)/g, '')
    .toLowerCase()
    .split(/[;,/]/)
    .map((part) => part.trim().replace(/^(?:to|the|a|an) /, ''))
    .filter(Boolean)
const groupsOf = (word, map = similarGroups) => formsOf(word).flatMap((name) => map.get(name) ?? [])
const overlap = (a, b) => a.some((item) => b.includes(item))

/** Dua kata yang artinya hampir sama, aturan yang sama dengan tools/content-generator/kata_mirip.py. */
export const nearSynonyms = (a, b, paw = SIMILAR_MEANINGS.mulai_paw) =>
  paw < SIMILAR_MEANINGS.mulai_paw
    ? overlap(groupsOf(a, activeGroups), groupsOf(b, activeGroups))
    : overlap(senses(a.meaning.id), senses(b.meaning.id)) ||
      overlap(senses(a.meaning.en), senses(b.meaning.en)) ||
      overlap(groupsOf(a), groupsOf(b))

/** Pasangan kata yang artinya hampir sama di satu soal kata (sebelum Paw `mulai_paw` hanya `kelompok_paw_aktif`): dua pilihan jadi sama benarnya. */
export function nearChoices(exercise, index, paw) {
  const entry = (key) => index.wordEntry.get(key)
  const pairs = []
  const compare = (answer, others) => {
    for (const other of others)
      if (answer && other && other !== answer && nearSynonyms(answer, other, paw))
        pairs.push([answer.jp, other.jp])
  }
  // Di Paw aktif soal pasangan boleh: semua arti tampil dan tiap kata punya satu pasangan.
  if (exercise.kind === 'match' && paw >= SIMILAR_MEANINGS.mulai_paw)
    for (const [i, key] of exercise.words.entries())
      compare(entry(key), exercise.words.slice(i + 1).map(entry))
  if (exercise.kind === 'carrier')
    compare(
      entry(exercise.target),
      (exercise.choices ?? []).filter((key) => key !== exercise.target).map(entry),
    )
  if (
    exercise.kind === 'drill' &&
    exercise.type !== 'L09' &&
    exercise.words?.length === 1 &&
    exercise.choices &&
    !index.line.has(sentenceOf(exercise) ?? '')
  ) {
    const answer = entry(exercise.words[0])
    for (const other of exercise.choices.slice(1)) {
      // Satu bunyi atau arti bisa milik beberapa kata; cacat kalau semuanya mirip jawaban.
      const candidates = (
        (typeof other === 'string'
          ? index.wordShown.get(other)
          : index.wordMeaning.get(other.id)) ?? []
      ).map(entry)
      if (
        answer &&
        candidates.length &&
        candidates.every((word) => nearSynonyms(answer, word, paw))
      )
        pairs.push([answer.jp, candidates[0].jp])
    }
  }
  // Ubin pengecoh soal susun: tidak boleh bisa menggantikan kata yang ada di kalimatnya.
  if (exercise.kind === 'drill' && exercise.type === 'L06')
    for (const tile of [...(exercise.distractors ?? []), ...(exercise.decoys ?? [])]) {
      const candidates = (
        (typeof tile === 'string' ? index.wordShown.get(tile) : index.wordMeaning.get(tile.id)) ??
        []
      ).map(entry)
      const said = (exercise.words ?? []).map(entry).filter(Boolean)
      const hit = said.find(
        (word) => candidates.length && candidates.every((other) => nearSynonyms(word, other, paw)),
      )
      if (hit) pairs.push([hit.jp, candidates[0].jp])
    }
  return pairs
}

const FORM_ENDINGS = [
  'ませんでした',
  'ましょうか',
  'ましょう',
  'ました',
  'ません',
  'ますか',
  'ます',
  'なかった',
  'ないで',
  'ない',
  'たかった',
  'たいです',
  'たい',
  'ています',
  'ている',
  'ていた',
  'てください',
  'でください',
  'すぎます',
  'すぎる',
  'そうです',
  'そう',
  'やすい',
  'にくい',
  'ければ',
  'れば',
  'えば',
  'たら',
  'だら',
  'ても',
  'でも',
  'られます',
  'られる',
  'させます',
  'させる',
  'ろ',
  'て',
  'で',
  'た',
  'だ',
  'う',
  'る',
  'く',
  'い',
].sort((a, b) => b.length - a.length)

const hira = (text) =>
  text.replace(/[\u30a1-\u30f6]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60))
const formOf = (jp) =>
  FORM_ENDINGS.find((ending) => jp.endsWith(ending) && jp.length > ending.length) ?? ''

/** Pengecoh soal kata kerja, bentuk, atau sifat: kata dasar (dua huruf awal) atau bentuknya sama. */
export function sameVerbOrForm(a, b) {
  const ja = hira(a.jp)
  const jb = hira(b.jp)
  return ja.slice(0, 2) === jb.slice(0, 2) || (formOf(ja) !== '' && formOf(ja) === formOf(jb))
}

/** Kalimat ulangan tanpa label pola dinilai dengan pola asalnya. */
const resolve = (line, index) =>
  line.pattern ? line : { ...line, pattern: index.line.get(line.jp)?.line.pattern ?? null }

/** Pengecoh yang tidak mirip jawabannya, sebagai daftar [jawaban, pengecoh]. */
export function strayChoices(exercise, index, paw) {
  const stray = []
  const recent = (key) => (index.word.get(key) ?? 0) >= paw - WINDOW || paw <= WINDOW
  if (exercise.kind === 'read' || exercise.kind === 'listen') {
    const [answer, ...others] = exercise.choices ?? []
    for (const other of others)
      // Pilihan dialog (beberapa kalimat) cukup mirip di salah satu kalimatnya.
      if (
        answer &&
        !answer.some(
          (line, i) =>
            other[i] && similarLines(resolve(line, index), resolve(other[i], index), index),
        )
      )
        stray.push([answer[0].jp, other[0]?.jp])
    return stray
  }
  if (exercise.kind !== 'drill' || !Array.isArray(exercise.choices)) return stray
  if (exercise.type === 'L09') return stray
  const [answer, ...others] = exercise.choices
  const isWord = (exercise.words?.length ?? 0) === 1 && !index.line.has(sentenceOf(exercise) ?? '')
  if (isWord) {
    const placeRule = paw <= PLACE_RULE_UNTIL
    // Soal kata: pengecoh harus kata dari jendela yang sama, bukan kata lama acak.
    for (const other of others) {
      // Satu bunyi atau arti bisa milik beberapa kata; cukup salah satunya yang baru.
      const keys =
        (typeof other === 'string' ? index.wordJp.get(other) : index.wordMeaning.get(other.id)) ??
        []
      const answerClass = index.wordEntry.get(exercise.words[0])
        ? wordClass(index.wordEntry.get(exercise.words[0]))
        : null
      const answerEntry = index.wordEntry.get(exercise.words[0])
      const fits = (key) => {
        const entry = index.wordEntry.get(key)
        if (placeRule && entry && answerEntry && isPlace(entry) && isPlace(answerEntry)) return true
        if (!recent(key)) return false
        if (!answerClass || !entry) return true
        // Nama tempat di antara kata biasa, atau sebaliknya, membuat jawabannya ketahuan tanpa tahu artinya.
        if (placeRule && isPlace(entry) !== isPlace(answerEntry)) return false
        if (wordClass(entry) !== answerClass) return false
        return (
          !['form', 'verb', 'adjective'].includes(answerClass) || sameVerbOrForm(answerEntry, entry)
        )
      }
      if (keys.length && !keys.some(fits))
        stray.push([exercise.jp ?? answer, typeof other === 'string' ? other : other.id])
    }
    return stray
  }
  const known = index.line.get(sentenceOf(exercise))?.line
  if (!known) return stray
  const answerLine = exercise.trains ? { ...known, pattern: exercise.trains } : known
  for (const [i, other] of others.entries()) {
    // Pilihan arti bisa milik beberapa kalimat; cukup salah satunya yang mirip jawaban.
    const trained = exercise.choiceTrains?.[i]
    const candidates = (
      typeof other === 'string'
        ? [index.line.get(other)?.line].filter(Boolean)
        : (index.meaningLines.get(other.id) ?? [])
    ).map((line) => (trained ? { ...line, pattern: trained } : line))
    if (candidates.length && !candidates.some((line) => similarLines(answerLine, line, index)))
      stray.push([answerLine.jp, candidates[0].jp])
  }
  return stray
}

/** Kata isi kalimat yang harus muncul juga di pengecoh: kata benda (nama, tempat, angka) dan kata waktu. */
const CONTENT = new Set(['noun', 'time'])

/** Bentuk tulis kata (kana dan ejaannya) untuk mencari pokok kalimat. */
const formsOf = (entry) => [entry.jp, ...(entry.spellings ?? [])]

/** Pokok kalimat: teks sebelum partikel は atau が pertama yang tepat sesudah sebuah kata kalimat itu. */
export function subjectOf(line, index) {
  const ends = (line.words ?? []).flatMap((key) => {
    const entry = index.wordEntry.get(key)
    return entry ? formsOf(entry) : []
  })
  for (let i = 1; i < line.jp.length; i += 1) {
    if (line.jp[i] !== 'は' && line.jp[i] !== 'が') continue
    const before = line.jp.slice(0, i)
    if (ends.some((form) => form && before.endsWith(form))) return before
  }
  return ''
}

/** Kata isi; kata bertanda bentuk ikut dihitung kalau bukan bentuk kerja/sifat (nama tempat おおはらびじゅつかん). */
const isContent = (entry) => {
  const kind = wordClass(entry)
  return CONTENT.has(kind) || (kind === 'form' && formOf(hira(entry.jp)) === '')
}

const contentWords = (line, index) =>
  (line.words ?? []).filter((key) => {
    const entry = index.wordEntry.get(key)
    return entry && isContent(entry)
  })

/** Baris kalimat tiap pilihan soal pilih kalimat (pilihan arti bisa milik beberapa kalimat). */
function optionLines(exercise, index) {
  if (exercise.kind === 'read' || exercise.kind === 'listen')
    return (exercise.choices ?? []).map((choice) => choice.map((line) => resolve(line, index)))
  if (exercise.kind !== 'drill' || !Array.isArray(exercise.choices)) return null
  if (!['L02', 'L03', 'L04'].includes(exercise.type)) return null
  const answer = index.line.get(sentenceOf(exercise) ?? '')?.line
  if (!answer) return null
  return exercise.choices.map((choice, i) => {
    if (i === 0) return [answer]
    // Varian bentuk akhir jawaban (bukan kalimat kurikulum) membawa kata jawabannya sendiri.
    if (typeof choice === 'string')
      return [index.line.get(choice)?.line ?? { jp: choice, words: answer.words }]
    return index.meaningLines.get(choice.id) ?? []
  })
}

/**
 * G44 poin 3: jawaban yang ketahuan dari satu kata. Pokok kalimat harus sama di semua pilihan, dan setiap kata isi
 * jawaban juga muncul di minimal satu pengecoh. Hasilnya alasan cacat, atau null.
 */
export function giveaway(exercise, index) {
  const options = optionLines(exercise, index)
  // Paw 1 menyusun kalimat dari topik dan predikat (tanpa jp), jadi dilewati.
  if (
    !options ||
    options.length < 2 ||
    options.some((lines) => !lines.length || lines.some((line) => typeof line?.jp !== 'string'))
  )
    return null
  if (exercise.kind !== 'drill' && options[0].length > 1) {
    // Pilihan dialog: kata isi dialog jawaban muncul juga di dialog pengecoh mana pun; pokok tiap kalimat boleh
    // beda karena bedanya sering yang diuji (これ/それ).
    const rest = options.slice(1).flat()
    const missing = options[0]
      .flatMap((line) => contentWords(line, index))
      .filter((key) => !rest.some((line) => (line.words ?? []).includes(key)))
    return missing.length ? `kata isi dialog hanya di jawaban: ${missing.join(', ')}` : null
  }
  const [[answer], ...others] = options.map((lines, i) =>
    i > 0 || lines.length <= 1 ? lines : lines.slice(0, 1),
  )
  const subject = subjectOf(answer, index)
  const sameSubject = others.every((lines) =>
    lines.some((line) => subjectOf(line, index) === subject),
  )
  if (!sameSubject) return `pokok kalimat beda dari ${subject || '(tanpa pokok)'}`
  const missing = contentWords(answer, index).filter(
    (key) => !others.some((lines) => lines.some((line) => (line.words ?? []).includes(key))),
  )
  return missing.length ? `kata isi hanya di jawaban: ${missing.join(', ')}` : null
}

// Akhiran sopan dengan sangkal (neg) dan kala (lampau); bahasa Indonesia tidak menandai kala, jadi pengecoh yang hanya
// beda kala dari jawabannya ikut benar, kecuali arti jawabannya punya penanda waktu yang tegas.
const TENSE_ENDINGS = [
  ['ませんでした', true, true],
  ['ました', false, true],
  ['ません', true, false],
  ['ます', false, false],
  ['くなかったです', true, true],
  ['かったです', false, true],
  ['くないです', true, false],
  ['いです', false, false],
  ['じゃなかったです', true, true],
  ['でした', false, true],
  ['じゃないです', true, false],
  ['です', false, false],
]
// "lalu" hanya sebagai frasa waktu (minggu lalu), bukan "kemudian".
const PAST_MARK =
  /\b(kemarin|tadi|sudah|dulu|pernah|telah|waktu itu|baru saja|(?:minggu|bulan|tahun|hari|pekan) lalu|yang lalu)\b/i
const NOW_MARK = /\b(besok|nanti|sekarang|akan)\b/i

/** Semua cara membaca akhiran kalimat: [pangkal, sangkal, lampau]. */
function tenseParses(jp) {
  const body = jp.replace(/[。？?！!]+$/u, '').replace(/か$/u, '')
  return TENSE_ENDINGS.filter(
    ([ending]) => body.endsWith(ending) && body.length > ending.length,
  ).map(([ending, negative, past]) => [body.slice(0, -ending.length), negative, past])
}

/** Dua kalimat yang sama kecuali kalanya (sangkal sama), atau null; hasilnya kala jawaban (true = lampau). */
export function tenseTwin(answer, other) {
  for (const [stem, negative, past] of tenseParses(answer))
    for (const [stem2, negative2, past2] of tenseParses(other))
      if (stem === stem2 && negative === negative2 && past !== past2) return { past }
  return null
}

/** Arti jawaban punya penanda waktu tegas yang cocok dengan kalanya. */
// Penanda di anak kalimat "yang ..." menerangkan kata benda, bukan kata kerja utama, jadi tidak dihitung.
export const tenseMarked = (meaning, past) =>
  !/\byang\b/i.test(meaning ?? '') && (past ? PAST_MARK : NOW_MARK).test(meaning ?? '')

/** G44 poin 3: pengecoh yang hanya beda kala dari jawaban, tanpa penanda waktu di arti jawaban. */
/** Pilihan soal kata (satu kata, misalnya なります) sebagai baris {jp, meaning}. */
function wordOptions(exercise, index) {
  if (exercise.kind !== 'drill' || !Array.isArray(exercise.choices)) return null
  if ((exercise.words?.length ?? 0) !== 1 || !['L02', 'L03', 'L04'].includes(exercise.type))
    return null
  const entry = (key) => index.wordEntry.get(key)
  const own = entry(exercise.words[0])
  if (!own) return null
  return exercise.choices.map((choice, i) => {
    if (i === 0) return [{ jp: own.jp, meaning: own.meaning }]
    const keys =
      typeof choice === 'string'
        ? (index.wordJp.get(choice) ?? [])
        : (index.wordMeaning.get(choice.id) ?? [])
    return keys
      .map(entry)
      .filter(Boolean)
      .map((e) => ({ jp: e.jp, meaning: e.meaning }))
  })
}

export function tenseOnly(exercise, index) {
  const options = optionLines(exercise, index) ?? wordOptions(exercise, index)
  if (!options || options.length < 2) return null
  const answer = options[0]
  for (const lines of options.slice(1))
    for (const [i, line] of lines.entries()) {
      // Dialog dibandingkan per kalimat; pilihan arti cukup salah satu kalimatnya.
      const target = answer.length > 1 ? answer[i] : answer[0]
      if (!target?.jp || !line?.jp) continue
      const twin = tenseTwin(target.jp, line.jp)
      if (twin && !tenseMarked(target.meaning?.id, twin.past)) return `${target.jp} / ${line.jp}`
    }
  return null
}

/** Semua soal sesi Paw beserta Paw-nya. */
export function* sessionQuestions(paws) {
  for (const paw of paws) {
    const n = pawNumber(paw.id)
    for (const step of paw.steps ?? []) {
      const byKey = new Map((step.exercises ?? []).map((e) => [e.key, e]))
      for (const [s, session] of (step.sessions ?? []).entries())
        for (const key of session.exercises ?? []) {
          const exercise = byKey.get(key)
          if (exercise) yield { paw: n, pawId: paw.id, step: step.key, session: s, exercise }
        }
    }
  }
}

export function checkG44(paws = loadPaws()) {
  const index = originIndex(paws)
  const stale = []
  const stray = []
  const given = []
  const near = []
  for (const q of sessionQuestions(paws)) {
    // Poin 3 berlaku di semua Paw, termasuk Paw 1 sampai 6.
    const reason = giveaway(q.exercise, index) ?? tenseOnly(q.exercise, index)
    if (reason) given.push({ ...q, reason })
    for (const pair of nearChoices(q.exercise, index, q.paw)) near.push({ ...q, pair })
    if (q.paw <= WINDOW) continue
    if (freshest(q.exercise, index) < q.paw - WINDOW) stale.push(q)
    for (const pair of strayChoices(q.exercise, index, q.paw)) stray.push({ ...q, pair })
  }
  return { stale, stray, given, near }
}
