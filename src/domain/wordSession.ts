import type { ChoiceQuestionL02, ChoiceQuestionL10, Item, MatchQuestion, Question } from './content'
import {
  centralChoice,
  confusableWordDisplay,
  findConfusableWordClusters,
  findConfusableWordPairs,
  kanaVariants,
  orderConfusableTargets,
  rememberConfusableTargets,
  soundKey,
  type ConfusableWordPair,
} from './confusable'
import { distinctValues, pickDistractors, sameKindFirst } from './distractorPick'
import { hasKanji } from './hints'
import { MATCH_PAIRS, pickMatchItems } from './matchPairs'
import { sharesSense } from './meaningOverlap'
import { sample, shuffle } from './shuffle'
import type { SrsItem } from './srs'

/** Kata baru per sesi "Pelajari kata". */
const WORD_BATCH = 3
const PRACTICE_SIZE = 8
const CONFUSABLE_SIZE = 10

let counter = 0
const nextId = () => `kt${(counter += 1)}`

export function nextWordsToLearn(order: Item[], progress: Record<string, SrsItem>): Item[] {
  return order.filter((item) => !progress[item.id]).slice(0, WORD_BATCH)
}

const meaningOf = (item: Item) => item.meaning ?? ''
const wordOf = (item: Item) => item.jp

/**
 * Pengecoh dari kata lain yang emoji dan artinya berbeda, supaya soal tidak punya dua jawaban (kata yang artinya
 * berbagi makna, seperti "pagi" dan "pagi (a.m.)", juga ikut benar). Kata sejenis didahulukan (kata kerja dengan kata
 * kerja), dan kurung di arti tidak boleh hanya ada di jawaban.
 */
function others(pool: Item[], answer: Item, count: number, key: (item: Item) => string) {
  const kind = (item: Item) => item.wordClass ?? 'noun'
  const candidates = sameKindFirst(pool, kind, kind(answer)).filter(
    (item) =>
      // Kata yang tulisannya sama (とまる "berhenti" dan とまる "menginap") tidak bisa dibedakan tanpa kalimat.
      item.id !== answer.id &&
      item.jp !== answer.jp &&
      !(answer.emoji && item.emoji === answer.emoji) &&
      !sharesSense(meaningOf(item), meaningOf(answer)),
  )
  return pickDistractors(key(answer), distinctValues(candidates.map(key), key(answer)), count)
}

function card(
  word: Item,
  face: ChoiceQuestionL10['face'],
  pool: Item[],
  count: number,
  fresh = false,
): ChoiceQuestionL10 {
  // Kata tanpa gambar tidak bisa ditebak dari gambarnya, jadi ditanya lewat katanya.
  const shown = face === 'emoji' && !word.emoji ? 'word' : face
  const key = shown === 'emoji' ? wordOf : meaningOf
  return {
    id: nextId(),
    type: 'L10',
    face: shown,
    ...(fresh ? { fresh: true } : {}),
    choices: [key(word), ...others(pool, word, count, key)],
    answer: key(word),
    items: [word.id],
  }
}

function match(words: Item[]): MatchQuestion {
  return {
    id: nextId(),
    type: 'L05',
    pairs: words.map((item) => [item.jp, meaningOf(item)]),
    items: words.map((item) => item.id),
  }
}

interface WordPlan {
  questions: Question[]
  freshIds: string[]
}

/**
 * Kata kurikulum yang sudah dipelajari, satu perwakilan per bunyi (`soundKey`) agar kata lama dan kata Paw
 * yang bacaannya sama (mis. いいえ atau きた) tidak muncul berulang di sesi Kata mirip yang sama.
 */
function learnedConfusableWords(progress: Record<string, SrsItem>, words: readonly Item[]): Item[] {
  const bySound = new Map<string, Item>()
  for (const item of words) {
    if (item.type !== 'vocab' || !progress[item.id]) continue
    const display = confusableWordDisplay(item)
    if (!display) continue
    const key = soundKey(display)
    const prev = bySound.get(key)
    if (!prev) {
      bySound.set(key, item)
      continue
    }
    const prevSrs = progress[prev.id]
    const nextSrs = progress[item.id]
    const nextBetter =
      (nextSrs?.lvl ?? 0) < (prevSrs?.lvl ?? 0) ||
      ((nextSrs?.lvl ?? 0) === (prevSrs?.lvl ?? 0) && (nextSrs?.last ?? 0) < (prevSrs?.last ?? 0))
    if (nextBetter) bySound.set(key, item)
  }
  return [...bySound.values()]
}

/** Pasangan kata kurikulum yang sudah dipelajari dan kananya hanya beda satu ciri. */
export function wordConfusablePairs(
  progress: Record<string, SrsItem>,
  words: readonly Item[],
): ConfusableWordPair[] {
  return findConfusableWordPairs(learnedConfusableWords(progress, words))
}

/** Pilihan soal Kata mirip dari gugus 1 huruf kana yang seluruh anggotanya kata nyata yang sudah dipelajari. */
function clusterConfusableChoices(
  item: Item,
  clusters: readonly Item[][],
): { answer: string; set: string[] } | null {
  const answer = confusableWordDisplay(item)
  if (!answer) return null
  const answerKey = soundKey(answer)
  for (const cluster of shuffle(clusters)) {
    const mates = shuffle(
      cluster
        .filter((mate) => mate.id !== item.id)
        .map((mate) => confusableWordDisplay(mate))
        .filter((text) => Boolean(text) && soundKey(text) !== answerKey),
    )
    const uniqueMates: string[] = []
    const seenKeys = new Set([answerKey])
    for (const text of mates) {
      const key = soundKey(text)
      if (seenKeys.has(key)) continue
      seenKeys.add(key)
      uniqueMates.push(text)
    }
    if (uniqueMates.length < 2) continue
    // Coba 4 pilihan dulu (3 pengecoh nyata), lalu 3 pilihan (2 pengecoh nyata), tetap hindari centralChoice.
    for (const take of [3, 2]) {
      if (uniqueMates.length < take) continue
      const limit = Math.min(uniqueMates.length, 6)
      for (let start = 0; start <= limit - take; start += 1) {
        const set = [answer, ...uniqueMates.slice(start, start + take)]
        if (!centralChoice(answer, set)) return { answer, set }
      }
    }
  }
  return null
}

export function wordConfusableAvailable(
  progress: Record<string, SrsItem>,
  words: readonly Item[],
): boolean {
  const learned = learnedConfusableWords(progress, words)
  // Sama dengan penyusun sesinya: berhenti pada pasangan/gugus pertama yang valid menjadi soal 3+ pilihan.
  for (const { a, b } of findConfusableWordPairs(learned)) {
    if (confusableChoices(a, [b]) || confusableChoices(b, [a])) return true
  }
  for (const cluster of findConfusableWordClusters(learned)) {
    for (const item of cluster) {
      if (clusterConfusableChoices(item, [cluster])) return true
    }
  }
  return false
}

/**
 * Pilihan soal Kata mirip: kata jawaban, satu pasangan aslinya, dan bentuk lain masing-masing yang beda satu ciri
 * bunyi (こと, コート, ごと, コード). Dibangun dari pasangan, bukan dari jawaban saja, supaya jawaban tidak ketahuan
 * sebagai pusat semua pilihan; bunyi yang sama (こうと dan コート) tidak dipakai dua kali. Kata berkanji (天気, 電気)
 * ditampilkan dalam kana. Tanpa tiga pilihan yang aman, soal dilewati.
 */
function confusableChoices(item: Item, mates: Item[]): { answer: string; set: string[] } | null {
  for (const mate of shuffle(mates)) {
    const written = hasKanji(item.jp) || hasKanji(mate.jp)
    const shown = (word: Item) => (written ? word.kana || word.audioText : word.jp)
    const answer = shown(item)
    const partner = shown(mate)
    if (soundKey(answer) === soundKey(partner)) continue
    // Semua kombinasi bentuk lain dicoba (acak), bukan hanya satu tarikan: ばん + パーン bisa membocorkan パン, tapi
    // はあん + パーン tidak.
    const fromAnswer = [...shuffle(kanaVariants(answer)), null]
    const fromPartner = [...shuffle(kanaVariants(partner)), null]
    for (const left of fromAnswer)
      for (const right of fromPartner) {
        const set = [answer, partner, ...(left ? [left] : []), ...(right ? [right] : [])]
        if (set.length < 3 || new Set(set.map(soundKey)).size !== set.length) continue
        if (!centralChoice(answer, set)) return { answer, set }
      }
  }
  return null
}

/**
 * Sesi Kata mirip: putar suara satu kata lalu pilih kata yang benar dari pasangan atau gugus miripnya.
 * Mengutamakan pasangan satu ciri bunyi (vokal panjang, っ, tenten/maru, ゃゅょ) lalu melengkapi variasi
 * dari gugus pasangan minimal 1 huruf kana yang semuanya kata nyata yang sudah dipelajari.
 * Tanpa pasangan/gugus yang sudah dipelajari, mengembalikan daftar kosong (tidak pernah mengisi pengecoh acak).
 */
export function planWordConfusableSession(
  progress: Record<string, SrsItem>,
  words: readonly Item[],
): WordPlan {
  const learned = learnedConfusableWords(progress, words)
  const pairs = findConfusableWordPairs(learned)
  const clusters = findConfusableWordClusters(learned)
  if (pairs.length === 0 && clusters.length === 0) return { questions: [], freshIds: [] }

  type Entry = { item: Item; mates: Item[]; clusters: Item[][] }
  const entriesById = new Map<string, Entry>()
  const ensure = (item: Item) => {
    let entry = entriesById.get(item.id)
    if (!entry) {
      entry = { item, mates: [], clusters: [] }
      entriesById.set(item.id, entry)
    }
    return entry
  }
  for (const { a, b } of pairs) {
    const left = ensure(a)
    if (!left.mates.some((mate) => mate.id === b.id)) left.mates.push(b)
    const right = ensure(b)
    if (!right.mates.some((mate) => mate.id === a.id)) right.mates.push(a)
  }
  for (const cluster of clusters) {
    for (const item of cluster) ensure(item).clusters.push(cluster)
  }

  const allEntries = [...entriesById.values()]
  const ordered = orderConfusableTargets(
    'word',
    allEntries,
    progress,
    CONFUSABLE_SIZE,
    (entry) => entry.item.id,
  )

  const makeQuestion = (entry: Entry, strictOnly = false): ChoiceQuestionL02 | null => {
    const choices =
      entry.mates.length > 0
        ? (confusableChoices(entry.item, entry.mates) ??
          (strictOnly ? null : clusterConfusableChoices(entry.item, entry.clusters)))
        : strictOnly
          ? null
          : clusterConfusableChoices(entry.item, entry.clusters)
    if (!choices) return null
    return {
      id: nextId(),
      type: 'L02',
      audioText: entry.item.audioText || entry.item.kana || entry.item.jp,
      choices: shuffle(choices.set),
      answer: choices.answer,
      items: [entry.item.id],
    }
  }

  const questions: ChoiceQuestionL02[] = []
  const usedIds = new Set<string>()
  let hasLeadStrict = false
  // Utamakan satu soal dari pasangan ketat 1 ciri bunyi di awal bila tersedia, lalu campur sisanya
  // mengikuti urutan rotasi agar setiap sesi terasa beragam dan tetap menonjolkan kontras bunyi inti.
  for (const entry of ordered) {
    if (entry.mates.length === 0) continue
    const first = makeQuestion(entry, true)
    if (first) {
      questions.push(first)
      usedIds.add(entry.item.id)
      hasLeadStrict = true
      break
    }
  }

  for (const entry of ordered) {
    if (questions.length >= CONFUSABLE_SIZE) break
    if (usedIds.has(entry.item.id)) continue
    const question = makeQuestion(entry)
    if (!question) continue
    questions.push(question)
    usedIds.add(entry.item.id)
  }

  const finalQuestions =
    questions.length > 1 && hasLeadStrict
      ? [questions[0]!, ...shuffle(questions.slice(1))]
      : questions
  rememberConfusableTargets(
    'word',
    finalQuestions.flatMap((q) => q.items),
    allEntries.length,
    CONFUSABLE_SIZE,
  )
  return { questions: finalQuestions, freshIds: [] }
}

/**
 * Sesi tab Kata. Belajar: 3 kata baru dikenalkan lewat kartu bergambar, lalu ditebak dari emojinya, dipasangkan
 * bersama kata lama, dan ditebak lagi tanpa gambar. Latihan: kata yang paling lemah, bergantian tebak arti dan
 * tebak kata dari emoji. Progresnya terpisah dari pelajaran.
 */
export function planWordSession(
  mode: 'learn' | 'practice',
  progress: Record<string, SrsItem>,
  order: Item[],
): WordPlan {
  const learned = order.filter((item) => progress[item.id])
  // Kalau kata yang dikenal belum cukup, pengecoh diambil dari kata terdekat di urutan belajar.
  const poolOf = (list: Item[]) =>
    list.length >= 6 ? list : [...list, ...order.filter((item) => !list.includes(item))].slice(0, 8)

  if (mode === 'learn') {
    const fresh = nextWordsToLearn(order, progress)
    const warm = sample(learned, 2)
    const pool = poolOf([...fresh, ...learned])
    const questions: Question[] = [
      ...fresh.map((word) => card(word, 'both', pool, 2, true)),
      ...fresh.map((word) => card(word, 'emoji', pool, 2)),
      ...warm.map((word) => card(word, 'word', pool, 3)),
    ]
    const matchSet = pickMatchItems(
      [...fresh, ...warm],
      [...fresh, ...learned],
      (item) => ({ id: item.id, left: item.jp, right: meaningOf(item) }),
      MATCH_PAIRS,
    )
    if (matchSet.length >= 3) questions.push(match(matchSet))
    questions.push(...shuffle(fresh).map((word) => card(word, 'word', pool, 3)))
    return { questions, freshIds: fresh.map((item) => item.id) }
  }

  const weakest = [...learned]
    .sort((a, b) => {
      const left = progress[a.id]
      const right = progress[b.id]
      return (left?.lvl ?? 0) - (right?.lvl ?? 0) || (right?.ng ?? 0) - (left?.ng ?? 0)
    })
    .slice(0, PRACTICE_SIZE)
  const pool = poolOf(learned)
  const questions: Question[] = shuffle(weakest).map((word, index) =>
    card(word, index % 2 === 0 ? 'word' : 'emoji', pool, 3),
  )
  const practiceMatch = pickMatchItems(
    sample(weakest, MATCH_PAIRS),
    learned,
    (item) => ({ id: item.id, left: item.jp, right: meaningOf(item) }),
    MATCH_PAIRS,
  )
  if (practiceMatch.length >= 4) questions.splice(4, 0, match(practiceMatch))
  return { questions, freshIds: [] }
}
