import { choiceReason, orderHint, typedHint, type AnswerHint } from '@/domain/answerHint'
import {
  isChoiceQuestion,
  isTranslateOrder,
  type PatternRef,
  type Question,
} from '@/domain/content'
import { isJapaneseChoice } from '@/domain/exerciseAudio'
import { tokenize } from '@/domain/hints'
import { katakanaToHiragana } from '@/domain/romaji'
import { displayGlossary } from '@/services/local/contentService'

const MARKS = /[\s、。,.！？!?「」『』"“”]/gu
const bare = (text: string) => katakanaToHiragana(text.replace(MARKS, ''))

/** Kata sebuah kalimat beserta bacaannya, dipotong sama seperti kartu jawaban benar menampilkannya. */
const wordsOf = (text: string) =>
  tokenize(text, displayGlossary).map((segment) => ({
    text: segment.text,
    kana: bare(segment.gloss?.kana ?? segment.text),
  }))

/** Petunjuk soal pilih dan soal susun Paw yang dijawab salah. */
export function questionHint(
  question: Question,
  choice: string | null,
  order: string[],
): AnswerHint | undefined {
  const { trains } = question
  if (!trains) return undefined
  if (question.type === 'L06')
    return isTranslateOrder(question)
      ? undefined
      : orderHint([question.tokens, ...(question.alternatives ?? [])], order, trains)
  if (!isChoiceQuestion(question) || choice === null || !isJapaneseChoice(question.answer))
    return undefined
  const reason =
    question.type === 'L09'
      ? choiceReason(
          [question.answer],
          choice,
          trains,
          question.prompt.before,
          question.prompt.after,
        )
      : choiceReason(
          wordsOf(question.answer).map(({ text }) => text),
          choice,
          trains,
        )
  return reason && { marked: new Set(), reason }
}

/** Petunjuk soal ketik: jawaban dibandingkan dengan contohnya dalam bacaan, jadi kanji atau kana sama saja. */
export function typedAnswerHint(example: string, value: string, trains: PatternRef) {
  const given = wordsOf(value)
    .map(({ kana }) => kana)
    .join('')
  return typedHint(wordsOf(example), given, trains)
}
