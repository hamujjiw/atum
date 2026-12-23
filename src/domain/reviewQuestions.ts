import { confusablesOf } from './confusable'
import type { Item, Question } from './content'
import { rankDistractors, scoreItemDistractor } from './jlptDistractors'
import { hiraganaToKatakana } from './romaji'
import { challengeTier, isSentence, sharesTargetVocab } from './sessionVariety'
import { sample, shuffle } from './shuffle'
import type { SrsItem } from './srs'
import { isOneMora } from './voice'
import { exerciseSpelling, learnedKanjiOf } from './exerciseDisplay'

function scriptOf(item: Item): 'hira' | 'kata' {
  return item.id.startsWith('kana:kata:') ? 'kata' : 'hira'
}

const normalized = new Map<string, string>()
const nfkc = (text: string) => {
  let found = normalized.get(text)
  if (found === undefined) {
    found = text.normalize('NFKC')
    normalized.set(text, found)
  }
  return found
}

function pool(items: Item[], target: Item, learned: Set<string>): Item[] {
  const targetJp = nfkc(target.jp)
  const same = items.filter(
    (item) =>
      item.id !== target.id &&
      nfkc(item.jp) !== targetJp &&
      item.type === target.type &&
      (target.type !== 'kana' || scriptOf(item) === scriptOf(target)) &&
      (target.meaning === undefined || item.meaning !== target.meaning) &&
      (target.romaji === undefined || item.romaji !== target.romaji),
  )
  return same.filter((item) => learned.has(item.id))
}

/**
 * Simpanan bersama satu penyusunan ulangan. `quick` melewati pengurutan pengecoh: cukup untuk menghitung soal mana
 * yang bisa dibuat (jumlah ulangan di bar atas), tanpa menyusun pengecoh terbaik untuk ribuan kata.
 */
export interface DistractorCache {
  ranked: Map<string, Item[]>
  pools: Map<string, Item[]>
  quick?: boolean
}

export function distractors(
  items: Item[],
  target: Item,
  learned: Set<string>,
  pick: (item: Item) => string,
  key: (item: Item) => string = pick,
  cache?: DistractorCache,
) {
  const confusable = confusablesOf(target.jp)
    .map((jp) => items.find((item) => item.jp === jp && item.type === 'kana'))
    .filter((item): item is Item => Boolean(item))
  const known = confusable.filter((item) => learned.has(item.id))
  let candidates = cache?.pools.get(target.id)
  if (!candidates) {
    candidates = pool(items, target, learned)
    cache?.pools.set(target.id, candidates)
  }
  const rest = candidates.filter((item) => !known.includes(item))
  const mode = pick(target) === target.jp ? 'jp' : 'meaning'
  // Satu butir ulangan memanggil ini beberapa kali (memeriksa cukup pilihan, lalu membuatnya); urutannya sama.
  const cacheKey = `${target.id}|${mode}`
  let orderedRest = target.type === 'vocab' && !cache?.quick ? cache?.ranked.get(cacheKey) : rest
  if (!orderedRest) {
    orderedRest = rankDistractors(rest, (candidate) => scoreItemDistractor(target, candidate, mode))
    cache?.ranked.set(cacheKey, orderedRest)
  } else if (orderedRest === rest && target.type !== 'vocab') {
    orderedRest = shuffle(rest)
  }
  const seen = new Set([key(target)])
  const chosen: string[] = []
  // Berhenti di pengecoh ketiga: kandidat bisa ribuan kata, dan ejaan tiap kata dihitung ulang.
  for (const list of [sample(known, 2), shuffle(known), orderedRest])
    for (const item of list) {
      if (chosen.length === 3) return chosen
      const value = pick(item)
      if (!value) continue
      const spelling = key(item)
      if (seen.has(spelling)) continue
      seen.add(spelling)
      chosen.push(value)
    }
  return chosen
}

type WordFormat = 'meaning' | 'pick' | 'listen' | 'type'

const readingOf = (item: Item) => item.kana ?? item.audioText ?? item.jp

/**
 * Awal bacaan terpendek yang membedakan kata dari kata lain berarti sama (頼み dan 要望 sama-sama "permintaan"),
 * supaya soal ketik dari arti tidak ambigu. Kosong kalau artinya unik.
 */
function distinguishingStart(item: Item, sameMeaning: readonly Item[]): string | undefined {
  const reading = readingOf(item)
  const others = sameMeaning
    .filter((other) => other.id !== item.id)
    .map(readingOf)
    .filter((other) => other !== reading)
  if (others.length === 0) return undefined
  const chars = [...reading]
  for (let n = 1; n < chars.length; n++) {
    const prefix = chars.slice(0, n).join('')
    if (others.every((other) => !other.startsWith(prefix))) return prefix
  }
  return undefined
}

/** Kata berbentuk sopan yang artinya tidak menyebut sopan: bentuk santainya sama artinya, jadi perlu petunjuk. */
const needsPoliteHint = (item: Item) =>
  /.{2}(?:ます|ました|ません|です|でした)$/.test(readingOf(item)) &&
  !/sopan|hormat|rendah hati|polite|honorific|humble/i.test(item.meaning ?? '')

/** Bentuk soal kata sesuai levelnya: makin hafal, makin banyak bentuk yang menuntut mengingat sendiri. */
function wordFormat(
  item: Item,
  level: number,
  voiced: ((text: string) => boolean) | undefined,
  available: (format: WordFormat) => boolean,
  saved = false,
): WordFormat | undefined {
  const katakana = hiraganaToKatakana(item.jp) === item.jp
  const mixedKana = /[ァ-ヶー]/.test(item.jp) && /[ぁ-ゖ]/.test(item.jp)
  const listen = Boolean(voiced?.(item.audioText)) && !isOneMora(item.audioText)
  const options: WordFormat[] =
    level <= 1
      ? ['meaning']
      : level === 2
        ? ['meaning', 'pick', ...(listen ? (['listen'] as const) : [])]
        : [
            'pick',
            ...(listen ? (['listen'] as const) : []),
            ...(katakana || mixedKana ? [] : (['type'] as const)),
          ]
  const usable = options.filter(available)
  if (usable.length > 0) return usable[Math.floor(Math.random() * usable.length)]
  // Kata yang disimpan langsung (Latsol/surat) tetap bisa diulang lewat ketik saat pengecoh belum cukup.
  return saved && item.meaning ? 'type' : undefined
}

/**
 * Pola kalimat tidak bisa ditanyakan seperti kata ("Apa artinya Nがほしいです?"), jadi diulang lewat soal kalimat
 * dari pelajaran yang memuat pola itu.
 */
function patternQuestion(
  id: string,
  srs: Record<string, SrsItem>,
  pool: Question[],
  used: Set<Question>,
  voiced?: (text: string) => boolean,
): Question[] {
  const candidates = shuffle(
    pool.filter(
      (question) =>
        question.items.includes(id) &&
        isSentence(question) &&
        !question.bare &&
        !used.has(question) &&
        question.items.every((other) => srs[other]) &&
        question.type !== 'L05' &&
        question.type !== 'L08' &&
        (question.type !== 'L02' || !voiced || voiced(question.audioText)),
    ),
  )
  // Eskalasi pola sesuai level SRS: level tinggi mendahulukan rumpang/susun (L09/L06) di atas pilihan pasif.
  const level = srs[id]?.lvl ?? 1
  if (level >= 3) {
    candidates.sort((a, b) => challengeTier(b) - challengeTier(a))
  } else if (level <= 1) {
    candidates.sort((a, b) => challengeTier(a) - challengeTier(b))
  }
  const found = candidates[0]
  if (!found) return []
  used.add(found)
  return [{ ...found, id: `r-${id}` }]
}

export function buildReviewQuestions(
  itemIds: string[],
  srs: Record<string, SrsItem>,
  dictionary: Record<string, Item>,
  voiced?: (text: string) => boolean,
  pool: Question[] = [],
  fallbackIds: readonly string[] = [],
  quick = false,
): Question[] {
  const learned = new Set([...Object.keys(srs), ...fallbackIds])
  const items = Object.values(dictionary).filter((item) => learned.has(item.id))
  const used = new Set<Question>()
  const kanji = learnedKanjiOf(srs)
  const cache: DistractorCache = { ranked: new Map(), pools: new Map(), quick }
  let byMeaning: Map<string, Item[]> | undefined
  const sameMeaning = (meaning: string): Item[] => {
    if (!byMeaning) {
      byMeaning = new Map()
      for (const entry of Object.values(dictionary)) {
        if (entry.type !== 'vocab' || !entry.meaning) continue
        const list = byMeaning.get(entry.meaning)
        if (list) list.push(entry)
        else byMeaning.set(entry.meaning, [entry])
      }
    }
    return byMeaning.get(meaning) ?? []
  }

  const questions = itemIds.flatMap((id): Question[] => {
    const item = dictionary[id]
    if (!item || !srs[id]) return []
    if (item.type === 'pattern') return patternQuestion(id, srs, pool, used, voiced)
    const level = srs[id]?.lvl ?? 1
    const qid = `r-${id}`
    const choices = (pick: (other: Item) => string) =>
      distractors(
        items,
        item,
        learned,
        pick,
        (other) => {
          const value = pick(other)
          return other.type === 'vocab' && value === other.jp
            ? exerciseSpelling(other.jp, other.kana ?? other.audioText, kanji)
            : value
        },
        cache,
      )
    const enough = (pick: (other: Item) => string) => choices(pick).length === 3

    if (item.type === 'kana') {
      const romaji = item.romaji ?? ''
      if (
        level <= 2 &&
        enough((other) => other.romaji ?? '') &&
        (Math.random() < 0.6 || !enough((other) => other.jp))
      ) {
        return [
          {
            id: qid,
            type: 'L01',
            prompt: { jp: item.jp },
            choices: shuffle([romaji, ...choices((other) => other.romaji ?? '')]),
            answer: romaji,
            items: [id],
          },
        ]
      }
      return [
        {
          id: qid,
          type: 'L04',
          prompt: { id: romaji },
          choices: shuffle([item.jp, ...choices((other) => other.jp)]),
          answer: item.jp,
          items: [id],
        },
      ]
    }

    const meaning = item.meaning ?? ''
    if (
      item.type === 'kanji' &&
      level >= 3 &&
      enough((other) => other.jp) &&
      (Math.random() < 0.5 || !enough((other) => other.meaning ?? ''))
    ) {
      return [
        {
          id: qid,
          type: 'L04',
          prompt: { id: meaning },
          choices: shuffle([item.jp, ...choices((other) => other.jp)]),
          answer: item.jp,
          items: [id],
        },
      ]
    }

    const format =
      item.type === 'vocab'
        ? wordFormat(
            item,
            level,
            voiced,
            (format) =>
              format === 'type' ||
              enough((other) => (format === 'meaning' ? (other.meaning ?? '') : other.jp)),
            Boolean(srs[id]?.savedFrom),
          )
        : 'meaning'
    if (!format) return []
    if (format === 'pick' || format === 'listen') {
      const options = shuffle([item.jp, ...choices((other) => other.jp)])
      return [
        format === 'pick'
          ? {
              id: qid,
              type: 'L04',
              prompt: { id: meaning },
              choices: options,
              answer: item.jp,
              items: [id],
            }
          : {
              id: qid,
              type: 'L02',
              audioText: item.audioText,
              choices: options,
              answer: item.jp,
              items: [id],
            },
      ]
    }

    if (format === 'type') {
      const accept = [
        ...new Set(
          [item.jp, item.audioText, item.kana, item.kanji].filter((text): text is string =>
            Boolean(text),
          ),
        ),
      ]
      const startsWith = distinguishingStart(item, sameMeaning(meaning))
      return [
        {
          id: qid,
          type: 'L07',
          prompt: {
            id: meaning,
            ...(startsWith && { startsWith }),
            ...(needsPoliteHint(item) && { polite: true }),
          },
          // Kata berkanji diketik dengan bacaannya, sambil tetap menerima bentuk kanji dan kana setara.
          accept,
          scriptInsensitive: true,
          items: [id],
        },
      ]
    }

    return [
      {
        id: qid,
        type: 'L03',
        prompt: { jp: item.jp, audioText: item.audioText },
        choices: shuffle([meaning, ...choices((other) => other.meaning ?? '')]),
        answer: meaning,
        items: [id],
      },
    ]
  })
  const valid = questions.filter(
    (question) =>
      question.items.some((id) => dictionary[id]?.type === 'pattern') ||
      !('choices' in question) ||
      (question.choices.length === 4 && new Set(question.choices).size === 4),
  )
  // Hindari tipe soal identik dan target kata berurutan di sesi ulangan.
  const remaining = [...valid]
  const ordered: Question[] = []
  while (remaining.length > 0) {
    const last = ordered.at(-1)
    let best = 0
    if (last) {
      const both = remaining.findIndex(
        (candidate) => candidate.type !== last.type && !sharesTargetVocab(candidate, last),
      )
      const diffVocab = remaining.findIndex((candidate) => !sharesTargetVocab(candidate, last))
      const diffType = remaining.findIndex((candidate) => candidate.type !== last.type)
      best = both >= 0 ? both : diffVocab >= 0 ? diffVocab : diffType >= 0 ? diffType : 0
    }
    const [picked] = remaining.splice(best, 1)
    if (picked) ordered.push(picked)
  }
  return ordered
}
