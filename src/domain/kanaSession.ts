import type {
  ChoiceQuestion,
  ChoiceQuestionL01,
  ChoiceQuestionL02,
  ChoiceQuestionL04,
  Item,
  KanaCell,
  KanaScript,
  KanaTable,
  MatchQuestion,
  OrderQuestion,
  Question,
  TraceQuestion,
  TypeQuestion,
} from './content'
import {
  confusableGroupsFor,
  confusablesOf,
  orderConfusableTargets,
  rememberConfusableTargets,
  soundGroupsFor,
} from './confusable'
import { KANA_GROUPS, KATA_TYPE_MAX } from './kanaGate'
import { MATCH_PAIRS, pickMatchItems } from './matchPairs'
import { kanaToRomaji, katakanaToHiragana, toKana } from './romaji'
import { sample, shuffle } from './shuffle'
import type { SrsItem } from './srs'

/** Paling banyak huruf baru per sesi Pelajari; satu baris tabel (あいうえお) muat. */
const LEARN_MAX = 5
const PRACTICE_SIZE = 7
/** Tempat di sesi Latihan untuk huruf paling lemah; sisanya bergiliran. */
const PRACTICE_WEAK = 3
/** Minimal huruf yang sudah dipelajari untuk membuka Tebak cepat 1 menit. */
export const KANA_FLASH_MIN = 4

/**
 * Kata pendek nyata untuk baris-baris awal supaya pengguna langsung membaca dan menyusun kata sejak sesi 1,
 * bukan hanya huruf lepas.
 */
const STARTER_KANA_WORDS: readonly (readonly [jp: string, id: string, en: string])[] = [
  ['あい', 'cinta', 'love'],
  ['いえ', 'rumah', 'house'],
  ['うえ', 'atas', 'up'],
  ['あお', 'biru', 'blue'],
  ['あか', 'merah', 'red'],
  ['いけ', 'kolam', 'pond'],
  ['えき', 'stasiun', 'station'],
  ['かお', 'wajah', 'face'],
  ['こえ', 'suara', 'voice'],
  ['きく', 'mendengar', 'listen'],
  ['あさ', 'pagi', 'morning'],
  ['うし', 'sapi', 'cow'],
  ['おかし', 'camilan', 'snack'],
  ['かさ', 'payung', 'umbrella'],
  ['すし', 'sushi', 'sushi'],
  ['いす', 'kursi', 'chair'],
  ['うた', 'lagu', 'song'],
  ['くち', 'mulut', 'mouth'],
  ['いぬ', 'anjing', 'dog'],
  ['ねこ', 'kucing', 'cat'],
  ['なつ', 'musim panas', 'summer'],
  ['はな', 'bunga', 'flower'],
  ['ふね', 'kapal', 'boat'],
  ['ほし', 'bintang', 'star'],
  ['やま', 'gunung', 'mountain'],
  ['うみ', 'laut', 'sea'],
  ['みみ', 'telinga', 'ear'],
  ['ゆき', 'salju', 'snow'],
  ['よる', 'malam', 'night'],
  ['そら', 'langit', 'sky'],
  ['かわ', 'sungai', 'river'],
  ['かぎ', 'kunci', 'key'],
  ['まど', 'jendela', 'window'],
  ['みず', 'air', 'water'],
  ['アイス', 'es krim', 'ice cream'],
  ['イカ', 'cumi', 'squid'],
  ['ナイフ', 'pisau', 'knife'],
  ['ホチキス', 'stapler', 'stapler'],
  ['メモ', 'memo', 'memo'],
  ['カメラ', 'kamera', 'camera'],
  ['ホテル', 'hotel', 'hotel'],
  ['トイレ', 'toilet', 'restroom'],
  ['アニメ', 'animasi', 'anime'],
  ['マスク', 'masker', 'mask'],
  ['レモン', 'lemon', 'lemon'],
  ['メロン', 'melon', 'melon'],
  ['コイン', 'koin', 'coin'],
  ['バス', 'bus', 'bus'],
  ['ドア', 'pintu', 'door'],
  ['パン', 'roti', 'bread'],
  ['ペン', 'pena', 'pen'],
  ['ピザ', 'piza', 'pizza'],
  ['ラジオ', 'radio', 'radio'],
]

/**
 * Pengecoh huruf: huruf yang mirip bentuknya dulu, lalu huruf sepanjang jawabannya (きゃ dengan huruf gabungan lain,
 * bukan dengan あ), supaya jawaban tidak bisa ditebak dari panjangnya.
 */
function distractors(pool: Item[], answer: Item, count: number, key: (item: Item) => string) {
  const similar = confusablesOf(answer.jp)
  const size = [...answer.jp].length
  const rank = (item: Item) =>
    similar.includes(item.jp) ? 0 : [...item.jp].length === size ? 1 : 2
  const ordered = shuffle(pool).sort((left, right) => rank(left) - rank(right))
  const values = new Set<string>()
  for (const item of ordered) {
    const value = key(item)
    if (value && value !== key(answer)) values.add(value)
    if (values.size >= count) break
  }
  return [...values]
}

let counter = 0
const nextId = () => `k${(counter += 1)}`

function readKana(kana: Item, pool: Item[], count = 3): ChoiceQuestionL01 {
  const romaji = kana.romaji ?? ''
  return {
    id: nextId(),
    type: 'L01',
    prompt: { jp: kana.jp },
    choices: [romaji, ...distractors(pool, kana, count, (item) => item.romaji ?? '')],
    answer: romaji,
    items: [kana.id],
  }
}

/** Kebalikan readKana: bunyinya ditulis dalam romaji, pengguna memilih hurufnya. */
function pickKana(kana: Item, pool: Item[], count = 3): ChoiceQuestionL04 {
  const others = pool.filter((item) => item.romaji !== kana.romaji)
  return {
    id: nextId(),
    type: 'L04',
    prompt: { id: kana.romaji ?? '' },
    choices: [kana.jp, ...distractors(others, kana, count, (item) => item.jp)],
    answer: kana.jp,
    items: [kana.id],
  }
}

/** Dengar bunyi hurufnya (klip huruf tunggal), lalu pilih hurufnya. */
function listenKana(kana: Item, pool: Item[], count = 3): ChoiceQuestionL02 {
  const others = pool.filter((item) => item.romaji !== kana.romaji)
  return {
    id: nextId(),
    type: 'L02',
    audioText: kana.jp,
    choices: [kana.jp, ...distractors(others, kana, count, (item) => item.jp)],
    answer: kana.jp,
    items: [kana.id],
  }
}

/** Paling banyak sekian huruf yang hanya mirip bunyinya ikut satu sesi Huruf mirip. */
const SOUND_TARGETS = 3

/** Soal dengar dengan pengecoh yang bunyinya mirip (か/が, ら/だ), ditambah huruf mirip bentuk bila kurang. */
function listenSound(kana: Item, sound: Item[], pool: Item[], count = 3): ChoiceQuestionL02 {
  const near = shuffle(
    sound.filter((item) => item.id !== kana.id && item.romaji !== kana.romaji),
  ).map((item) => item.jp)
  const rest = distractors(
    pool.filter((item) => item.romaji !== kana.romaji && !near.includes(item.jp)),
    kana,
    Math.max(0, count - near.length),
    (item) => item.jp,
  )
  return {
    id: nextId(),
    type: 'L02',
    audioText: kana.jp,
    choices: [kana.jp, ...[...near, ...rest].slice(0, count)],
    answer: kana.jp,
    items: [kana.id],
  }
}

/** Huruf yang punya klip suara; tanpa pemeriksa, soal dengar tidak dibuat. */
type Voiced = (kana: string) => boolean

function matchKana(kana: Item[]): MatchQuestion {
  return {
    id: nextId(),
    type: 'L05',
    pairs: kana.map((item) => [item.jp, item.romaji ?? '']),
    items: kana.map((item) => item.id),
  }
}

const BARE_ENDING = 2

function trace(kana: Item, guided: boolean): TraceQuestion[] {
  if ([...kana.jp].length !== 1) return []
  return [{ id: nextId(), type: 'L08', kana: kana.jp, guided, items: [kana.id] }]
}

/** Soal baca dan susun di bagian akhir dipindah ke ujung dan dijadikan tanpa bantuan. */
function withBareEnding(questions: Question[], count = BARE_ENDING): Question[] {
  const picked = new Set<Question>()
  for (let i = questions.length - 1; i >= 0 && picked.size < count; i -= 1) {
    const question = questions[i]
    if (question && (question.type === 'L01' || question.type === 'L06')) picked.add(question)
  }
  const rest = questions.filter((question) => !picked.has(question))
  const ending = questions.filter((question) => picked.has(question))
  return [...rest, ...ending.map((question) => ({ ...question, bare: true }))]
}

interface ReadingWord {
  jp: string
  romaji: string
  meaning: string
  kanaIds: string[]
}

function buildWord(word: ReadingWord, pool: Item[]): OrderQuestion {
  const chars = [...word.jp]
  const spare = pool.map((item) => item.jp).filter((kana) => !chars.includes(kana))
  const similar = chars.flatMap(confusablesOf).filter((kana) => spare.includes(kana))
  const extra = [...new Set([...shuffle(similar), ...shuffle(spare)])].slice(0, 2)
  return {
    id: nextId(),
    type: 'L06',
    prompt: { id: `${word.romaji} (${word.meaning})` },
    tokens: chars,
    distractors: extra,
    items: word.kanaIds,
    kana: true,
  }
}

/** Pengecoh kata sepanjang kata jawabannya (いけ dengan かお, bukan dengan けいさつ), supaya tidak tertebak dari panjangnya. */
function readWord(word: ReadingWord, others: ReadingWord[]): ChoiceQuestionL01 | null {
  const size = [...word.jp].length
  const gap = (other: ReadingWord) => Math.abs([...other.jp].length - size)
  const wrong = shuffle(others)
    .sort((left, right) => gap(left) - gap(right))
    .map((other) => other.romaji)
    .filter((romaji, index, list) => romaji !== word.romaji && list.indexOf(romaji) === index)
    .slice(0, 2)
  if (wrong.length === 0) return null
  return {
    id: nextId(),
    type: 'L01',
    prompt: { jp: word.jp },
    ...(word.meaning ? { meaning: word.meaning } : {}),
    choices: [word.romaji, ...wrong],
    answer: word.romaji,
    items: word.kanaIds,
  }
}

const canTypeWord = (word: ReadingWord, script: KanaScript) =>
  toKana(word.romaji, { final: true, katakana: script === 'kata' }) === word.jp

function typeWord(word: ReadingWord, script: KanaScript): TypeQuestion {
  return {
    id: nextId(),
    type: 'L07',
    prompt: { id: `${word.romaji} (${word.meaning})` },
    script,
    accept: [word.jp],
    items: word.kanaIds,
  }
}

function collectReadableWords(
  readable: Map<string, string>,
  dictionary: Record<string, Item>,
  filter?: (chars: string[]) => boolean,
  locale: 'id' | 'en' = 'id',
): ReadingWord[] {
  const seen = new Set<string>()
  const out: ReadingWord[] = []
  const add = (jp: string, meaning: string) => {
    if (seen.has(jp) || jp.includes('ー')) return
    const chars = [...jp]
    if (chars.length < 2 || chars.length > 4) return
    if (!chars.every((char) => readable.has(char))) return
    if (filter && !filter(chars)) return
    seen.add(jp)
    const romaji = kanaToRomaji(
      katakanaToHiragana(jp).replace(/ん(?=[あいうえおやゆよ])/g, "ん'"),
    ).replace(/tch(?=[aiueo])/g, 'cch')
    out.push({
      jp,
      romaji,
      meaning,
      kanaIds: [...new Set(chars.map((char) => readable.get(char) ?? ''))],
    })
  }
  for (const [jp, id, en] of STARTER_KANA_WORDS) add(jp, locale === 'en' ? en : id)
  for (const group of KANA_GROUPS) {
    for (const bank of group.banks) {
      for (const [jp, id, en] of bank) add(jp, locale === 'en' && en ? en : id)
    }
  }
  for (const item of Object.values(dictionary)) {
    if (item.type === 'vocab' && item.meaning) add(item.jp, item.meaning)
  }
  return out
}

/**
 * Sesi Pelajari (~14 soal): setiap huruf baru digores sekali, sebagian dibaca, semuanya dipasangkan sekali,
 * dilatih bergantian (pilih huruf dari bunyinya atau dengar), lalu langsung dipakai di kata pendek nyata.
 */
export function kanaLearnQuestions(
  fresh: Item[],
  known: Item[],
  words: ReadingWord[] = [],
  voiced?: Voiced,
  script?: KanaScript,
): Question[] {
  if (fresh.length === 0) return []
  const warm = sample(known, fresh.length === 1 ? 2 : 1)
  const pool = [...fresh, ...warm]
  const group = fresh.length >= 2 ? fresh : pool
  const questions: Question[] = []

  // Semua huruf baru ditulis, diselingi soal baca supaya tidak lima kali menulis berturut-turut.
  const traced = fresh.filter((item) => [...item.jp].length === 1)
  const waiting = [...traced]
  const unread = fresh.filter((item) => !traced.includes(item))
  const readBatch = [...unread, ...traced.slice(0, Math.max(1, 3 - unread.length))]
  readBatch.forEach((item, index) => {
    const scope = group.slice(0, Math.max(2, index + 2))
    for (const next of waiting.filter((entry) => scope.includes(entry))) {
      questions.push(...trace(next, true))
      waiting.splice(waiting.indexOf(next), 1)
    }
    questions.push(readKana(item, scope, Math.min(3, Math.max(1, scope.length - 1))))
  })
  for (const item of waiting) questions.push(...trace(item, true))

  const matchPool = pickMatchItems(
    pool,
    [...pool, ...known],
    (item) => ({ id: item.id, left: item.jp, right: item.romaji ?? '' }),
    MATCH_PAIRS,
  )
  if (matchPool.length >= 3) questions.push(matchKana(matchPool))

  const activeOrder = shuffle(fresh).slice(0, Math.min(3, fresh.length))
  activeOrder.forEach((item, index) => {
    questions.push(
      index % 2 === 1 && voiced?.(item.jp) ? listenKana(item, pool, 3) : pickKana(item, pool, 3),
    )
  })

  const [first, second, third] = sample(words, 3)
  if (first) {
    const question = readWord(first, words)
    if (question) questions.push(question)
    questions.push(buildWord(second ?? first, [...pool, ...known]))
    if (
      script &&
      third &&
      known.length >= 5 &&
      (script !== 'kata' || [...third.jp].length <= KATA_TYPE_MAX) &&
      canTypeWord(third, script)
    ) {
      questions.push(typeWord(third, script))
    }
  } else {
    for (const item of sample(fresh, Math.min(2, fresh.length))) {
      questions.push(readKana(item, [...pool, ...known], 3))
    }
  }
  return withBareEnding(questions)
}

function kanaPracticeQuestions(
  focus: Item[],
  pool: Item[],
  srs: Record<string, SrsItem>,
  words: ReadingWord[] = [],
  voiced?: Voiced,
  script?: KanaScript,
): Question[] {
  // Bergantian baca huruf, pilih huruf dari romaji, dan dengar lalu pilih hurufnya (~12 soal total).
  const questions: Question[] = shuffle(focus).map((item, index) =>
    index % 3 === 2 && voiced?.(item.jp)
      ? listenKana(item, pool)
      : index % 3 === 0
        ? readKana(item, pool)
        : pickKana(item, pool),
  )
  const matchPool = pickMatchItems(
    sample(focus, MATCH_PAIRS),
    pool,
    (item) => ({ id: item.id, left: item.jp, right: item.romaji ?? '' }),
    MATCH_PAIRS,
  )
  if (matchPool.length >= 3) {
    questions.splice(Math.min(4, questions.length), 0, matchKana(matchPool))
  }
  const [first, second] = sample(words, 2)
  if (first) {
    const question = readWord(first, words)
    if (question) questions.push(question)
  }
  if (second) {
    if (
      script &&
      (script !== 'kata' || [...second.jp].length <= KATA_TYPE_MAX) &&
      canTypeWord(second, script)
    ) {
      questions.push(typeWord(second, script))
    } else {
      questions.push(buildWord(second, pool))
    }
  }
  // Menulis dari ingatan hanya untuk huruf level 2 ke atas (G26) yang juga ditanya di soal lain.
  const byId = new Map(pool.map((item) => [item.id, item]))
  const asked = new Set([...focus.map((item) => item.id), ...questions.flatMap((q) => q.items)])
  const traceable = [...asked]
    .flatMap((id) => byId.get(id) ?? [])
    .filter((kana) => [...kana.jp].length === 1 && (srs[kana.id]?.lvl ?? 0) >= 2)
  for (const item of traceable.slice(0, 2)) questions.push(...trace(item, false))
  return withBareEnding(questions)
}

/** Kelompok huruf mirip yang sudah punya minimal 2 huruf dipelajari. */
function learnedConfusableGroups(
  table: KanaTable,
  script: KanaScript,
  srs: Record<string, SrsItem>,
  groups: readonly string[] = confusableGroupsFor(script),
): KanaCell[][] {
  const byKana = new Map(
    kanaOrder(table, script)
      .filter((cell) => srs[cell.id])
      .map((cell) => [cell.kana, cell]),
  )
  return groups
    .map((group) => [...group].flatMap((char) => (byKana.has(char) ? [byKana.get(char)!] : [])))
    .filter((cells) => cells.length >= 2)
}

export function confusableAvailable(
  table: KanaTable,
  script: KanaScript,
  srs: Record<string, SrsItem>,
): boolean {
  return learnedConfusableGroups(table, script, srs).length > 0
}

/**
 * Latihan pembeda huruf mirip (~10–12 soal): memfokuskan pasangan mirip (mis. さ/ち, ぬ/め, シ/ツ, ソ/ン)
 * agar pengecoh selalu huruf yang mirip bentuknya, bergiliran antar sesi dan memvariasikan jenis soal.
 */
function kanaConfusableQuestions(
  groups: Item[][],
  pool: Item[],
  srs: Record<string, SrsItem>,
  words: ReadingWord[],
  voiced: Voiced | undefined,
  script: KanaScript,
  soundGroups: Item[][] = [],
): Question[] {
  // Huruf yang hanya mirip bunyinya (mis. か/が, ら/だ) ikut jadi target, tapi selalu diuji lewat soal dengar.
  const audible = voiced
    ? soundGroups.filter((group) => group.every((item) => voiced(item.jp)))
    : []
  const shapeIds = new Set(groups.flat().map((item) => item.id))
  const soundOnly = shuffle(
    [...new Map(audible.flat().map((item) => [item.id, item])).values()].filter(
      (item) => !shapeIds.has(item.id),
    ),
  ).slice(0, SOUND_TARGETS)
  const unique = [
    ...new Map([...groups.flat(), ...soundOnly].map((item) => [item.id, item])).values(),
  ]
  const soundOf = (item: Item) =>
    shuffle(audible.filter((group) => group.some((member) => member.id === item.id)))[0]
  if (unique.length < 2) return []
  const targetCount = Math.min(8, unique.length)
  const ordered = orderConfusableTargets(
    `kana-${script}`,
    unique,
    srs,
    targetCount,
    (item) => item.id,
  )
  const primary = ordered.slice(0, targetCount)
  rememberConfusableTargets(
    `kana-${script}`,
    primary.map((item) => item.id),
    unique.length,
    targetCount,
  )
  const picked =
    primary.length >= 8
      ? shuffle(primary)
      : [...shuffle(primary), ...shuffle(unique)].slice(0, Math.min(8, unique.length * 2))

  // Sebar jenis soal secara seimbang lalu acak urutannya agar kerangka sesi tidak selalu sama.
  const kinds = shuffle(
    picked.map((_, index) => (index % 3 === 2 ? 'listen' : index % 3 === 0 ? 'read' : 'pick')),
  )

  const questions: Question[] = []
  picked.forEach((item, index) => {
    const matching = groups.filter((group) => group.some((member) => member.id === item.id))
    const groupPool = matching.length > 0 ? shuffle(matching)[0]! : pool
    const choicePool = groupPool.length >= 3 ? groupPool : [...groupPool, ...pool]
    const count = Math.min(3, choicePool.length - 1)
    const sound = soundOf(item)
    const kind = matching.length === 0 && sound ? 'listen' : kinds[index]
    if (kind === 'listen' && sound && voiced?.(item.jp)) {
      questions.push(listenSound(item, sound, choicePool, count))
    } else if (kind === 'listen' && voiced?.(item.jp)) {
      questions.push(listenKana(item, choicePool, count))
    } else if (kind === 'read') {
      questions.push(readKana(item, choicePool, count))
    } else {
      questions.push(pickKana(item, choicePool, count))
    }
  })

  const matchCandidates = shuffle(primary)
  const matchPool = pickMatchItems(
    matchCandidates.slice(0, MATCH_PAIRS),
    pool,
    (item) => ({ id: item.id, left: item.jp, right: item.romaji ?? '' }),
    MATCH_PAIRS,
  )
  if (matchPool.length >= 3) {
    const matchSlot = Math.min(3 + Math.floor(Math.random() * 3), questions.length)
    questions.splice(matchSlot, 0, matchKana(matchPool))
  }

  const focusChars = new Set(picked.map((item) => item.jp))
  const contrastWords = words.filter((word) => [...word.jp].some((c) => focusChars.has(c)))
  const wordSource = contrastWords.length >= 2 ? contrastWords : words
  const chosenWords = orderConfusableTargets(
    `kana-word-${script}`,
    wordSource,
    {},
    2,
    (word) => word.jp,
  ).slice(0, 2)
  rememberConfusableTargets(
    `kana-word-${script}`,
    chosenWords.map((word) => word.jp),
    wordSource.length,
    2,
  )
  const [first, second] = chosenWords
  if (first) {
    const question = readWord(first, words)
    if (question) questions.push(question)
  }
  if (second) {
    if (
      Math.random() < 0.5 &&
      (script !== 'kata' || [...second.jp].length <= KATA_TYPE_MAX) &&
      canTypeWord(second, script)
    ) {
      questions.push(typeWord(second, script))
    } else {
      questions.push(buildWord(second, pool))
    }
  }
  return withBareEnding(questions.slice(0, 12))
}

export function kanaOrder(table: KanaTable, script: KanaScript): KanaCell[] {
  const sections = table[script]
  return [...sections.gojuon, ...sections.dakuten, ...sections.yoon]
    .flat()
    .filter((cell): cell is KanaCell => cell !== null)
}

/**
 * Huruf berikutnya dipelajari per baris tabel: satu baris gojuon (あいうえお), satu baris dakuten (がぎぐげご), atau satu
 * keluarga huruf gabungan (きゃきゅきょ). Baris yang kurang dari 3 huruf disambung dengan baris berikutnya selama
 * jumlahnya tidak lebih dari LEARN_MAX (わを lalu ん).
 */
export function nextKanaToLearn(
  table: KanaTable,
  script: KanaScript,
  srs: Record<string, SrsItem>,
  holdMarks = false,
): KanaCell[] {
  const sections = table[script]
  // Sebelum Paw terbuka, huruf bertitik diajarkan sebagai aturan di pelajaran "Huruf bertitik", bukan per baris;
  // huruf gabungan menunggu sesudahnya.
  const rows = (
    holdMarks ? sections.gojuon : [...sections.gojuon, ...sections.dakuten, ...sections.yoon]
  )
    .map((row) => row.filter((cell): cell is KanaCell => cell !== null && !srs[cell.id]))
    .filter((row) => row.length > 0)
  const batch: KanaCell[] = []
  for (const row of rows) {
    if (batch.length > 0 && (batch.length >= 3 || batch.length + row.length > LEARN_MAX)) break
    batch.push(...row.slice(0, LEARN_MAX - batch.length))
  }
  return batch
}

export type KanaSessionMode = 'learn' | 'practice' | 'confusable'

interface KanaPlan {
  questions: Question[]
  freshIds: string[]
}

export function planKanaSession(
  mode: KanaSessionMode,
  table: KanaTable,
  script: KanaScript,
  srs: Record<string, SrsItem>,
  dictionary: Record<string, Item>,
  voiced?: Voiced,
  holdMarks = false,
  locale: 'id' | 'en' = 'id',
): KanaPlan {
  const cells = kanaOrder(table, script)
  const toItems = (list: KanaCell[]) => list.flatMap((cell) => dictionary[cell.id] ?? [])
  const learnedCells = cells.filter((cell) => srs[cell.id])
  const freshCells = mode === 'learn' ? nextKanaToLearn(table, script, srs, holdMarks) : []
  const readable = new Map([...learnedCells, ...freshCells].map((cell) => [cell.kana, cell.id]))
  const freshChars = new Set(freshCells.map((cell) => cell.kana))
  const words = collectReadableWords(
    readable,
    dictionary,
    mode === 'learn' ? (chars) => chars.some((char) => freshChars.has(char)) : undefined,
    locale,
  )
  const learned = toItems(learnedCells)
  if (mode === 'learn') {
    const fresh = toItems(freshCells)
    return {
      questions: kanaLearnQuestions(fresh, learned, words, voiced, script),
      freshIds: fresh.map((item) => item.id),
    }
  }
  if (mode === 'confusable') {
    const groups = learnedConfusableGroups(table, script, srs)
      .map(toItems)
      .filter((group) => group.length >= 2)
    const soundGroups = learnedConfusableGroups(table, script, srs, soundGroupsFor(script))
      .map(toItems)
      .filter((group) => group.length >= 2)
    return {
      questions: kanaConfusableQuestions(groups, learned, srs, words, voiced, script, soundGroups),
      freshIds: [],
    }
  }
  return {
    questions: kanaPracticeQuestions(
      practiceFocus(learned, srs),
      learned,
      srs,
      words,
      voiced,
      script,
    ),
    freshIds: [],
  }
}

export function kanaFlashKey(script: KanaScript): string {
  return `kilat-${script}`
}

export function kanaFlashAvailable(
  table: KanaTable,
  script: KanaScript,
  srs: Record<string, SrsItem>,
): boolean {
  return kanaOrder(table, script).filter((cell) => srs[cell.id]).length >= KANA_FLASH_MIN
}

/**
 * Deret 40 soal untuk Tebak cepat 1 menit di tab Huruf: campur baca huruf, pilih huruf dari romaji,
 * dengar bunyi, dan baca kata pendek nyata.
 */
export function buildKanaFlashDeck(
  table: KanaTable,
  script: KanaScript,
  srs: Record<string, SrsItem>,
  dictionary: Record<string, Item>,
  voiced?: Voiced,
  locale: 'id' | 'en' = 'id',
): ChoiceQuestion[] {
  const learnedCells = kanaOrder(table, script).filter((cell) => srs[cell.id])
  const learned = learnedCells.flatMap((cell) => dictionary[cell.id] ?? [])
  if (learned.length < KANA_FLASH_MIN) return []
  const readable = new Map(learnedCells.map((cell) => [cell.kana, cell.id]))
  // Acak kata pendek supaya selipan tiap soal ke-4 tidak selalu mulai dari daftar pemula yang sama.
  const words = shuffle(collectReadableWords(readable, dictionary, undefined, locale))
  const deck: ChoiceQuestion[] = []
  let round = 0
  let wordIndex = 0
  while (deck.length < 40) {
    for (const item of shuffle(learned)) {
      if (deck.length >= 40) break
      if (words.length >= 2 && deck.length > 0 && deck.length % 4 === 3) {
        const word = words[wordIndex % words.length]!
        wordIndex += 1
        const wq = readWord(word, words)
        if (wq) {
          deck.push({ ...wq, choices: shuffle(wq.choices) })
          continue
        }
      }
      const kind = (deck.length + round) % 3
      const q =
        kind === 2 && voiced?.(item.jp)
          ? listenKana(item, learned, 3)
          : kind === 1
            ? pickKana(item, learned, 3)
            : readKana(item, learned, 3)
      deck.push({ ...q, choices: shuffle(q.choices) })
    }
    round += 1
  }
  return deck
}

const errorRate = (item?: SrsItem) => (item ? item.ng / Math.max(1, item.ok + item.ng) : 0)

/**
 * Huruf yang dilatih: beberapa yang paling lemah (level terendah, lalu paling sering salah), sisanya huruf yang paling
 * lama tidak dilatih. Huruf yang sama kuatnya diurutkan acak, jadi sesudah lulus kana (semua huruf setara) tiap
 * latihan berganti huruf dan lama-lama mencakup semuanya.
 */
function practiceFocus(learned: Item[], srs: Record<string, SrsItem>): Item[] {
  const last = (item: Item) => srs[item.id]?.last ?? 0
  const ranked = shuffle(learned)
  const weak = [...ranked]
    .sort((a, b) => {
      const left = srs[a.id]
      const right = srs[b.id]
      return (
        (left?.lvl ?? 0) - (right?.lvl ?? 0) ||
        errorRate(right) - errorRate(left) ||
        last(a) - last(b)
      )
    })
    .slice(0, PRACTICE_WEAK)
  const rest = ranked.filter((item) => !weak.includes(item)).sort((a, b) => last(a) - last(b))
  return [...weak, ...rest].slice(0, PRACTICE_SIZE)
}
