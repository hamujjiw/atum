import { useNavigate } from 'react-router'
import { FeedbackAnswer } from '@/components/player/FeedbackAnswer'
import type { Card, PatternNoteRef, TypeQuestion } from '@/domain/content'
import {
  gradePaw02Write,
  paw02,
  paw02Carriers,
  paw02Example,
  paw02Ready,
  paw02StepItemIds,
  paw02WordId,
  type Paw02Step,
} from '@/domain/paw02'
import { nextPaw } from '@/domain/pawCourse'
import { useAdmin } from '@/hooks/useAdmin'
import { useAppState } from '@/hooks/useAppState'
import { itemsById } from '@/services/local/contentService'
import { sessionQuestions, stepSessions } from '@/domain/pawDrill'
import { localeService } from '@/services/local/localeService'
import { t } from '@/strings'
import { NotReady } from './NotReady'
import { PawFlow } from './PawFlow'
import { paw02Questions, withPatternNotes } from './pawQuestions'

const copy = t.paw02
const local = (text: { id: string; en: string }) => text[localeService.locale]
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

const patterns = paw02.steps.flatMap((step) =>
  step.cards.flatMap((card) => ('pattern' in card ? [card] : [])),
)

function noteFor(key: string): PatternNoteRef | undefined {
  const entry = paw02.steps.flatMap((step) => step.exercises).find((other) => other.key === key)
  if (entry?.kind !== 'write') return undefined
  return {
    pawId: paw02.id,
    pattern: entry.target,
    title: patterns.find((card) => card.pattern === entry.target)!.title,
    prompt: entry.prompt,
    answers: patterns
      .flatMap((card) => card.examples.map(({ jp }) => jp))
      .filter((jp) => gradePaw02Write(entry, jp) === 'correct'),
  }
}

const sessions = paw02.steps.map((step) => {
  const questions = withPatternNotes(paw02Questions(step), step.key, noteFor)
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
  const admin = useAdmin()
  if (!admin && !paw02Ready(progress)) {
    return (
      <NotReady
        message={copy.locked}
        action={{ label: t.paw01.title, onClick: () => navigate('/pelajaran/paw-01') }}
        secondary={{ label: t.summary.backToMap, onClick: () => navigate('/belajar') }}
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
