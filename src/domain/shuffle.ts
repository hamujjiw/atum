export function shuffle<T>(list: readonly T[]): T[] {
  const copy = [...list]
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    const temp = copy[i] as T
    copy[i] = copy[j] as T
    copy[j] = temp
  }
  return copy
}

export function sample<T>(list: readonly T[], count: number): T[] {
  return shuffle(list).slice(0, count)
}

export function chunk<T>(list: readonly T[], size: number): T[][] {
  const out: T[][] = []
  for (let i = 0; i < list.length; i += size) out.push(list.slice(i, i + size))
  return out
}

/** Pengacak deterministik dari benih, supaya urutan tetap dalam satu percobaan atau set. */
export function seededRandom(seed: string): () => number {
  let h = 1779033703 ^ seed.length
  for (const char of seed) h = Math.imul(h ^ char.charCodeAt(0), 3432918353)
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507)
    h = Math.imul(h ^ (h >>> 13), 3266489909)
    return ((h ^= h >>> 16) >>> 0) / 4294967296
  }
}

/** Acak urutan pilihan soal pilihan ganda secara deterministik dan perbarui indeks jawabannya. */
export function shuffleIndexedChoices<
  T extends { choices: readonly string[]; answer: number; spoken?: boolean },
>(question: T, random: () => number): T {
  if (question.spoken || question.choices.length < 2 || question.answer < 0) return question
  const order = question.choices.map((_, index) => index)
  for (let i = order.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1))
    ;[order[i], order[j]] = [order[j]!, order[i]!]
  }
  return {
    ...question,
    choices: order.map((index) => question.choices[index]!),
    answer: order.indexOf(question.answer),
  }
}
