import type { PatternNoteRef, Question } from '@/domain/content'
import {
  pawLine,
  pawRoleWord,
  pawWordId,
  pawWords,
  type PawGrade,
  type PawStep,
} from '@/domain/paw01'
import { paw02, paw02Carriers, paw02WordId, paw02Words, type Paw02Step } from '@/domain/paw02'
import {
  coursePawWordId,
  coursePawWords,
  type CoursePaw,
  type CoursePawStep,
} from '@/domain/pawCourse'
import { DIALOG_BREAK, dialogText } from '@/domain/dialog'
import { MATCH_PAIRS } from '@/domain/matchPairs'
import { drillQuestion } from '@/domain/pawDrill'
import { localeService } from '@/services/local/localeService'
import { t } from '@/strings'

const local = (text: { id: string; en: string }) => text[localeService.locale]
const paw02Word = (key: string) => paw02Words[key]!
const courseWord = (key: string) => coursePawWords[key]!
/** Baris dialog digabung dengan 。, kecuali baris yang sudah berakhir dengan tanda akhir (？ tidak jadi ？。). */
const joinLines = (lines: string[]) =>
  lines
    .map((line, at) => (at < lines.length - 1 && !/[。？！]$/u.test(line) ? `${line}。` : line))
    .join('')

export const paw02CarrierId = (key: string) => `kanji:${paw02Carriers[key]!.char}`
/** Peran yang tertukar dijelaskan artinya; kesalahan lain memakai petunjuk umum. */
export function pawRetryReason(grade: PawGrade): string | undefined {
  if (grade.status === 'correct' || grade.reason === 'wrongTopic') return undefined
  const typed = grade.reason === 'role' && pawRoleWord(grade.fragment ?? '')
  return typed ? t.paw01.means(typed.jp, local(typed.meaning)) : t.paw01.reasons[grade.reason]
}

export const pawMeaning = (line: Parameters<typeof pawLine>[0]) =>
  t.paw01[line.pattern](local(pawWords[line.predicate]!.meaning))

export function paw01Questions(step: PawStep): Question[] {
  return step.exercises.map((question): Question => {
    const id = question.key
    if (question.kind === 'drill')
      return drillQuestion(
        question,
        local,
        question.words.filter((key) => pawWords[key]).map(pawWordId),
        1,
      )
    if (question.kind === 'write') {
      const prompt = local(question.prompt)
      return {
        id,
        items: [],
        type: 'L07',
        instruction: prompt,
        prompt: { id: prompt },
        speakerLine: question.npc && pawWords[question.npc]!.jp,
        freeAnswer: true,
        accept: [],
      }
    }
    if (question.kind === 'match') {
      const words = question.words.slice(0, MATCH_PAIRS)
      return {
        id,
        type: 'L05',
        items: words.map(pawWordId),
        pairs: words.map((key) => [pawWords[key]!.jp, local(pawWords[key]!.meaning)]),
      }
    }
    const choices = question.choices.map((lines) => lines.map(pawMeaning).join(DIALOG_BREAK))
    const answer = choices[question.answer]!
    const lines = question.lines.map(pawLine)
    const items = [...new Set(question.lines.map((line) => pawWordId(line.predicate)))]
    return question.kind === 'listen'
      ? {
          id,
          items,
          type: 'L02',
          instruction: t.paw01.listen,
          choices,
          answer,
          audioText: joinLines(lines),
          audioParts: lines.map((text, index) => ({ text, label: t.paw01.audioLine(index + 1) })),
        }
      : {
          id,
          items,
          type: 'L03',
          instruction: t.paw01.read,
          choices,
          answer,
          prompt: { jp: dialogText(lines) },
        }
  })
}

export function paw02Questions(step: Paw02Step): Question[] {
  return step.exercises.map((question): Question => {
    const id = question.key
    if (question.kind === 'drill')
      return drillQuestion(
        question,
        local,
        question.words.filter((key) => paw02Words[key]).map(paw02WordId),
        2,
      )
    if (question.kind === 'write') {
      const instruction = local(question.prompt)
      return {
        id,
        items: [],
        type: 'L07',
        instruction,
        prompt: { id: instruction, hint: question.cue && local(question.cue) },
        speakerLine: question.context?.jp,
        accept: [],
      }
    }
    if (question.kind === 'match') {
      const words = question.words.slice(0, MATCH_PAIRS)
      return {
        id,
        type: 'L05',
        items: words.map(paw02WordId),
        pairs: words.map((key) => [paw02Word(key).jp, local(paw02Word(key).meaning)]),
      }
    }
    if (question.kind === 'carrier') {
      const { jp } = paw02Carriers[question.target]!
      return {
        id,
        type: 'L03',
        instruction: t.paw01.read,
        items: [paw02CarrierId(question.target)],
        choices: paw02.carriers.map(({ word: key }) => local(paw02Word(key).meaning)),
        answer: local(paw02Word(question.target).meaning),
        prompt: { jp },
      }
    }
    const choices = question.choices.map((lines) =>
      lines.map(({ meaning }) => local(meaning)).join(DIALOG_BREAK),
    )
    const words = [...new Set(question.lines.flatMap(({ words }) => words))]
    const common = {
      id,
      items: words.filter((key) => paw02Words[key]).map(paw02WordId),
      choices,
      answer: choices[0]!,
    }
    const lines = question.lines.map(({ jp }) => jp)
    return question.kind === 'listen'
      ? {
          ...common,
          type: 'L02',
          instruction: question.focus === 'first' ? t.paw02.listenFirst : t.paw01.listen,
          firstLine: question.focus === 'first',
          audioText: joinLines(lines),
          audioParts: lines.map((text, index) => ({ text, label: t.paw01.audioLine(index + 1) })),
        }
      : {
          ...common,
          type: 'L03',
          instruction: t.paw01.read,
          prompt: { jp: dialogText(lines) },
        }
  })
}

/** Arti tiap kalimat yang sudah punya arti di mana pun dalam Paw, dengan kalimatnya sebagai kunci. */
const meaningsOf = new WeakMap<CoursePaw, Map<string, { id: string; en: string }>>()
function sentenceMeaning(paw: CoursePaw, jp: string) {
  let known = meaningsOf.get(paw)
  if (!known) {
    known = new Map()
    for (const { cards, exercises } of paw.steps) {
      for (const card of cards)
        if ('examples' in card) for (const line of card.examples) known.set(line.jp, line.meaning)
      for (const entry of exercises) {
        if (entry.kind === 'read' || entry.kind === 'listen')
          for (const line of entry.lines) known.set(line.jp, line.meaning)
        if (entry.kind !== 'drill') continue
        const answer = entry.choices?.[entry.answer ?? 0]
        if (entry.jp && answer && typeof answer !== 'string') known.set(entry.jp, answer)
        if (!entry.meaning) continue
        const said =
          entry.jp ??
          entry.tokens?.join('') ??
          (typeof answer === 'string' ? `${entry.before ?? ''}${answer}${entry.after ?? ''}` : '')
        known.set(said, entry.meaning)
      }
    }
    meaningsOf.set(paw, known)
  }
  return known.get(jp)
}

export function coursePawQuestions(paw: CoursePaw, step: CoursePawStep): Question[] {
  return step.exercises.map((question): Question => {
    const id = question.key
    if (question.kind === 'drill') {
      const drill = drillQuestion(
        question,
        local,
        question.words.filter((key) => coursePawWords[key]).map(coursePawWordId),
        Number(paw.id.slice('paw-'.length)),
      )
      const meaning = drill.type === 'L02' && sentenceMeaning(paw, drill.audioText)
      return meaning ? { ...drill, meaning: local(meaning) } : drill
    }
    if (question.kind === 'write') {
      const instruction = local(question.prompt)
      return {
        id,
        items: [],
        type: 'L07',
        instruction,
        prompt: { id: instruction, hint: question.cue && local(question.cue) },
        speakerLine: question.context?.jp,
        accept: [],
      }
    }
    if (question.kind === 'match') {
      const words = question.words.slice(0, MATCH_PAIRS)
      return {
        id,
        type: 'L05',
        items: words.map(coursePawWordId),
        pairs: words.map((key) => [courseWord(key).jp, local(courseWord(key).meaning)]),
      }
    }
    if (question.kind === 'carrier') {
      const carrier = paw.carriers.find(({ char }) => char === question.chars[0])!
      return {
        id,
        type: 'L03',
        instruction: t.paw01.read,
        items: question.chars.map((char) => `kanji:${char}`),
        choices: question.choices.map((key) => local(courseWord(key).meaning)),
        answer: local(courseWord(question.target).meaning),
        prompt: { jp: carrier.jp },
      }
    }
    const choices = question.choices.map((lines) =>
      lines.map(({ meaning }) => local(meaning)).join(DIALOG_BREAK),
    )
    const words = [...new Set(question.lines.flatMap(({ words }) => words))]
    const common = {
      id,
      items: words.filter((key) => coursePawWords[key]).map(coursePawWordId),
      choices,
      answer: choices[0]!,
    }
    const lines = question.lines.map(({ jp }) => jp)
    return question.kind === 'listen'
      ? {
          ...common,
          type: 'L02',
          instruction: question.focus === 'first' ? t.paw02.listenFirst : t.paw01.listen,
          firstLine: question.focus === 'first',
          audioText: joinLines(lines),
          audioParts: lines.map((text, index) => ({ text, label: t.paw01.audioLine(index + 1) })),
        }
      : {
          ...common,
          type: 'L03',
          instruction: t.paw01.read,
          prompt: { jp: dialogText(lines) },
        }
  })
}

/**
 * Soal tulis di langkah belajar membawa catatan polanya. Telapak dan ulangan besoknya tidak, karena di sana
 * pengguna mengingat sendiri.
 */
export function withPatternNotes(
  questions: Question[],
  stepKey: string,
  noteOf: (id: string) => PatternNoteRef | undefined,
): Question[] {
  if (stepKey === 'palm' || stepKey === 'review') return questions
  return questions.map((question) =>
    question.type === 'L07' ? { ...question, note: noteOf(question.id) } : question,
  )
}
