import type {
  ChoiceQuestion,
  ChoiceQuestionL03,
  ChoiceQuestionL04,
  CitySign,
  Item,
  KanjiWord,
  MatchQuestion,
  OrderQuestion,
  Question,
  TraceQuestion,
} from './content'
import { KANJI_GROUPS, orderConfusableTargets, rememberConfusableTargets } from './confusable'
import { FLASH_MIN_WORDS } from './flash'
import { hasKanji } from './hints'
import { isKanjiReleased, visibleCitySigns } from './kanjiAvailability'
import { kanjiGlyphReading } from './kanjiGlyph'
import { SHELF_THEMES } from './kanjiShelves'
import { MATCH_PAIRS, pickMatchItems } from './matchPairs'
import { sharesSense } from './meaningOverlap'
import { distinctValues, pickDistractors, sameKindFirst } from './distractorPick'
import { kanjiWordClass } from './wordClass'
import { kanjiReadingMap } from './readingLetters'
import { practiceFocus } from './practiceFocus'
import { sample, shuffle } from './shuffle'
import { isKanjiLearned, type SrsItem } from './srs'

/** Kanji baru per sesi Pelajari kanji. */
const KANJI_BATCH = 2
const PRACTICE_SIZE = 6
const BARE_ENDING = 2
const CONFUSABLE_SIZE = 10
export const KANJI_FLASH_KEY = 'kilat-kanji'

let counter = 0
const nextId = () => `kj${(counter += 1)}`

/** Cakupan per paw, lalu kanji lain dalam urutan tema sebelumnya. */
export function kanjiOrder(dictionary: Record<string, Item>): Item[] {
  const all = Object.values(dictionary).filter((item) => item.type === 'kanji')
  const rank = (item: Item) => {
    const index = SHELF_THEMES.findIndex((theme) => theme.chars.includes(item.jp))
    return index < 0 ? SHELF_THEMES.length : index
  }
  const tier = (item: Item) =>
    item.jlpt === 'N5' ? 0 : item.jlpt === 'N4' && item.paw !== undefined ? 1 : 2
  return all
    .map((item, index) => ({ item, index }))
    .sort((a, b) => {
      const left = tier(a.item)
      const right = tier(b.item)
      if (left !== right) return left - right
      if (left < 2)
        return (
          (a.item.paw ?? 0) - (b.item.paw ?? 0) ||
          (a.item.coverageOrder ?? a.index) - (b.item.coverageOrder ?? b.index)
        )
      return rank(a.item) - rank(b.item) || a.index - b.index
    })
    .map(({ item }) => item)
}

/** Dua kanji berikutnya sesuai urutan belajar. */
export function nextKanjiToLearn(
  dictionary: Record<string, Item>,
  srs: Record<string, SrsItem>,
  available?: ReadonlySet<string>,
): Item[] {
  return kanjiOrder(dictionary)
    .filter((item) => !srs[item.id] && (!available || available.has(item.id)))
    .slice(0, KANJI_BATCH)
}

/** Kelas kanji dari kata pembawanya (見 dari 見る: kata kerja, 高 dari 高い: kata sifat). */
const kanjiClass = (item: Item) => kanjiWordClass((item.carrier ?? item.words?.[0])?.jp ?? item.jp)

/**
 * Pengecoh yang ikut benar (`clash`) dilewati, misalnya kanji lain yang artinya juga "melihat". Kanji sejenis
 * didahulukan, dan kurung di arti tidak boleh hanya ada di jawaban.
 */
function others(
  pool: Item[],
  answer: Item,
  count: number,
  key: (item: Item) => string,
  clash: (item: Item) => boolean = (item) => sharesSense(meaningOf(item), meaningOf(answer)),
) {
  const candidates = sameKindFirst(pool, kanjiClass, kanjiClass(answer)).filter(
    (item) => !clash(item),
  )
  return pickDistractors(key(answer), distinctValues(candidates.map(key), key(answer)), count)
}

const meaningOf = (item: Item) => item.meaning ?? ''

function meaning(kanji: Item, pool: Item[], count: number): ChoiceQuestionL03 {
  return {
    id: nextId(),
    type: 'L03',
    prompt: { jp: kanji.jp, audioText: kanji.audioText },
    choices: [meaningOf(kanji), ...others(pool, kanji, count, meaningOf)],
    answer: meaningOf(kanji),
    items: [kanji.id],
  }
}

function pickKanji(kanji: Item, pool: Item[], count: number): ChoiceQuestionL04 {
  return {
    id: nextId(),
    type: 'L04',
    prompt: { id: meaningOf(kanji) },
    choices: [kanji.jp, ...others(pool, kanji, count, (item) => item.jp)],
    answer: kanji.jp,
    items: [kanji.id],
  }
}

/** Hafalan per pasangan kanji dan kata disimpan di srs.kanji dengan kunci ini (tugas 19). */
export const kanjiWordId = (jp: string) => `kanjiword:${jp}`
export const isKanjiWordId = (id: string) => id.startsWith('kanjiword:')

const wordsOf = (kanji: Item): KanjiWord[] => kanji.words ?? []
export function kanjiSessionDictionary(dictionary: Record<string, Item>): Record<string, Item> {
  const carriers = kanjiOrder(dictionary).flatMap((item) => {
    const word = item.carrier ? (item.words?.[0] ?? item.carrier) : item.words?.[0]
    return word
      ? [
          {
            id: `kanjicarrier:${item.jp}`,
            type: 'vocab' as const,
            jp: word.jp,
            kana: word.kana,
            audioText: word.kana.split('、')[0] ?? word.kana,
            meaning: word.meaning,
          },
        ]
      : []
  })
  return { ...dictionary, ...Object.fromEntries(carriers.map((item) => [item.id, item])) }
}
/** Pengecoh dari kata yang tidak memakai kanji yang sama (出ます dan 出します terlalu mirip untuk dibedakan). */
const apart = (pool: KanjiWord[], kanji: Item) => pool.filter((word) => !word.jp.includes(kanji.jp))

const wordKind = (word: KanjiWord) => kanjiWordClass(word.jp)

/**
 * Arti kata lain sebagai pengecoh: kata sejenis dulu (食べる dengan kata kerja lain), tanpa arti yang berbagi makna
 * dengan jawabannya (速い "cepat", 早い "cepat; awal"), dan tanpa kurung yang hanya ada di jawaban.
 */
const meaningDistractors = (kanji: Item, word: KanjiWord, pool: KanjiWord[]) =>
  pickDistractors(
    word.meaning,
    distinctValues(
      sameKindFirst(apart(pool, kanji), wordKind, wordKind(word))
        .map((other) => other.meaning)
        .filter((meaning) => !sharesSense(meaning, word.meaning)),
      word.meaning,
    ),
    2,
  )

/** Kata dengan dua bacaan (七 なな、しち) ditanya dengan bacaan pertamanya saja, supaya tanda 、 tidak membocorkan jawaban. */
const readingOf = (word: KanjiWord) => word.kana.split('、')[0] ?? word.kana

/** Cara baca satu kata yang memakai kanji ini, tanpa furigana. Pengecohnya bacaan kata lain. */
function reading(kanji: Item, word: KanjiWord, pool: KanjiWord[]): ChoiceQuestionL04 {
  const answer = readingOf(word)
  const others = sameKindFirst(apart(pool, kanji), wordKind, wordKind(word))
    .map(readingOf)
    .filter((kana, index, list) => kana !== answer && list.indexOf(kana) === index)
  return {
    id: nextId(),
    type: 'L04',
    reading: true,
    prompt: { id: word.meaning, jp: word.jp },
    choices: [answer, ...others.slice(0, 2)],
    answer,
    items: [kanji.id, kanjiWordId(word.jp)],
  }
}

/** Arti kata berkanji. Bacaannya dibacakan, tapi furigana tidak ditampilkan (soal kanji). */
function wordMeaning(kanji: Item, word: KanjiWord, pool: KanjiWord[]): ChoiceQuestionL03 {
  return {
    id: nextId(),
    type: 'L03',
    prompt: { jp: word.jp, audioText: word.kana },
    choices: [word.meaning, ...meaningDistractors(kanji, word, pool)],
    answer: word.meaning,
    items: [kanji.id, kanjiWordId(word.jp)],
  }
}

const KANJI_ONLY = /^[\u4e00-\u9fff]{2,4}$/

/** Susun kata dari ubin kanji (学 + 校), untuk kata yang semua hurufnya kanji yang sudah dikenal. */
function build(word: KanjiWord, known: Map<string, Item>, spare: Item[]): OrderQuestion | null {
  if (!KANJI_ONLY.test(word.jp)) return null
  const chars = [...word.jp]
  const ids = chars.map((char) => known.get(char)?.id)
  if (ids.some((id) => !id)) return null
  const distractors = shuffle(spare.map((item) => item.jp).filter((char) => !chars.includes(char)))
  return {
    id: nextId(),
    type: 'L06',
    prompt: { id: `${word.kana} (${word.meaning})` },
    tokens: chars,
    distractors: distractors.slice(0, 2),
    items: [...new Set(ids as string[]), kanjiWordId(word.jp)],
    kana: true,
  }
}

/** Baca papan di kota: arti tulisan yang ditemui di stasiun, toko, atau toilet. */
function signQuestion(sign: CitySign, signs: CitySign[]): ChoiceQuestionL03 {
  const others = pickDistractors(
    sign.meaning,
    distinctValues(
      shuffle(signs)
        .map((other) => other.meaning)
        .filter((meaning) => !sharesSense(meaning, sign.meaning)),
      sign.meaning,
    ),
    2,
  )
  return {
    id: nextId(),
    type: 'L03',
    sign: sign.place,
    prompt: { jp: sign.jp, audioText: sign.kana },
    choices: [sign.meaning, ...others.slice(0, 2)],
    answer: sign.meaning,
    items: sign.kanji,
  }
}

/** Menulis kanji mengikuti urutan goresan: dipandu untuk kanji baru, dari ingatan saat latihan. */
function trace(kanji: Item, guided: boolean): TraceQuestion {
  return {
    id: nextId(),
    type: 'L08',
    kana: kanji.jp,
    guided,
    label: meaningOf(kanji),
    items: [kanji.id],
  }
}

function match(kanji: Item[]): MatchQuestion {
  return {
    id: nextId(),
    type: 'L05',
    pairs: kanji.map((item) => [item.jp, meaningOf(item)]),
    items: kanji.map((item) => item.id),
  }
}

/** Soal tanpa bantuan tidak menampilkan furigana, jadi kata yang memuat kanji belum dikenal (勉強 tanpa 強) tidak dipilih. */
function withBareEnding(questions: Question[], known: ReadonlySet<string>): Question[] {
  const readable = (question: Question) =>
    question.type !== 'L03' ||
    [...(question.prompt.jp ?? '')].every(
      (char) => !hasKanji(char) || char === '々' || known.has(char),
    )
  const picked = new Set<Question>()
  for (let i = questions.length - 1; i >= 0 && picked.size < BARE_ENDING; i -= 1) {
    const question = questions[i]
    if (
      question &&
      (question.type === 'L03' || question.type === 'L04') &&
      !('reading' in question && question.reading) &&
      readable(question)
    )
      picked.add(question)
  }
  const rest = questions.filter((question) => !picked.has(question))
  const ending = questions.filter((question) => picked.has(question))
  return [...rest, ...ending.map((question) => ({ ...question, bare: true }))]
}

interface KanjiPlan {
  questions: Question[]
  freshIds: string[]
}

/**
 * Sesi kanji di tab Huruf (beta): kenalan 2 kanji baru, atau latihan kanji yang paling lemah. Kanji selalu
 * dilatih di dalam kata (tugas 19): cara baca dan arti kata yang memakainya, susun kata dari ubin kanji, dan
 * papan di kota yang semua kanjinya sudah dipelajari.
 *
 * `only` membatasi ke kanji tertentu yang sudah dipelajari: belajar ulang kanji satu Paw (alurnya sama dengan pertama
 * kali), atau latihan kanji satu kota. `bare`: semua soal artinya tampil tanpa bantuan, bukan hanya penutupnya.
 */
export function planKanjiSession(
  mode: 'learn' | 'practice',
  srs: Record<string, SrsItem>,
  dictionary: Record<string, Item>,
  signs: CitySign[] = [],
  wordSrs: Record<string, SrsItem> = {},
  available?: ReadonlySet<string>,
  includeHidden = false,
  only?: ReadonlySet<string>,
  bare = false,
): KanjiPlan {
  const canTestReading = (word: KanjiWord) => {
    const chars = [...word.jp]
    return chars.every(
      (char, index) =>
        !hasKanji(char) || isKanjiLearned(srs, char === '々' ? (chars[index - 1] ?? char) : char),
    )
  }
  // Kata yang paling lemah (atau belum pernah dijawab) di hafalan per pasangan kanji dan kata didahulukan, lalu yang
  // paling lama tidak dilatih. Kata yang memuat kanji belum dipelajari (学校 tanpa 校) tidak dipakai.
  const weakestWord = (kanji: Item): KanjiWord | undefined =>
    shuffle(wordsOf(kanji).filter(canTestReading)).sort((a, b) => {
      const left = wordSrs[kanjiWordId(a.jp)]
      const right = wordSrs[kanjiWordId(b.jp)]
      return (left?.lvl ?? 0) - (right?.lvl ?? 0) || (left?.last ?? 0) - (right?.last ?? 0)
    })[0]
  const all = kanjiOrder(dictionary)
  const visibleSigns = visibleCitySigns(signs, dictionary, includeHidden)
  const learned = all.filter(
    (item) => isKanjiReleased(item, includeHidden) && isKanjiLearned(srs, item.jp),
  )
  // Kalau kanji yang dikenal belum cukup, pengecoh diambil dari kanji terdekat di urutan belajar.
  const poolOf = (list: Item[]) =>
    list.length >= 3 ? list : [...list, ...all.filter((item) => !list.includes(item))].slice(0, 6)
  const wordPool = (list: Item[]) => poolOf(list).flatMap(wordsOf)
  const readable = (known: Item[]) => {
    const chars = new Set(known.map((item) => item.jp))
    return visibleSigns.filter((sign) =>
      [...sign.jp].every((char) => !hasKanji(char) || char === '々' || chars.has(char)),
    )
  }
  const byChar = (list: Item[]) => new Map(list.map((item) => [item.jp, item]))

  if (mode === 'learn') {
    const fresh = only
      ? learned.filter((item) => only.has(item.id))
      : nextKanjiToLearn(dictionary, srs, available)
    if (only && fresh.length === 0) return { questions: [], freshIds: [] }
    // Satu Paw bisa berisi 5 kanji, sedangkan belajar pertama 2 per sesi. Lebih dari itu alurnya diringkas (tiap kanji
    // kartu, menulis, dan dua soal) supaya panjang sesinya tetap setara.
    const brief = fresh.length > KANJI_BATCH
    const others = learned.filter((item) => !fresh.includes(item))
    const warm = brief ? [] : sample(others, 2)
    const known = [...fresh, ...others]
    const pool = poolOf(known)
    const words = wordPool(known)
    const questions: Question[] = []
    const freshChars = new Set(fresh.map((item) => item.jp))
    const familiar = (word: KanjiWord) =>
      [...word.jp].every(
        (char) =>
          !hasKanji(char) || char === '々' || freshChars.has(char) || isKanjiLearned(srs, char),
      )
    for (const kanji of fresh) {
      const [first, ...rest] = wordsOf(kanji)
      const second = rest.find(familiar)
      if (first)
        questions.push({
          id: nextId(),
          type: 'L03',
          prompt: { jp: first.jp, audioText: first.kana.split('、')[0] },
          choices: [first.meaning, ...meaningDistractors(kanji, first, words)],
          answer: first.meaning,
          items: [`kanjicarrier:${kanji.jp}`],
        })
      if (brief) {
        questions.push(trace(kanji, true))
        continue
      }
      questions.push(meaning(kanji, pool, 2), trace(kanji, true))
      if (first) questions.push(wordMeaning(kanji, first, words))
      if (second) questions.push(wordMeaning(kanji, second, words))
      questions.push(pickKanji(kanji, pool, 2))
    }
    for (const kanji of warm) questions.push(meaning(kanji, pool, 3))
    const matchSet = pickMatchItems(
      [...fresh, ...warm],
      known,
      (item) => ({ id: item.id, left: item.jp, right: meaningOf(item) }),
      MATCH_PAIRS,
    )
    if (matchSet.length >= 3) questions.push(match(matchSet))
    const built = fresh
      .flatMap(wordsOf)
      .map((word) => build(word, byChar(known), pool))
      .find(Boolean)
    if (built) questions.push(built)
    const sign = shuffle(
      readable(known).filter((entry) => fresh.some((kanji) => entry.kanji.includes(kanji.id))),
    )[0]
    if (sign) questions.push(signQuestion(sign, visibleSigns))
    for (const kanji of fresh) {
      const [first] = wordsOf(kanji)
      questions.push(pickKanji(kanji, pool, 3))
      questions.push(first ? wordMeaning(kanji, first, words) : meaning(kanji, pool, 3))
    }
    return {
      questions: [
        ...withBareEnding(questions, new Set(known.map((item) => item.jp))),
        ...(brief ? [] : fresh.map((item) => trace(item, false))),
      ],
      freshIds: only ? [] : fresh.map((item) => item.id),
    }
  }

  const focus = practiceFocus(
    only ? learned.filter((item) => only.has(item.id)) : learned,
    srs,
    PRACTICE_SIZE,
  )
  const pool = poolOf(learned)
  const words = wordPool(learned)
  const questions: Question[] = []
  shuffle(focus).forEach((kanji, index) => {
    const word = weakestWord(kanji)
    if (index % 3 === 0)
      questions.push(word ? wordMeaning(kanji, word, words) : meaning(kanji, pool, 3))
    else if (index % 3 === 1) questions.push(pickKanji(kanji, pool, 3))
    else {
      questions.push(word ? reading(kanji, word, words) : meaning(kanji, pool, 3))
    }
  })
  const practiceMatch = pickMatchItems(
    sample(focus, MATCH_PAIRS),
    learned,
    (item) => ({ id: item.id, left: item.jp, right: meaningOf(item) }),
    MATCH_PAIRS,
  )
  if (practiceMatch.length >= 3) questions.splice(3, 0, match(practiceMatch))
  const built = shuffle(focus.flatMap(wordsOf))
    .map((word) => build(word, byChar(learned), pool))
    .find(Boolean)
  if (built) questions.push(built)
  for (const sign of sample(readable(learned), 2)) questions.push(signQuestion(sign, visibleSigns))
  for (const kanji of focus.slice(0, 2))
    questions.push(pickKanji(kanji, pool, 3), trace(kanji, false))
  return {
    questions: bare
      ? questions.map((question) =>
          question.type === 'L03' || question.type === 'L04'
            ? { ...question, bare: true }
            : question,
        )
      : withBareEnding(questions, new Set(learned.map((item) => item.jp))),
    freshIds: [],
  }
}

/** Kelompok kanji mirip yang punya minimal 3 kanji di `known`, supaya soalnya tiga pilihan. */
export function confusableKanjiGroups(
  dictionary: Record<string, Item>,
  known: ReadonlySet<string>,
): Item[][] {
  const byGlyph = new Map<string, Item>()
  for (const item of Object.values(dictionary)) {
    if (item.type === 'kanji' && known.has(item.id)) byGlyph.set(item.jp, item)
  }
  const groups: Item[][] = []
  for (const raw of KANJI_GROUPS) {
    const members = [...new Set([...raw])]
      .map((char) => byGlyph.get(char))
      .filter((item): item is Item => item !== undefined)
    if (members.length >= 3) groups.push(members)
  }
  return groups
}

/** Kelompok yang anggotanya sudah dipelajari semua; kanji yang baru terbuka Paw-nya belum ikut. */
const learnedConfusableKanji = (
  dictionary: Record<string, Item>,
  srs: Record<string, SrsItem>,
  includeHidden: boolean,
) =>
  confusableKanjiGroups(
    dictionary,
    new Set(
      Object.values(dictionary)
        .filter(
          (item) =>
            item.type === 'kanji' &&
            isKanjiReleased(item, includeHidden) &&
            isKanjiLearned(srs, item.jp),
        )
        .map((item) => item.id),
    ),
  )

const dictionaryWords = (dictionary: Record<string, Item>) =>
  new Set(Object.values(dictionary).map((entry) => entry.jp))

export function kanjiConfusableAvailable(
  dictionary: Record<string, Item>,
  srs: Record<string, SrsItem>,
  includeHidden = false,
): boolean {
  const groups = learnedConfusableKanji(dictionary, srs, includeHidden)
  if (groups.length === 0) return false
  const words = dictionaryWords(dictionary)
  return groups.some((members) =>
    members.some((item) => confusableQuestion(item, [members], words, srs) !== null),
  )
}

/** Satu soal Kanji mirip, atau null kalau tidak ada dua pengecoh yang aman. */
function confusableQuestion(
  item: Item,
  own: Item[][],
  words: ReadonlySet<string>,
  srs: Record<string, SrsItem>,
): ChoiceQuestionL04 | null {
  const prompt = confusablePrompt(item, srs)
  // Pengecoh yang ikut membentuk kata asli di kotak kosong (□い: 近い dan 遠い) membuat soal punya dua jawaban.
  const blank = prompt.audioText ? prompt.jp : undefined
  const distractors = shuffle(own)
    .map((members) =>
      shuffle(members)
        .filter((mate) => mate.id !== item.id && !sharesSense(meaningOf(mate), meaningOf(item)))
        .map((mate) => mate.jp)
        .filter((jp) => !blank || !words.has(blank.replace('□', jp)))
        .slice(0, 3),
    )
    .find((list) => list.length >= 2)
  if (!distractors) return null
  return {
    id: nextId(),
    type: 'L04',
    prompt,
    choices: shuffle([item.jp, ...distractors]),
    answer: item.jp,
    items: [item.id],
  }
}

/**
 * Sesi Kanji mirip: tampilkan bacaan dan arti, pilih kanji yang benar dari anggota kelompoknya. Jawaban dan
 * pengecohnya hanya kanji yang sudah dipelajari; tidak pernah ditambah kanji acak.
 */
export function planKanjiConfusableSession(
  srs: Record<string, SrsItem>,
  dictionary: Record<string, Item>,
  includeHidden = false,
): KanjiPlan {
  const groups = learnedConfusableKanji(dictionary, srs, includeHidden)
  if (groups.length === 0) return { questions: [], freshIds: [] }

  // Tiap kanji menyimpan kelompoknya masing-masing; satu soal memakai satu kelompok saja (雪 dari 雨雪雲電 atau dari
  // 曇雲雪, tidak dicampur).
  const groupsById = new Map<string, { item: Item; groups: Item[][] }>()
  for (const members of groups) {
    for (const item of members) {
      const entry = groupsById.get(item.id) ?? { item, groups: [] }
      entry.groups.push(members)
      groupsById.set(item.id, entry)
    }
  }

  const ordered = orderConfusableTargets(
    'kanji',
    [...groupsById.values()],
    srs,
    CONFUSABLE_SIZE,
    (entry) => entry.item.id,
  )

  const words = dictionaryWords(dictionary)
  const questions: ChoiceQuestionL04[] = []
  for (const { item, groups: own } of ordered) {
    if (questions.length >= CONFUSABLE_SIZE) break
    const question = confusableQuestion(item, own, words, srs)
    if (question) questions.push(question)
  }
  rememberConfusableTargets(
    'kanji',
    questions.flatMap((q) => q.items),
    groupsById.size,
    CONFUSABLE_SIZE,
  )
  return { questions: shuffle(questions), freshIds: [] }
}

/**
 * Soal kanji mirip memakai kata pembawa (説明 → □明, せつめい) supaya suaranya rekaman kata utuh, bukan bacaan
 * potongan seperti せつ yang tidak punya rekaman. Kanji yang berdiri sendiri (本), atau yang kata pembawanya memuat kanji
 * belum dipelajari (□前 tanpa 前), cukup bacaannya.
 */
function confusablePrompt(item: Item, srs: Record<string, SrsItem>): ChoiceQuestionL04['prompt'] {
  const carrier = item.carrier
  const familiar = [...(carrier?.jp ?? '')].every(
    (char) => !hasKanji(char) || char === '々' || isKanjiLearned(srs, char),
  )
  if (!carrier || !familiar || carrier.jp === item.jp || !carrier.jp.includes(item.jp))
    return { id: meaningOf(item), jp: kanjiGlyphReading(item) }
  const kana = carrier.kana.split('、')[0] ?? carrier.kana
  return { id: carrier.meaning, jp: carrier.jp.replace(item.jp, '□'), audioText: kana }
}

function learnedFlashKanji(dictionary: Record<string, Item>, srs: Record<string, SrsItem>): Item[] {
  return kanjiOrder(dictionary).filter(
    (item) => (srs[item.id]?.lvl ?? 0) > 0 && Boolean(item.meaning) && isKanjiReleased(item, false),
  )
}

export function kanjiFlashAvailable(
  dictionary: Record<string, Item>,
  srs: Record<string, SrsItem>,
): boolean {
  return learnedFlashKanji(dictionary, srs).length >= FLASH_MIN_WORDS
}

/**
 * Deret soal Kilat 1 menit untuk Kanji yang sudah dipelajari (`lvl > 0`): bergantian pilih arti
 * dan pilih bacaan, tanpa furigana pada soalnya.
 */
export function buildKanjiFlashDeck(
  dictionary: Record<string, Item>,
  srs: Record<string, SrsItem>,
): ChoiceQuestion[] {
  const learned = learnedFlashKanji(dictionary, srs)
  if (learned.length < FLASH_MIN_WORDS) return []
  // Pengecoh cadangan kalau kanji yang dikenal belum cukup: kanji terdekat berikutnya, bukan sembarang kanji N3.
  const spare = kanjiOrder(dictionary)
    .filter((item) => isKanjiReleased(item, false) && !learned.includes(item))
    .slice(0, 6)
  const deck: ChoiceQuestion[] = []
  let round = 0
  while (deck.length < 40) {
    for (const item of shuffle(learned)) {
      if (deck.length >= 80) break
      const id = `kilat-kj-${deck.length}`
      const readMode = (deck.length + round) % 2 === 1
      const glyphRead = kanjiGlyphReading(item)
      if (readMode && glyphRead) {
        // Bacaan kanji lain yang juga bacaan sah kanji ini (子: し dan こ) ikut benar.
        const valid = new Set(kanjiReadingMap([item]).get(item.jp) ?? [])
        const clash = (other: Item) => valid.has(kanjiGlyphReading(other))
        const readDistractors = others(learned, item, 3, kanjiGlyphReading, clash)
        const fill =
          readDistractors.length < 2
            ? others(spare, item, 3, kanjiGlyphReading, clash).filter(
                (r) => r !== glyphRead && !readDistractors.includes(r),
              )
            : []
        const choices = shuffle([glyphRead, ...readDistractors, ...fill].slice(0, 4))
        deck.push({
          id,
          type: 'L04',
          reading: true,
          prompt: { id: meaningOf(item), jp: item.jp },
          choices,
          answer: glyphRead,
          items: [item.id],
        })
      } else {
        const meanDistractors = others(learned, item, 3, meaningOf)
        const fill =
          meanDistractors.length < 2
            ? others(spare, item, 3, meaningOf).filter(
                (m) => m !== meaningOf(item) && !meanDistractors.includes(m),
              )
            : []
        const choices = shuffle([meaningOf(item), ...meanDistractors, ...fill].slice(0, 4))
        deck.push({
          id,
          type: 'L03',
          bare: true,
          prompt: { jp: item.jp, audioText: item.audioText },
          choices,
          answer: meaningOf(item),
          items: [item.id],
        })
      }
    }
    round += 1
  }
  return deck
}
