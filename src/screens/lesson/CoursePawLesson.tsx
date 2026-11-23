import { useNavigate } from 'react-router'
import { FeedbackAnswer } from '@/components/player/FeedbackAnswer'
import type { Card, Item, Question, TypeQuestion } from '@/domain/content'
import { paw02 } from '@/domain/paw02'
import {
  coursePaw,
  coursePawReady,
  coursePawStepItemIds,
  coursePawWordId,
  coursePawWords,
  gradeCoursePawWrite,
  particleSlip,
  nextPaw,
  type CoursePaw,
  type CoursePawStep,
} from '@/domain/pawCourse'
import { useAppState } from '@/hooks/useAppState'
import { itemsById } from '@/services/local/contentService'
import { drillQuestion, sessionQuestions, stepSessions } from '@/domain/pawDrill'
import { localeService } from '@/services/local/localeService'
import { t } from '@/strings'
import { NotReady } from './NotReady'
import { PawFlow } from './PawFlow'

const copy = t.pawCourse
const local = (text: { id: string; en: string }) => text[localeService.locale]
const word = (key: string) => coursePawWords[key]!
const pawNumber = (id: string) => Number(id.replace('paw-', ''))
const titleOf = (id: string) => local((coursePaw(id) ?? paw02).title)

function itemsFor(paw: CoursePaw) {
  const items: Record<string, Item> = { ...itemsById }
  for (const { char, reading, example } of paw.carriers) {
    const id = `kanji:${char}`
    const item = itemsById[id]!
    const carrier = item.carrier!
    items[id] = {
      ...item,
      meaning: carrier.meaning,
      kana: reading,
      on: undefined,
      kun: undefined,
      words:
        carrier.jp !== char
          ? [carrier]
          : example
            ? [{ jp: example.jp, kana: example.kana, meaning: local(example.meaning) }]
            : [],
    }
  }
  return items
}

function cardsFor(step: CoursePawStep): Card[] {
  return step.cards.flatMap<Card>((card) => {
    if ('words' in card)
      return card.words.map((key) => ({ kind: 'word', itemId: coursePawWordId(key) }))
    if ('carrier' in card) return [{ kind: 'word', itemId: `kanji:${card.carrier}` }]
    return [
      {
        kind: 'pattern',
        recap: card.recap,
        title: card.title,
        body: local(card.body),
        inline: true,
        examples: card.examples.map(({ jp, meaning }) => ({
          jp,
          meaning: local(meaning),
          audioText: jp,
        })),
      },
    ]
  })
}

function questionsFor(paw: CoursePaw, step: CoursePawStep): Question[] {
  return step.exercises.map((question): Question => {
    const id = question.key
    if (question.kind === 'drill')
      return drillQuestion(
        question,
        local,
        question.words.filter((key) => coursePawWords[key]).map(coursePawWordId),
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
      return {
        id,
        type: 'L05',
        items: question.words.map(coursePawWordId),
        pairs: question.words.map((key) => [word(key).jp, local(word(key).meaning)]),
      }
    }
    if (question.kind === 'carrier') {
      const carrier = paw.carriers.find(({ char }) => char === question.chars[0])!
      return {
        id,
        type: 'L03',
        instruction: t.paw01.read,
        items: question.chars.map((char) => `kanji:${char}`),
        choices: question.choices.map((key) => local(word(key).meaning)),
        answer: local(word(question.target).meaning),
        prompt: { jp: carrier.jp },
        showAudio: false,
      }
    }
    const choices = question.choices.map((lines) =>
      lines.map(({ meaning }) => local(meaning)).join(' / '),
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
          audioText: lines.join('。'),
          audioParts: lines.map((text, index) => ({ text, label: t.paw01.audioLine(index + 1) })),
        }
      : {
          ...common,
          type: 'L03',
          instruction: t.paw01.read,
          prompt: { jp: lines.join('。') },
          showAudio: false,
        }
  })
}

export function CoursePawLesson({ paw }: { paw: CoursePaw }) {
  const { progress } = useAppState()
  const navigate = useNavigate()
  if (!coursePawReady(paw, progress)) {
    return (
      <NotReady
        message={copy.locked(titleOf(paw.prev))}
        action={{ label: titleOf(paw.prev), onClick: () => navigate(`/pelajaran/${paw.prev}`) }}
      />
    )
  }
  const following = nextPaw(paw.id)
  const items = itemsFor(paw)
  const sessions = paw.steps.map((step) => {
    const questions = questionsFor(paw, step)
    return stepSessions(step).map(({ cards, exercises }) => ({
      cards: cardsFor({ ...step, cards }),
      questions: sessionQuestions(questions, exercises),
      exercises: exercises.map((key) => step.exercises.find((exercise) => exercise.key === key)!),
      taught: coursePawStepItemIds({ ...step, cards }),
    }))
  })
  const gradeTyped = (index: number, question: TypeQuestion, value: string) => {
    const entry = paw.steps[index]?.exercises.find(({ key }) => key === question.id)
    if (entry?.kind !== 'write') return { correct: false }
    const grade = gradeCoursePawWrite(entry, value)
    if (grade === 'correct') return { correct: true }
    return {
      correct: false,
      detail: (
        <>
          {grade === 'clarify'
            ? copy.clarify
            : grade === 'particle'
              ? copy.particle(particleSlip(entry, value)!)
              : local(paw.patterns[entry.target]!.reason)}
          {grade !== 'clarify' && <FeedbackAnswer text={entry.example} />}
        </>
      ),
    }
  }
  return (
    <PawFlow
      key={paw.id}
      id={paw.id}
      title={local(paw.title)}
      mastered={copy.mastered(pawNumber(paw.id))}
      productionRetry={copy.productionRetry}
      next={
        following && {
          label: local(following.title),
          onClick: () => navigate(`/pelajaran/${following.id}`),
        }
      }
      steps={paw.steps}
      sessions={sessions}
      items={items}
      gradeTyped={gradeTyped}
    />
  )
}
