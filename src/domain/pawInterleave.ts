import type { Card, Question } from './content'

const MICRO_BATCH_SIZE = 2
const SENTENCE_PUNCT = /[。？！?!]/
const SENTENCE_END = /[.?!。？！]$/

function isWarmupWordQuestion(question: Question, introIds: ReadonlySet<string>): boolean {
  if (question.type === 'L05') return true
  if (question.type !== 'L02' && question.type !== 'L03' && question.type !== 'L04') return false
  if (question.items.length !== 1) return false
  const id = question.items[0]
  if (!id || !introIds.has(id)) return false
  const text =
    question.type === 'L02' ? question.audioText : question.type === 'L03' ? question.prompt.jp : ''
  if (SENTENCE_PUNCT.test(text)) return false
  if (question.type !== 'L04' && SENTENCE_END.test(question.answer)) return false
  return true
}

/**
 * Selingi kartu pengenalan (maks 2 kata/kanji per kelompok kecil) dengan soal pengenalan ringan,
 * lalu tampilkan kartu pola tepat sebelum soal kalimat/pola pertama.
 */
export function buildInterleavedCards(
  cards: readonly Card[],
  questions: readonly Question[],
): ReadonlyMap<number, Card[]> {
  const schedule = new Map<number, Card[]>()
  if (cards.length === 0) return schedule

  const push = (slot: number, batch: Card[]) => {
    if (batch.length === 0) return
    const existing = schedule.get(slot)
    if (existing) existing.push(...batch)
    else schedule.set(slot, [...batch])
  }

  if (questions.length === 0) {
    push(0, [...cards])
    return schedule
  }

  const others: Card[] = []
  const items: Extract<Card, { kind: 'word' | 'kana' }>[] = []
  const patterns: Extract<Card, { kind: 'pattern' }>[] = []
  for (const card of cards) {
    if (card.kind === 'word' || card.kind === 'kana') items.push(card)
    else if (card.kind === 'pattern') patterns.push(card)
    else others.push(card)
  }

  push(0, others)

  const introIds = new Set(items.map((card) => card.itemId))
  const batches: Extract<Card, { kind: 'word' | 'kana' }>[][] = []
  for (let i = 0; i < items.length; i += MICRO_BATCH_SIZE) {
    batches.push(items.slice(i, i + MICRO_BATCH_SIZE))
  }

  let lastSlot = 0
  batches.forEach((batch, batchIndex) => {
    if (batchIndex === 0) {
      push(0, batch)
      return
    }
    const batchIds = new Set(batch.map((card) => card.itemId))
    const firstUse = questions.findIndex((question) =>
      question.items.some((id) => batchIds.has(id)),
    )
    const ideal = batchIndex * MICRO_BATCH_SIZE
    const limit = firstUse >= 0 ? firstUse : ideal
    const slot = Math.max(lastSlot, Math.min(ideal, limit, questions.length - 1))
    push(slot, batch)
    lastSlot = slot
  })

  if (patterns.length > 0) {
    if (items.length === 0) {
      push(0, patterns)
    } else {
      const firstSentence = questions.findIndex(
        (question) => !isWarmupWordQuestion(question, introIds),
      )
      const slot =
        firstSentence >= 0 ? Math.max(lastSlot, Math.min(firstSentence, questions.length - 1)) : 0
      push(slot, patterns)
    }
  }

  return schedule
}
