import {
  isTranslateOrder,
  type ChoiceQuestion,
  type OrderQuestion,
  type TypeQuestion,
} from './content'
import { expandChoonpu, katakanaToHiragana, toKana } from './romaji'

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function normalizeTyped(text: string): string {
  return text
    .normalize('NFKC')
    .replace(/[\s\u3000、,「」『』"“”]+/gu, '')
    .replace(/[。？！?!.]+$/u, '')
}

export function isTypedCorrect(
  question: TypeQuestion,
  typed: string,
  options: { preserveKana?: boolean } = {},
): boolean {
  const fold = (text: string) => {
    const normal = normalizeTyped(text)
    return question.scriptInsensitive ? katakanaToHiragana(normal) : normal
  }
  const answer = fold(
    toKana(typed, { ...options, final: true, katakana: question.script === 'kata' }),
  )
  return question.accept.some((accepted) => {
    const target = fold(accepted)
    if (target === answer) return true
    if (question.scriptInsensitive && target.includes('ー')) {
      return new RegExp(`^${expandChoonpu(escapeRegExp(target))}$`, 'u').test(answer)
    }
    return false
  })
}

export function isChoiceCorrect(question: ChoiceQuestion, choice: string | null): boolean {
  return choice === question.answer
}

const JP_MARKS = /[。、？！\s]/g
const foldWords = (tokens: string[]) => tokens.join(' ').toLowerCase()

export function isOrderCorrect(question: OrderQuestion, tokens: string[]): boolean {
  const options = [question.tokens, ...(question.alternatives ?? [])]
  if (isTranslateOrder(question)) {
    return options.some((option) => foldWords(option) === foldWords(tokens))
  }
  const built = tokens.join('')
  return (
    options.some((option) => option.join('') === built) ||
    (question.alternatives_jp ?? []).some((text) => text.replace(JP_MARKS, '') === built)
  )
}

/** Akhiran か yang bukan kalimat tanya (seruan ことか/ものか/もんか dan kutipan とか). */
const NON_QUESTION_KA = /(?:こと|もの|もん|と)か$/

export function orderAnswerText(question: OrderQuestion): string {
  if (isTranslateOrder(question)) return question.tokens.join(' ')
  const joined = question.tokens.join('')
  if (question.kana || /[。？！]$/.test(joined)) return joined
  const isQuestion =
    !NON_QUESTION_KA.test(joined) &&
    (question.tokens.at(-1) === 'か' || ([...joined].length > 1 && joined.endsWith('か')))
  return `${joined}${isQuestion ? '？' : '。'}`
}
