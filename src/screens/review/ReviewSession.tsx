import { useMemo, useState } from 'react'
import { Navigate, useNavigate, useSearchParams } from 'react-router'
import { LessonPlayer, type PlayerResult } from '@/components/player/LessonPlayer'
import { buildPractice, buildUnitPractice, isPracticeKind, practiceUnits } from '@/domain/practice'
import { useAppState } from '@/hooks/useAppState'
import { useAsync } from '@/hooks/useAsync'
import { useStats } from '@/hooks/useStats'
import { audioService, contentService, progressService } from '@/services'
import { course, itemsById } from '@/services/local/contentService'
import type { ReviewOutcome } from '@/services/types'
import { t } from '@/strings'
import { CatGrew } from '../lesson/CatGrew'
import { resultStats } from '../lesson/format'
import { Loading } from '../lesson/NotReady'
import { Summary, SummaryButton } from '../lesson/Summary'

export function ReviewSession() {
  const navigate = useNavigate()
  const { srs } = useAppState()
  const { cat } = useStats()
  const [params] = useSearchParams()
  const requested = params.get('jenis')
  const kind = isPracticeKind(requested) ? requested : 'due'
  // Ulang unit yang sudah tamat, dari bantalan paw di peta.
  const unitMeta = course.stages
    .flatMap((stage) => stage.units)
    .find((unit) => unit.id === params.get('unit'))
  const [start] = useState(() => ({ srs: srs.items, now: Date.now() }))
  const pool = useAsync(async () => {
    const unitIds = unitMeta
      ? [unitMeta.id]
      : practiceUnits(kind, start.srs, itemsById, start.now, course)
    const units = await Promise.all(unitIds.map((id) => contentService.getUnit(id)))
    return units.flatMap(
      (unit) =>
        unit?.lessons.flatMap((lesson) =>
          lesson.sessions.flatMap((session) => session.questions),
        ) ?? [],
    )
  }, [kind, start, unitMeta])
  const questions = useMemo(() => {
    if (pool.status === 'loading') return null
    const voiced = audioService.hasVoice
    return unitMeta
      ? buildUnitPractice(unitMeta.items, start.srs, itemsById, pool.data ?? [], start.now, voiced)
      : buildPractice(kind, start.srs, itemsById, start.now, voiced, pool.data ?? [])
  }, [kind, start, unitMeta, pool.status, pool.data])
  const back = () => navigate(unitMeta ? '/belajar' : '/ulangan')
  const [outcome, setOutcome] = useState<ReviewOutcome | null>(null)
  const [duration, setDuration] = useState(0)
  const [grew, setGrew] = useState(false)

  if (!questions) return <Loading />
  if (questions.length === 0) return <Navigate to={unitMeta ? '/belajar' : '/ulangan'} replace />

  const finish = async (result: PlayerResult) => {
    const next = await progressService.completeReview({
      answers: result.answers.flatMap((answer) =>
        answer.itemIds.map((itemId) => ({ itemId, correct: answer.correct })),
      ),
      durationMs: result.durationMs,
    })
    setOutcome(next)
    setDuration(result.durationMs)
  }

  if (!outcome) {
    return (
      <LessonPlayer
        questions={questions}
        items={itemsById}
        mode="review"
        label={
          unitMeta
            ? t.review.unitPractice(unitMeta.code)
            : kind === 'due'
              ? t.lesson.reviewTitle
              : t.review.modes[kind].name
        }
        onExit={back}
        onFinish={finish}
      />
    )
  }

  if (grew) {
    return <CatGrew from={outcome.cat.before} xp={outcome.xpTotal} onContinue={back} />
  }

  const accuracy = outcome.correct / Math.max(1, outcome.total)
  const perfect = accuracy === 1
  return (
    <Summary
      title={
        perfect
          ? t.summary.perfectTitle
          : kind === 'due' && !unitMeta
            ? t.summary.reviewTitle
            : t.review.practiceDone
      }
      subtitle={perfect ? t.summary.perfectBody : undefined}
      outcome={outcome}
      stage={cat.stage}
      perfect={perfect}
      stats={resultStats({
        xp: outcome.xpGained,
        accuracy,
        durationMs: duration,
        questions: questions.length,
      })}
      items={<span>{t.summary.leveledUp(outcome.leveledUp)}</span>}
      actions={
        <SummaryButton
          onClick={() => (outcome.cat.before !== outcome.cat.after ? setGrew(true) : back())}
        />
      }
    />
  )
}
