import { useNavigate } from 'react-router'
import { FeedbackAnswer } from '@/components/player/FeedbackAnswer'
import type { Card, Question, TypeQuestion } from '@/domain/content'
import {
  gradePaw02Write,
  paw02,
  paw02Carriers,
  paw02Example,
  paw02Ready,
  paw02StepItemIds,
  paw02WordId,
  paw02Words,
  type Paw02Step,
} from '@/domain/paw02'
import { nextPaw } from '@/domain/pawCourse'
import { useAppState } from '@/hooks/useAppState'
import { itemsById } from '@/services/local/contentService'
import { drillQuestion, sessionQuestions, stepSessions } from '@/domain/pawDrill'
import { localeService } from '@/services/local/localeService'
import { t } from '@/strings'
import { NotReady } from './NotReady'
import { PawFlow } from './PawFlow'

const copy = t.paw02
const local = (text: { id: string; en: string }) => text[localeService.locale]
const word = (key: string) => paw02Words[key]!
const following = nextPaw(paw02.id)
const carrierId = (key: string) => `kanji:${paw02Carriers[key]!.char}`

const items = { ...itemsById }
for (const { char, word: key, reading } of paw02.carriers) {
  const id = carrierId(key)
  const item = itemsById[id]!
  const carrier = item.carrier!
  items[id] = {
    ...item,
    meaning: carrier.meaning,
    kana: reading,
    on: undefined,
    kun: undefined,
    words: carrier.jp === char ? [] : [carrier],
  }
}

function cardsFor(step: Paw02Step): Card[] {
  return step.cards.flatMap<Card>((card) => {
    if ('words' in card)
      return card.words.map((key) => ({ kind: 'word', itemId: paw02WordId(key) }))
    if ('carrier' in card) return [{ kind: 'word', itemId: carrierId(card.carrier) }]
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

function questionsFor(step: Paw02Step): Question[] {
  return step.exercises.map((question): Question => {
    const id = question.key
    if (question.kind === 'drill')
      return drillQuestion(
        question,
        local,
        question.words.filter((key) => paw02Words[key]).map(paw02WordId),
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
        items: question.words.map(paw02WordId),
        pairs: question.words.map((key) => [word(key).jp, local(word(key).meaning)]),
      }
    }
    if (question.kind === 'carrier') {
      const { jp } = paw02Carriers[question.target]!
      return {
        id,
        type: 'L03',
        instruction: t.paw01.read,
        items: [carrierId(question.target)],
        choices: paw02.carriers.map(({ word: key }) => local(word(key).meaning)),
        answer: local(word(question.target).meaning),
        prompt: { jp },
        showAudio: false,
      }
    }
    const choices = question.choices.map((lines) =>
      lines.map(({ meaning }) => local(meaning)).join(' / '),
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
          instruction: question.focus === 'first' ? copy.listenFirst : t.paw01.listen,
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

const sessions = paw02.steps.map((step) => {
  const questions = questionsFor(step)
  return stepSessions(step).map(({ cards, exercises }) => ({
    cards: cardsFor({ ...step, cards }),
    questions: sessionQuestions(questions, exercises),
    exercises: exercises.map((key) => step.exercises.find((exercise) => exercise.key === key)!),
    taught: paw02StepItemIds({ ...step, cards }),
  }))
})

function gradeTyped(index: number, question: TypeQuestion, value: string) {
  const entry = paw02.steps[index]?.exercises.find(({ key }) => key === question.id)
  if (entry?.kind !== 'write') return { correct: false }
  const grade = gradePaw02Write(entry, value)
  if (grade === 'correct') return { correct: true }
  return {
    correct: false,
    detail: (
      <>
        {copy.reasons[grade]}
        {grade !== 'clarify' && <FeedbackAnswer text={paw02Example(entry)} />}
      </>
    ),
  }
}

export function Paw02Lesson() {
  const { progress } = useAppState()
  const navigate = useNavigate()
  if (!paw02Ready(progress)) {
    return (
      <NotReady
        message={copy.locked}
        action={{ label: t.paw01.title, onClick: () => navigate('/pelajaran/paw-01') }}
      />
    )
  }
  return (
    <PawFlow
      id={paw02.id}
      title={local(paw02.title)}
      mastered={copy.mastered}
      productionRetry={copy.productionRetry}
      next={
        following && {
          label: local(following.title),
          onClick: () => navigate(`/pelajaran/${following.id}`),
        }
      }
      steps={paw02.steps}
      sessions={sessions}
      items={items}
      gradeTyped={gradeTyped}
    />
  )
}
