import { useMemo, useState } from 'react'
import { Navigate, useNavigate, useSearchParams } from 'react-router'
import { LessonPlayer, type PlayerResult } from '@/components/player/LessonPlayer'
import { buildPractice, buildUnitPractice, isPracticeKind, practiceUnits } from '@/domain/practice'
import { bucketsForLevel } from '@/domain/voiceBuckets'
import { useActiveSrs } from '@/hooks/useActiveSrs'
import { useAsync } from '@/hooks/useAsync'
import { audioService, contentService, progressService } from '@/services'
import { course, itemsById } from '@/services/local/contentService'
import { ensureVoiceBuckets } from '@/services/local/voicePack'
import type { ReviewOutcome } from '@/services/types'
import { t } from '@/strings'
import { resultStats } from '../lesson/format'
import { LoadFailed, Loading } from '../lesson/NotReady'
import { Summary, SummaryButton } from '../lesson/Summary'

export function ReviewSession() {
  const [params] = useSearchParams()
  const requested = params.get('jenis')
  const kind = isPracticeKind(requested) ? requested : 'due'
  const unitParam = params.get('unit') ?? ''
  return <ReviewSessionInner key={`${kind}:${unitParam}`} kind={kind} unitParam={unitParam} />
}

function ReviewSessionInner({
  kind,
  unitParam,
}: {
  kind: Parameters<typeof buildPractice>[0]
  unitParam: string
}) {
  const navigate = useNavigate()
  // Ulang unit yang sudah tamat, dari bantalan paw di peta.
  const unitMeta = course.stages
    .flatMap((stage) => stage.units)
    .find((unit) => unit.id === unitParam)
  // Ulangan terjadwal dan ulang unit memakai hafalan asli, sama dengan tombol Mulai; latihan bebas memakai tampilan
  // admin semua dipelajari.
  const real = useActiveSrs()
  const shown = useActiveSrs(true)
  const srs = kind === 'due' || unitMeta ? real : shown
  const [start] = useState(() => ({ srs: srs.items, taught: srs.taught, now: Date.now() }))
  const pool = useAsync(async () => {
    const hasKn3 = Object.keys(start.srs).some((id) => id.startsWith('kn3-'))
    let dict = itemsById
    if (hasKn3) {
      const [kn3] = await Promise.all([
        import('@/services/local/kotobaN3Service').then((mod) => mod.loadKotobaN3Items()),
        ensureVoiceBuckets(bucketsForLevel('N3', 'kotoba-n3')),
      ])
      dict = { ...itemsById, ...kn3 }
    }
    const unitIds = unitMeta
      ? [unitMeta.id]
      : practiceUnits(kind, start.srs, dict, start.now, course)
    const units = await Promise.all(unitIds.map((id) => contentService.getUnit(id)))
    const questionsPool = units.flatMap(
      (unit) =>
        unit?.lessons.flatMap((lesson) =>
          lesson.sessions.flatMap((session) => session.questions),
        ) ?? [],
    )
    return { dict, questionsPool }
  }, [kind, start, unitMeta])
  const questions = useMemo(() => {
    if (pool.status !== 'ready' || !pool.data) return null
    const voiced = audioService.hasVoice
    const { dict, questionsPool } = pool.data
    return unitMeta
      ? buildUnitPractice(unitMeta.items, start.srs, dict, questionsPool, start.now, voiced)
      : buildPractice(kind, start.srs, dict, start.now, voiced, questionsPool, start.taught)
  }, [kind, start, unitMeta, pool.status, pool.data])
  const backPath = unitMeta ? '/belajar' : '/ulangan'
  const back = () => navigate(backPath)
  const [outcome, setOutcome] = useState<ReviewOutcome | null>(null)
  const [duration, setDuration] = useState(0)

  if (pool.status === 'failed') return <LoadFailed onRetry={pool.retry} back={backPath} />
  if (!questions) return <Loading />
  if (questions.length === 0) return <Navigate to={backPath} replace />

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
        items={pool.data?.dict ?? itemsById}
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
      outcome={outcome}
      perfect={perfect}
      stats={resultStats({
        xp: outcome.xpGained,
        accuracy,
        durationMs: duration,
        questions: questions.length,
      })}
      items={<span>{t.summary.leveledUp(outcome.leveledUp)}</span>}
      actions={<SummaryButton onClick={back} />}
    />
  )
}
