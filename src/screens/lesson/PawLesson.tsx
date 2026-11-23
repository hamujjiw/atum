import { useNavigate } from 'react-router'
import { paw02 } from '@/domain/paw02'
import { FeedbackAnswer } from '@/components/player/FeedbackAnswer'
import { Jp } from '@/components/ui'
import type { Card, Question, TypeQuestion } from '@/domain/content'
import {
  gradePawWrite,
  paw01,
  pawCorrection,
  pawLine,
  pawStepWordIds,
  pawWordId,
  pawWords,
  type PawStep,
} from '@/domain/paw01'
import { itemsById } from '@/services/local/contentService'
import { drillQuestion, sessionQuestions, stepSessions } from '@/domain/pawDrill'
import { localeService } from '@/services/local/localeService'
import { t } from '@/strings'
import { PawFlow } from './PawFlow'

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
            recap: card.recap,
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
    if (question.kind === 'drill')
      return drillQuestion(
        question,
        local,
        question.words.filter((key) => pawWords[key]).map(pawWordId),
      )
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

const sessions = paw01.steps.map((step) => {
  const questions = questionsFor(step)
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
