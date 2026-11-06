import { confusablesOf } from './confusable'
import type { Item, Question } from './content'
import { hiraganaToKatakana } from './romaji'
import { isSentence } from './sessionVariety'
import { sample, shuffle } from './shuffle'
import type { SrsItem } from './srs'
import { isOneMora } from './voice'

function scriptOf(item: Item): 'hira' | 'kata' {
  return item.id.startsWith('kana:kata:') ? 'kata' : 'hira'
}

function pool(items: Item[], target: Item, learned: Set<string>): Item[] {
  const same = items.filter(
    (item) =>
      item.id !== target.id &&
      item.type === target.type &&
      (target.type !== 'kana' || scriptOf(item) === scriptOf(target)) &&
      (target.meaning === undefined || item.meaning !== target.meaning) &&
      (target.romaji === undefined || item.romaji !== target.romaji),
  )
  const known = same.filter((item) => learned.has(item.id))
  return known.length >= 3 ? known : same
}

export function distractors(
  items: Item[],
  target: Item,
  learned: Set<string>,
  pick: (item: Item) => string,
) {
  const confusable = confusablesOf(target.jp)
    .map((jp) => items.find((item) => item.jp === jp && item.type === 'kana'))
    .filter((item): item is Item => Boolean(item))
  const known = confusable.filter((item) => learned.has(item.id))
  const rest = pool(items, target, learned).filter((item) => !known.includes(item))
  const chosen = [...sample(known, 2), ...sample(rest, 3)].slice(0, 3)
  return Array.from(new Set(chosen.map(pick))).filter((value) => value !== pick(target))
}

type WordFormat = 'meaning' | 'pick' | 'listen' | 'type'

/** Bentuk soal kata sesuai levelnya: makin hafal, makin banyak bentuk yang menuntut mengingat sendiri. */
function wordFormat(item: Item, level: number, voiced?: (text: string) => boolean): WordFormat {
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
  return options[Math.floor(Math.random() * options.length)] ?? 'meaning'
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
        question.type !== 'L05' &&
        question.type !== 'L08' &&
        (question.type !== 'L02' || !voiced || voiced(question.audioText)),
    ),
  )
  // Kalimat yang semua butirnya sudah dikenal didahulukan; kalau tidak ada, kalimat lain dari pelajaran pola itu.
  const found =
    candidates.find((question) => question.items.every((other) => srs[other])) ?? candidates[0]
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
): Question[] {
  const items = Object.values(dictionary)
  const learned = new Set(Object.keys(srs))
  const used = new Set<Question>()

  return itemIds.flatMap((id): Question[] => {
    const item = dictionary[id]
    if (!item) return []
    if (item.type === 'pattern') return patternQuestion(id, srs, pool, used, voiced)
    const level = srs[id]?.lvl ?? 1
    const qid = `r-${id}`

    if (item.type === 'kana') {
      const romaji = item.romaji ?? ''
      if (level <= 2 && Math.random() < 0.6) {
        return [
          {
            id: qid,
            type: 'L01',
            prompt: { jp: item.jp },
            choices: shuffle([
              romaji,
              ...distractors(items, item, learned, (other) => other.romaji ?? ''),
            ]),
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
          choices: shuffle([item.jp, ...distractors(items, item, learned, (other) => other.jp)]),
          answer: item.jp,
          items: [id],
        },
      ]
    }

    const meaning = item.meaning ?? ''
    if (item.type === 'kanji' && level >= 3 && Math.random() < 0.5) {
      return [
        {
          id: qid,
          type: 'L04',
          prompt: { id: meaning },
          choices: shuffle([item.jp, ...distractors(items, item, learned, (other) => other.jp)]),
          answer: item.jp,
          items: [id],
        },
      ]
    }

    const format = item.type === 'vocab' ? wordFormat(item, level, voiced) : 'meaning'
    if (format === 'pick' || format === 'listen') {
      const choices = shuffle([item.jp, ...distractors(items, item, learned, (other) => other.jp)])
      return [
        format === 'pick'
          ? { id: qid, type: 'L04', prompt: { id: meaning }, choices, answer: item.jp, items: [id] }
          : {
              id: qid,
              type: 'L02',
              audioText: item.audioText,
              choices,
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
        choices: shuffle([
          meaning,
          ...distractors(items, item, learned, (other) => other.meaning ?? ''),
        ]),
        answer: meaning,
        items: [id],
      },
    ]
  })
}
