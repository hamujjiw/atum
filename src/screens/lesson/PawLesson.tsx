import { useNavigate } from 'react-router'
import { paw02 } from '@/domain/paw02'
import { FeedbackAnswer } from '@/components/player/FeedbackAnswer'
import { Jp } from '@/components/ui'
import type { Card, TypeQuestion } from '@/domain/content'
import {
  gradePawWrite,
  paw01,
  pawCorrection,
  pawLine,
  pawStepWordIds,
  pawWordId,
  type PawStep,
} from '@/domain/paw01'
import { itemsById } from '@/services/local/contentService'
import { sessionQuestions, stepSessions } from '@/domain/pawDrill'
import { localeService } from '@/services/local/localeService'
import { t } from '@/strings'
import { PawFlow } from './PawFlow'
import { paw01Questions, pawMeaning } from './pawQuestions'

const copy = t.paw01
const local = (text: { id: string; en: string }) => text[localeService.locale]

function cardsFor(step: PawStep): Card[] {
  return step.cards.flatMap<Card>((card) =>
    'marks' in card
      ? [
          {
            kind: 'marks',
            title: local(card.marks.title),
            body: local(card.marks.body),
            pairs: card.marks.pairs.map((pair) => ({ ...pair, note: local(pair.note) })),
          },
        ]
      : 'words' in card
        ? card.words.map((key) => ({ kind: 'word', itemId: pawWordId(key) }))
        : [
            {
              kind: 'pattern',
              title: card.pattern === 'identity' ? '〜は〜です' : '〜じゃないです',
              body: local(card.body),
              inline: true,
              examples: card.examples.map((line) => ({
                jp: pawLine(line),
                meaning: pawMeaning(line),
                audioText: pawLine(line),
              })),
            },
          ],
  )
}

const sessions = paw01.steps.map((step) => {
  const questions = paw01Questions(step)
  return stepSessions(step).map(({ cards, exercises }) => ({
    cards: cardsFor({ ...step, cards }),
    questions: sessionQuestions(questions, exercises),
    exercises: exercises.map((key) => step.exercises.find((exercise) => exercise.key === key)!),
    taught: pawStepWordIds({ ...step, cards }),
  }))
})

function gradeTyped(step: PawStep, question: TypeQuestion, value: string) {
  const original = step.exercises.find((entry) => entry.key === question.id)
  if (original?.kind !== 'write') return { correct: false }
  const grade = gradePawWrite(original, value)
  if (grade.status === 'correct') return { correct: true }
  const fragment =
    'fragment' in grade && /^(?:role|wrongTopic)$/.test(grade.reason) ? grade.fragment : undefined
  const reason = !fragment && grade.reason !== 'wrongTopic' ? copy.reasons[grade.reason] : undefined
  const example = grade.status === 'retry' ? pawCorrection(original, value) : undefined
  return {
    correct: false,
    fragment,
    detail: (
      <>
        {reason
          ?.split(/([\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}ー]+)/u)
          .map((part, index) => (index % 2 ? <Jp key={index}>{part}</Jp> : part))}
        {example && (
          <>
            {reason && <br />}
            <FeedbackAnswer text={example.jp} />
            {example.roleMeaning && (
              <>
                <br />
                {copy[example.pattern](local(example.roleMeaning))}
              </>
            )}
          </>
        )}
      </>
    ),
  }
}

export function PawLesson() {
  const navigate = useNavigate()
  return (
    <PawFlow
      id={paw01.id}
      title={copy.title}
      next={{
        label: local(paw02.title),
        onClick: () => navigate('/pelajaran/paw-02'),
      }}
      steps={paw01.steps}
      sessions={sessions}
      items={itemsById}
      gradeTyped={(index, question, value) => gradeTyped(paw01.steps[index]!, question, value)}
    />
  )
}
