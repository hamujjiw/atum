import {
  isTranslateOrder,
  type ChoiceQuestion,
  type OrderQuestion,
  type TypeQuestion,
} from './content'
import { katakanaToHiragana, toKana } from './romaji'

export function normalizeTyped(text: string): string {
  return text
    .normalize('NFKC')
    .replace(/[\s\u3000]+/g, '')
    .replace(/[。、？！?!.,]+$/u, '')
}

export function convertTyped(question: TypeQuestion, typed: string): string {
  return toKana(typed, { final: true, katakana: question.script === 'kata' })
}

export function isTypedCorrect(question: TypeQuestion, typed: string): boolean {
  const fold = (text: string) => {
    const normal = normalizeTyped(text)
    return question.scriptInsensitive ? katakanaToHiragana(normal) : normal
  }
  const answer = fold(convertTyped(question, typed))
  return question.accept.some((accepted) => fold(accepted) === answer)
}

export function isChoiceCorrect(question: ChoiceQuestion, choice: string | null): boolean {
  return choice === question.answer
}

const foldWords = (tokens: string[]) => tokens.join(' ').toLowerCase()

export function isOrderCorrect(question: OrderQuestion, tokens: string[]): boolean {
  const options = [question.tokens, ...(question.alternatives ?? [])]
  if (isTranslateOrder(question)) {
    return options.some((option) => foldWords(option) === foldWords(tokens))
  }
  return options.some((option) => option.join('') === tokens.join(''))
}

export function orderAnswerText(question: OrderQuestion): string {
  if (isTranslateOrder(question)) return question.tokens.join(' ')
  if (question.kana) return question.tokens.join('')
  return `${question.tokens.join('')}${question.tokens.at(-1) === 'か' ? '？' : '。'}`
}
