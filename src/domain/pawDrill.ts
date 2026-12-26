import type { Question } from './content'

type Text = { id: string; en: string }

/** Soal tambahan buatan generator sesi: isinya sudah lengkap, jadi tidak bergantung pada bentuk kalimat tiap Paw. */
export type PawDrill = {
  key: string
  kind: 'drill'
  type: 'L02' | 'L03' | 'L04' | 'L06' | 'L09'
  words: string[]
  /** Kunci pola kalimat yang dilatih drill (dipakai L06/L04 susunan generator sesi). */
  trains?: string
  jp?: string
  meaning?: Text
  choices?: (string | Text)[]
  answer?: number
  tokens?: string[]
  distractors?: string[]
  /** Soal susun arti dari kalimat Jepang (`jp`): ubin pengecoh berbahasa Indonesia atau Inggris. */
  decoys?: Text[]
  alternatives?: string[][]
  before?: string
  after?: string
}

/** Satu sesi langkah Paw: kartu yang dikenalkan dan kunci soalnya, berurutan. */
export type PawSession<CardType> = { cards: CardType[]; exercises: string[] }

/** Sesi satu langkah; langkah tanpa daftar sesi dimainkan sebagai satu sesi. */
export function stepSessions<CardType>(step: {
  cards: CardType[]
  exercises: { key: string }[]
  sessions?: PawSession<CardType>[]
}): PawSession<CardType>[] {
  return step.sessions ?? [{ cards: step.cards, exercises: step.exercises.map(({ key }) => key) }]
}

/** Soal pemutar untuk tiap sesi langkah, diambil dari soal langkah sesuai kunci. */
export function sessionQuestions<T extends { id: string }>(questions: T[], keys: string[]): T[] {
  const byId = new Map(questions.map((question) => [question.id, question]))
  return keys.map((key) => byId.get(key)!)
}

/** Ubin soal susun arti: kata-kata arti kalimat tanpa tanda baca akhir. */
export const meaningTiles = (meaning: string) =>
  meaning
    .replace(/[.!?]+$/, '')
    .split(/\s+/)
    .filter(Boolean)

export function drillQuestion(
  drill: PawDrill,
  local: (text: Text) => string,
  items: string[],
  paw: number,
): Question {
  const choices = (drill.choices ?? []).map((choice) =>
    typeof choice === 'string' ? choice : local(choice),
  )
  const answer = choices[drill.answer ?? 0]!
  const base = { id: drill.key, items, trains: { paw, key: drill.trains } }
  const meaning = drill.meaning ? local(drill.meaning) : ''
  switch (drill.type) {
    case 'L02':
      return {
        ...base,
        type: 'L02',
        audioText: drill.jp!,
        choices,
        answer,
        ...(meaning && { meaning }),
      }
    case 'L03':
      return { ...base, type: 'L03', prompt: { jp: drill.jp! }, choices, answer }
    case 'L04':
      return { ...base, type: 'L04', prompt: { id: meaning }, choices, answer }
    case 'L06':
      if (drill.jp)
        return {
          ...base,
          type: 'L06',
          prompt: { jp: drill.jp, audioText: drill.jp },
          tokens: meaningTiles(meaning),
          ...(drill.decoys && { distractors: drill.decoys.map(local) }),
        }
      return {
        ...base,
        type: 'L06',
        prompt: { id: meaning },
        tokens: drill.tokens!,
        ...(drill.distractors && { distractors: drill.distractors }),
        ...(drill.alternatives && { alternatives: drill.alternatives }),
      }
    case 'L09':
      return {
        ...base,
        type: 'L09',
        prompt: { before: drill.before!, after: drill.after!, id: meaning },
        choices,
        answer,
      }
  }
}
