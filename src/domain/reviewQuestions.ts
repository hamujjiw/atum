import { confusablesOf } from './confusable'
import type { Item, Question } from './content'
import { hiraganaToKatakana } from './romaji'
import { isSentence } from './sessionVariety'
import { sample, shuffle } from './shuffle'
import type { SrsItem } from './srs'
import { isOneMora } from './voice'
import { exerciseSpelling, learnedKanjiOf } from './exerciseDisplay'

function scriptOf(item: Item): 'hira' | 'kata' {
  return item.id.startsWith('kana:kata:') ? 'kata' : 'hira'
}

function pool(items: Item[], target: Item, learned: Set<string>): Item[] {
  const same = items.filter(
    (item) =>
      item.id !== target.id &&
      item.jp.normalize('NFKC') !== target.jp.normalize('NFKC') &&
      item.type === target.type &&
      (target.type !== 'kana' || scriptOf(item) === scriptOf(target)) &&
      (target.meaning === undefined || item.meaning !== target.meaning) &&
      (target.romaji === undefined || item.romaji !== target.romaji),
  )
  return same.filter((item) => learned.has(item.id))
}

export function distractors(
  items: Item[],
  target: Item,
  learned: Set<string>,
  pick: (item: Item) => string,
  key: (item: Item) => string = pick,
) {
  const confusable = confusablesOf(target.jp)
    .map((jp) => items.find((item) => item.jp === jp && item.type === 'kana'))
    .filter((item): item is Item => Boolean(item))
  const known = confusable.filter((item) => learned.has(item.id))
  const rest = pool(items, target, learned).filter((item) => !known.includes(item))
  const chosen = [...sample(known, 2), ...shuffle([...known, ...rest])]
  const seen = new Set([key(target)])
  return chosen
    .filter((item) => {
      const spelling = key(item)
      if (!pick(item) || seen.has(spelling)) return false
      seen.add(spelling)
      return true
    })
    .slice(0, 3)
    .map(pick)
}

type WordFormat = 'meaning' | 'pick' | 'listen' | 'type'

/** Bentuk soal kata sesuai levelnya: makin hafal, makin banyak bentuk yang menuntut mengingat sendiri. */
function wordFormat(
  item: Item,
  level: number,
  voiced: ((text: string) => boolean) | undefined,
  available: (format: WordFormat) => boolean,
): WordFormat | undefined {
  const katakana = hiraganaToKatakana(item.jp) === item.jp
  const listen = Boolean(voiced?.(item.audioText)) && !isOneMora(item.audioText)
  const options: WordFormat[] =
    level <= 1
      ? ['meaning']
      : level === 2
        ? ['meaning', 'pick', ...(listen ? (['listen'] as const) : [])]
        : [
            'pick',
            ...(listen ? (['listen'] as const) : []),
            ...(katakana ? [] : (['type'] as const)),
          ]
  const usable = options.filter(available)
  return usable[Math.floor(Math.random() * usable.length)]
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
): Question[] {
  const learned = new Set([...Object.keys(srs), ...fallbackIds])
  const items = Object.values(dictionary).filter((item) => learned.has(item.id))
  const used = new Set<Question>()
  const kanji = learnedKanjiOf(srs)

  const questions = itemIds.flatMap((id): Question[] => {
    const item = dictionary[id]
    if (!item || !srs[id]) return []
    if (item.type === 'pattern') return patternQuestion(id, srs, pool, used, voiced)
    const level = srs[id]?.lvl ?? 1
    const qid = `r-${id}`
    const choices = (pick: (other: Item) => string) =>
      distractors(items, item, learned, pick, (other) => {
        const value = pick(other)
        return other.type === 'vocab' && value === other.jp
          ? exerciseSpelling(other.jp, other.kana ?? other.audioText, kanji)
          : value
      })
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
      return [
        {
          id: qid,
          type: 'L07',
          prompt: { id: meaning },
          // Kata berkanji diketik dengan bacaannya.
          accept: item.jp === item.audioText ? [item.jp] : [item.jp, item.audioText],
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
  return questions.filter(
    (question) =>
      question.items.some((id) => dictionary[id]?.type === 'pattern') ||
      !('choices' in question) ||
      (question.choices.length === 4 && new Set(question.choices).size === 4),
  )
}
