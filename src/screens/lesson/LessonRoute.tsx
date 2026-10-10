import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { PuzzleCard } from '@/components/app/CostumePuzzle'
import { PuzzlePop } from '@/components/app/PuzzlePop'
import { LessonPlayer, type PlayerResult } from '@/components/player/LessonPlayer'
import { UNIT_COSTUMES, unitPieces } from '@/domain/costume'
import { findLesson, isLessonDone } from '@/domain/courseView'
import { mixLessonSession, SLOW_ACCURACY } from '@/domain/sessionMix'
import { varyLesson } from '@/domain/sessionVariety'
import { useAppState } from '@/hooks/useAppState'
import { useAsync } from '@/hooks/useAsync'
import { useStats } from '@/hooks/useStats'
import { audioService, contentService, progressService } from '@/services'
import { course, itemsById } from '@/services/local/contentService'
import type { LessonOutcome } from '@/services/types'
import { t } from '@/strings/id'
import { LoginPrompt } from '../login/LoginPrompt'
import { CatGrew } from './CatGrew'
import { FingerDone } from './FingerDone'
import { Loading, NotReady } from './NotReady'
import { newItemsText, resultStats } from './format'
import { Summary, SummaryButton } from './Summary'

type Phase = 'play' | 'summary' | 'grew' | 'finger' | 'login'

export function LessonRoute() {
  const { lessonId = '' } = useParams()
  const navigate = useNavigate()
  const { progress, srs } = useAppState()
  const { cat } = useStats()
  const found = findLesson(course, lessonId)
  const unitId = found?.unit.id ?? ''
  const unit = useAsync(() => contentService.getUnit(unitId), [unitId])
  const [sessionIndex] = useState(() => {
    const done = progress.lessons[lessonId]?.sessionsDone ?? 0
    const total = found?.lesson.sessions ?? 1
    return done >= total ? 0 : done
  })
  const [phase, setPhase] = useState<Phase>('play')
  const [outcome, setOutcome] = useState<LessonOutcome | null>(null)
  const [result, setResult] = useState<PlayerResult | null>(null)
  const [start] = useState(() => ({
    srs: srs.items,
    lastAccuracy: progress.lastAccuracy,
    now: Date.now(),
    unitPassed: progress.units[unitId]?.status === 'completed',
  }))
  const session = unit.data?.lessons.find((lesson) => lesson.id === lessonId)?.sessions[
    sessionIndex
  ]
  const questions = useMemo(() => {
    if (!session) return []
    const voiced = audioService.hasVoice
    const varied = varyLesson(session.questions, new Set(Object.keys(start.srs)), voiced)
    return mixLessonSession(varied, start.srs, itemsById, start.now, start.lastAccuracy, voiced)
      .questions
  }, [session, start])

  if (!found) return <NotReady />
  if (unit.status === 'loading') return <Loading />
  if (!session) return <NotReady />

  const finish = async (result: PlayerResult) => {
    const cardItems = (session.cards ?? []).flatMap((card) =>
      card.kind === 'kana' ? [card.itemId] : [],
    )
    const itemIds = Array.from(
      new Set([...cardItems, ...session.questions.flatMap((question) => question.items)]),
    )
    const next = await progressService.completeLesson({
      unitId,
      lessonId,
      sessionsTotal: found.lesson.sessions,
      accuracy: result.accuracy,
      perfect: result.perfect,
      itemIds,
      answers: result.answers.map((answer) => ({
        itemIds: answer.itemIds,
        correct: answer.correct,
      })),
      durationMs: result.durationMs,
    })
    setOutcome(next)
    setResult(result)
    setPhase('summary')
  }

  const afterSummary = () => {
    if (!outcome) return
    if (outcome.cat.before !== outcome.cat.after) setPhase('grew')
    else if (outcome.lessonCompleted) setPhase('finger')
    else if (outcome.askToSignIn) setPhase('login')
    else navigate('/belajar')
  }

  if (phase === 'play') {
    return (
      <LessonPlayer
        questions={questions}
        cards={session.cards}
        items={itemsById}
        romajiMode={found.unit.romajiMode}
        onExit={() => navigate('/belajar')}
        onFinish={finish}
      />
    )
  }

  if (!outcome || !result) return <Loading />

  if (phase === 'finger') {
    return (
      <FingerDone
        unitCode={found.unit.code}
        lessonTitle={found.lesson.title}
        finger={found.unit.lessons.findIndex((lesson) => lesson.id === lessonId)}
        done={found.unit.lessons.map((lesson) => isLessonDone(progress, lesson))}
        xpTotal={outcome.xpTotal}
        xpGained={outcome.lessonXp}
        stage={outcome.cat.after}
        onContinue={() => (outcome.askToSignIn ? setPhase('login') : navigate('/belajar'))}
      />
    )
  }

  if (phase === 'grew') {
    return (
      <CatGrew
        from={outcome.cat.before}
        xp={outcome.xpTotal}
        onContinue={() => (outcome.askToSignIn ? setPhase('login') : navigate('/belajar'))}
      />
    )
  }

  const costume = UNIT_COSTUMES[unitId]
  const newPiece = outcome.sessionsDone < outcome.sessionsTotal || outcome.lessonCompleted
  const earned = costume && newPiece && !start.unitPassed ? costume : null
  const pieces = unitPieces(found.unit, progress)

  return (
    <>
      <Summary
        title={result.perfect ? t.summary.perfectTitle : t.summary.title}
        subtitle={
          result.perfect
            ? t.summary.perfectBody
            : `${found.unit.code} · ${found.lesson.title}${
                found.lesson.sessions > 1
                  ? ` · ${t.summary.sessionProgress(outcome.sessionsDone, outcome.sessionsTotal)}`
                  : ''
              }`
        }
        outcome={outcome}
        stage={cat.stage}
        perfect={result.perfect}
        stats={resultStats({
          xp: outcome.xpGained,
          accuracy: result.accuracy,
          durationMs: result.durationMs,
          questions: questions.length,
        })}
        items={
          <span>
            {newItemsText(outcome.newItems)}
            {result.accuracy < SLOW_ACCURACY && ` ${t.summary.slowNext}`}
          </span>
        }
        extra={
          earned && (
            <PuzzleCard costume={earned} pieces={pieces} unitCode={found.unit.code} wait={1100} />
          )
        }
        actions={<SummaryButton onClick={afterSummary} />}
      />
      {earned && <PuzzlePop costume={earned} pieces={pieces} unitCode={found.unit.code} />}
      <LoginPrompt
        open={phase === 'login'}
        onLater={() => navigate('/belajar')}
        onLinked={() => navigate('/belajar')}
      />
    </>
  )
}
