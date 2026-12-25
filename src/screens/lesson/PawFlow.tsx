import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { LessonPlayer, type PlayerResult } from '@/components/player/LessonPlayer'
import type { Card, Item, Question, TypeQuestion } from '@/domain/content'
import { pawEvidence, pawReviewReady, pawSessionsDone } from '@/domain/paw01'
import { pawNumberOf } from '@/domain/homeCheck'
import { missedPawCards } from '@/domain/pawMissed'
import { useAdmin } from '@/hooks/useAdmin'
import { useAppState } from '@/hooks/useAppState'
import { preloadLetters } from '@/hooks/useMemory'
import { finishPawStep } from '@/services/local/progressService'
import type { Outcome } from '@/services/types'
import { t } from '@/strings'
import { LoginPrompt } from '../login/LoginPrompt'
import { NotReady } from './NotReady'
import { PawSummary } from './PawSummary'

const copy = t.paw01
const EMPTY_CARDS: Card[] = []

interface PawFlowProps {
  id: string
  title: string
  mastered?: string
  productionRetry?: string
  next?: { label: string; onClick: () => void }
  steps: { key: string; exercises: { key: string; kind: string; words?: string[] }[] }[]
  /** Sesi tiap langkah, berurutan: kartu, soal pemutar, dan soal langkah yang dinilai. */
  sessions: {
    cards: Card[]
    questions: Question[]
    exercises: { key: string; kind: string; words?: string[] }[]
    taught: string[]
  }[][]
  items: Record<string, Item>
  gradeTyped: (
    index: number,
    question: TypeQuestion,
    value: string,
  ) => { correct: boolean; fragment?: string; detail?: ReactNode }
}

export function PawFlow({
  id,
  title,
  mastered = copy.mastered,
  productionRetry = copy.productionRetry,
  next,
  steps,
  sessions,
  items,
  gradeTyped,
}: PawFlowProps) {
  const navigate = useNavigate()
  const { auth, progress, srs } = useAppState()
  const [params] = useSearchParams()
  // Dari peta, tiap jari memainkan satu langkah lalu kembali ke peta.
  const single = params.has('langkah')
  const plays = useMemo(
    () =>
      steps.flatMap((step, stepIndex) =>
        (sessions[stepIndex] ?? []).map((session, index, all) => ({
          step,
          stepIndex,
          session,
          index,
          total: all.length,
        })),
      ),
    [steps, sessions],
  )
  const teachesKanji = sessions.some((list) =>
    list.some((session) => session.taught.some((taught) => items[taught]?.type === 'kanji')),
  )
  useEffect(() => {
    if (teachesKanji) preloadLetters('kanji')
  }, [teachesKanji])
  const admin = useAdmin()
  // Jari yang sudah lulus (atau sesi yang sudah selesai lewat ?sesi=N) diputar ulang tanpa mengubah progres.
  const [replay] = useState(() => {
    const key = params.get('langkah')
    const stepDone = (stepKey: string) =>
      Boolean(
        pawEvidence(progress, stepKey, id) ||
        (stepKey !== 'review' && pawEvidence(progress, 'palm', id)),
      )
    const picked = Number(params.get('sesi'))
    if (Number.isInteger(picked) && picked >= 1) {
      const chosen = plays.findIndex(({ step, index }) => step.key === key && index === picked - 1)
      if (chosen !== -1) {
        const entry = plays[chosen]!
        return stepDone(entry.step.key) ||
          entry.index < pawSessionsDone(progress, entry.step.key, id)
          ? chosen
          : -1
      }
    }
    const index = plays.findIndex(({ step }) => step.key === key)
    return index !== -1 && stepDone(plays[index]!.step.key) ? index : -1
  })
  const [section, setSection] = useState(() => {
    if (replay !== -1) return replay
    // Admin memilih sesi langkah mana pun dari kartu pelajaran (?langkah=three&sesi=2).
    const picked = Number(params.get('sesi'))
    if (admin && Number.isInteger(picked) && picked >= 1) {
      const chosen = plays.findIndex(
        ({ step, index }) => step.key === params.get('langkah') && index === picked - 1,
      )
      if (chosen !== -1) return chosen
    }
    // Admin yang membuka satu langkah tanpa memilih sesi mulai dari sesi pertama langkah itu.
    if (admin && single) {
      const chosen = plays.findIndex(({ step }) => step.key === params.get('langkah'))
      if (chosen !== -1) return chosen
    }
    const next = plays.findIndex(
      ({ step, index }) => pawSessionsDone(progress, step.key, id) <= index,
    )
    return next === -1 ? plays.length : next
  })
  // Kata dari sesi sebelumnya di langkah ini yang belum pernah dikenalkan (pembagian sesi berubah di tengah langkah)
  // ikut tampil sebagai kartu di depan sesi ini. Dihitung sekali per sesi supaya tidak berubah saat dimainkan.
  const [missed] = useState(() => new Map<number, Card[]>())
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState<{ play: PlayerResult; outcome: Outcome | null }>()
  const [showLogin, setShowLogin] = useState(false)
  const current = plays[section]
  const step = current?.step
  const planned = current?.session
  if (current && planned && section !== replay && !missed.has(section)) {
    const earlier =
      admin && params.has('sesi') ? [] : (sessions[current.stepIndex] ?? []).slice(0, current.index)
    missed.set(
      section,
      missedPawCards(earlier, planned, (itemId) => Boolean(srs.items[itemId])),
    )
  }
  const extra = missed.get(section) ?? EMPTY_CARDS
  const session = useMemo(
    () =>
      planned && extra.length > 0
        ? {
            ...planned,
            cards: [...extra, ...planned.cards],
            taught: [
              ...extra.flatMap((card) => (card.kind === 'word' ? [card.itemId] : [])),
              ...planned.taught,
            ],
          }
        : planned,
    [planned, extra],
  )

  const passedPlays = plays.filter(
    ({ step, index }) => pawSessionsDone(progress, step.key, id) > index,
  ).length
  const exit = () => navigate('/belajar')
  const guestBlocked = !admin && auth.status === 'guest' && progress.guestLessonUsed
  if (!current || !step || !session)
    return (
      <NotReady
        tone="done"
        message={mastered}
        action={next}
        secondary={next ? { label: t.summary.backToMap, onClick: exit } : undefined}
      />
    )
  if (step.key === 'review' && !admin && !pawReviewReady(progress, undefined, id))
    return <NotReady message={copy.wait} />
  if (result) {
    const { play, outcome } = result
    if (!outcome) {
      return (
        <NotReady
          message={productionRetry}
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
    const advanceNext = () => {
      if (single) return exit()
      setSection(section + 1)
      setAttempt(0)
      setResult(undefined)
    }
    const returnTo = single ? `/pelajaran/${id}?langkah=${step.key}` : `/pelajaran/${id}`
    return (
      <>
        <PawSummary
          number={Number(id.replace('paw-', ''))}
          milestone={replay === -1 && step.key === 'palm' && current.index === current.total - 1}
          play={play}
          outcome={outcome}
          questionCount={session.questions.length}
          learning={{
            label: title,
            kind: 'steps',
            before: replay === -1 ? section : passedPlays,
            done: replay === -1 ? section + 1 : passedPlays,
            total: plays.length,
          }}
          onContinue={() => {
            if (guestBlocked) {
              setShowLogin(true)
              return
            }
            advanceNext()
          }}
        />
        <LoginPrompt
          open={showLogin}
          required
          returnTo={returnTo}
          onClose={exit}
          onLinked={() => {
            setShowLogin(false)
            advanceNext()
          }}
        />
      </>
    )
  }

  return (
    <LessonPlayer
      key={`${step.key}:${current.index}:${attempt}`}
      cards={session.cards}
      questions={session.questions}
      items={items}
      fixedTeaching
      interleaveCards
      centerExercises
      label={t.lesson.pawLabel(pawNumberOf(id))}
      retryMistakes={step.key !== 'palm' && step.key !== 'review'}
      gradeTyped={(question, value) => gradeTyped(current.stepIndex, question, value)}
      onExit={exit}
      onFinish={(result) => {
        const play = attempt > 0 ? { ...result, perfect: false } : result
        const outcome = finishPawStep(
          id,
          { key: step.key, exercises: session.exercises },
          { index: current.index, total: current.total },
          session.taught,
          play,
          section === replay,
        )
        setResult({ play, outcome })
      }}
    />
  )
}
