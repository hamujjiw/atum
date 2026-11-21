import { useState } from 'react'
import { useNavigate } from 'react-router'
import { FeedbackAnswer } from '@/components/player/FeedbackAnswer'
import { LessonPlayer, type PlayerResult } from '@/components/player/LessonPlayer'
import { Jp } from '@/components/ui'
import type { Card, Question, TypeQuestion } from '@/domain/content'
import {
  gradePawWrite,
  paw01,
  pawCorrection,
  pawEvidence,
  pawLine,
  pawReviewReady,
  pawWordId,
  pawWords,
  type PawStep,
} from '@/domain/paw01'
import { useAppState } from '@/hooks/useAppState'
import { itemsById } from '@/services/local/contentService'
import { localeService } from '@/services/local/localeService'
import { finishPawStep } from '@/services/local/progressService'
import type { Outcome } from '@/services/types'
import { t } from '@/strings'
import { resultStats, newItemsText } from './format'
import { NotReady } from './NotReady'
import { Summary, SummaryButton } from './Summary'

const copy = t.paw01
const local = (text: { id: string; en: string }) => text[localeService.locale]
const meaning = (line: Parameters<typeof pawLine>[0]) =>
  copy[line.pattern](local(pawWords[line.predicate]!.meaning))

function cardsFor(step: PawStep): Card[] {
  return step.cards.flatMap<Card>((card) =>
    'words' in card
      ? card.words.map((key) => ({ kind: 'word', itemId: pawWordId(key) }))
      : [
          {
            kind: 'pattern',
            title: card.pattern === 'identity' ? '〜は〜です' : '〜じゃないです',
            body: local(card.body),
            inline: true,
            examples: card.examples.map((line) => ({
              jp: pawLine(line),
              meaning: meaning(line),
              audioText: pawLine(line),
            })),
          },
        ],
  )
}

function questionsFor(step: PawStep): Question[] {
  return step.exercises.map((question): Question => {
    const id = question.key
    if (question.kind === 'write') {
      const prompt = local(question.prompt)
      return {
        id,
        items: [],
        type: 'L07',
        instruction: prompt,
        prompt: { id: prompt },
        speakerLine: question.npc && pawLine(question.npc),
        accept: [],
      }
    }
    if (question.kind === 'match') {
      return {
        id,
        type: 'L05',
        items: question.words.map(pawWordId),
        pairs: question.words.map((key) => [pawWords[key]!.jp, local(pawWords[key]!.meaning)]),
      }
    }
    const choices = question.choices.map((lines) => lines.map(meaning).join(' / '))
    const answer = choices[question.answer]!
    const lines = question.lines.map(pawLine)
    const items = [...new Set(question.lines.map((line) => pawWordId(line.predicate)))]
    return question.kind === 'listen'
      ? {
          id,
          items,
          type: 'L02',
          instruction: copy.listen,
          choices,
          answer,
          audioText: lines.join('。'),
          audioParts: lines.map((text, index) => ({ text, label: copy.audioLine(index + 1) })),
        }
      : {
          id,
          items,
          type: 'L03',
          instruction: copy.read,
          choices,
          answer,
          prompt: { jp: lines.join('。') },
          showAudio: false,
        }
  })
}

const sessions = paw01.steps.map((step) => ({
  cards: cardsFor(step),
  questions: questionsFor(step),
}))
const questionTotal = sessions.reduce((total, { questions }) => total + questions.length, 0)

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
  const { progress } = useAppState()
  const [section, setSection] = useState(() => {
    const next = paw01.steps.findIndex(({ key }) => !pawEvidence(progress, key))
    return next === -1 ? paw01.steps.length : next
  })
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState<{ play: PlayerResult; outcome: Outcome | null }>()
  const step = paw01.steps[section]
  const session = sessions[section]

  const exit = () => navigate('/belajar')
  if (!step || !session) return <NotReady message={copy.mastered} />
  if (step.key === 'review' && !pawReviewReady(progress)) return <NotReady message={copy.wait} />
  if (result) {
    const { play, outcome } = result
    if (!outcome) {
      return (
        <NotReady
          message={copy.productionRetry}
          action={{
            label: copy.sectionRetry,
            onClick: () => {
              setAttempt(attempt + 1)
              setResult(undefined)
            },
          }}
        />
      )
    }
    return (
      <Summary
        title={play.perfect ? t.summary.perfectTitle : t.summary.title}
        subtitle={copy.wrongAttempts(play.answers.filter((answer) => !answer.correct).length)}
        perfect={play.perfect}
        outcome={outcome}
        stats={resultStats({ ...play, xp: outcome.xpGained, questions: session.questions.length })}
        items={newItemsText(outcome.newItems)}
        actions={
          <SummaryButton
            onClick={() => {
              setSection(section + 1)
              setAttempt(0)
              setResult(undefined)
            }}
          >
            {t.common.continue}
          </SummaryButton>
        }
      />
    )
  }

  const completedQuestions = sessions
    .slice(0, section)
    .reduce((total, { questions }) => total + questions.length, 0)
  return (
    <LessonPlayer
      key={`${step.key}:${attempt}`}
      cards={session.cards}
      questions={session.questions}
      items={itemsById}
      fixedTeaching
      centerExercises
      label={copy.title}
      progressRange={[
        completedQuestions / questionTotal,
        (completedQuestions + session.questions.length) / questionTotal,
      ]}
      retryMistakes={false}
      retryInPlace={step.key === 'palm' || step.key === 'review' ? undefined : copy.tryAgain}
      gradeTyped={(question, value) => gradeTyped(step, question, value)}
      onExit={exit}
      onFinish={(result) => {
        const play = attempt > 0 ? { ...result, perfect: false } : result
        setResult({ play, outcome: finishPawStep(step, play) })
      }}
    />
  )
}
