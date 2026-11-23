import { useMemo, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router'
import { LessonPlayer, type PlayerResult } from '@/components/player/LessonPlayer'
import { findUnit, nextUnit } from '@/domain/courseView'
import { varyTest } from '@/domain/sessionVariety'
import { useAsync } from '@/hooks/useAsync'
import { audioService, contentService, progressService } from '@/services'
import { course, itemsById } from '@/services/local/contentService'
import type { TestOutcome } from '@/services/types'
import { t } from '@/strings'
import { Loading, NotReady } from './NotReady'
import { AssessmentSummary } from './AssessmentSummary'

type Phase = 'play' | 'result'

export function UnitTestRoute() {
  const { unitId = '' } = useParams()
  const [search] = useSearchParams()
  const skip = search.get('lompat') === '1'
  const navigate = useNavigate()
  const meta = findUnit(course, unitId)
  const unit = useAsync(() => contentService.getUnit(unitId), [unitId])
  const [attempt, setAttempt] = useState(0)
  const [phase, setPhase] = useState<Phase>('play')
  const [outcome, setOutcome] = useState<TestOutcome | null>(null)
  const [result, setResult] = useState<PlayerResult | null>(null)
  const source = unit.data?.test?.questions
  // Setiap percobaan mendapat urutan dan bentuk soal yang berbeda.
  const questions = useMemo(
    () => (source ? varyTest(source, audioService.hasVoice) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [source, attempt],
  )

  if (!meta) return <NotReady />
  if (unit.status === 'loading') return <Loading />
  const test = unit.data?.test
  if (!test) return <NotReady />

  const finish = async (result: PlayerResult) => {
    const next = await progressService.completeUnitTest({
      unitId,
      score: result.accuracy,
      passScore: test.passScore,
      durationMs: result.durationMs,
      answers: result.answers.map((answer) => ({
        itemIds: answer.itemIds,
        correct: answer.correct,
      })),
      skip,
    })
    setOutcome(next)
    setResult(result)
    setPhase('result')
  }

  if (phase === 'play') {
    return (
      <LessonPlayer
        key={attempt}
        questions={questions}
        items={itemsById}
        mode="test"
        label={skip ? t.summary.skipLabel(meta.code) : meta.test.title}
        onExit={() => navigate('/belajar')}
        onFinish={finish}
      />
    )
  }

  if (!outcome || !result) return <Loading />
  const next = nextUnit(course, unitId)
  return (
    <AssessmentSummary
      label={skip ? t.summary.skipLabel(meta.code) : meta.test.title}
      title={t.unitPassed.title(meta.code)}
      coverage={t.assessment.lessons(meta.lessons.length)}
      canDo={meta.goal}
      destination={next ? `${next.code} · ${next.title}` : undefined}
      nextLabel={next ? t.unitPassed.nextUnit : t.common.continue}
      outcome={outcome}
      result={result}
      questions={questions}
      passScore={test.passScore}
      onRetry={() => {
        setAttempt((value) => value + 1)
        setPhase('play')
      }}
      onMap={() => navigate('/belajar')}
    />
  )
}
