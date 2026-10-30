import { useMemo, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router'
import { Button } from '@/components/ui'
import { LessonPlayer, type PlayerResult } from '@/components/player/LessonPlayer'
import { completedBetween } from '@/domain/costume'
import { findUnit, nextUnit } from '@/domain/courseView'
import { varyTest } from '@/domain/sessionVariety'
import { useAppState } from '@/hooks/useAppState'
import { useAsync } from '@/hooks/useAsync'
import { usePuzzleSeed } from '@/hooks/useMascot'
import { useStats } from '@/hooks/useStats'
import { audioService, contentService, progressService } from '@/services'
import { course, itemsById } from '@/services/local/contentService'
import type { TestOutcome } from '@/services/types'
import { t } from '@/strings'
import { CatGrew } from './CatGrew'
import { Loading, NotReady } from './NotReady'
import { formatDuration } from './format'
import { Summary } from './Summary'
import { UnitPassed } from './UnitPassed'

type Phase = 'play' | 'result' | 'grew'

export function UnitTestRoute() {
  const { unitId = '' } = useParams()
  const [search] = useSearchParams()
  const skip = search.get('lompat') === '1'
  const navigate = useNavigate()
  const { cat } = useStats()
  const meta = findUnit(course, unitId)
  const unit = useAsync(() => contentService.getUnit(unitId), [unitId])
  const { progress } = useAppState()
  const seed = usePuzzleSeed()
  // Progres sebelum tes: lulus tes lompat menghitung semua sesi unit, jadi bisa melengkapi kostum.
  const [before] = useState(() => progress)
  const [attempt, setAttempt] = useState(0)
  const [phase, setPhase] = useState<Phase>('play')
  const [outcome, setOutcome] = useState<TestOutcome | null>(null)
  const [duration, setDuration] = useState(0)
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
    setDuration(result.durationMs)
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
        romajiMode={meta.romajiMode}
        onExit={() => navigate('/belajar')}
        onFinish={finish}
      />
    )
  }

  if (!outcome) return <Loading />

  if (phase === 'grew') {
    return (
      <CatGrew
        from={outcome.cat.before}
        xp={outcome.xpTotal}
        onContinue={() => navigate('/belajar')}
      />
    )
  }

  const afterPass = () =>
    outcome.cat.before !== outcome.cat.after ? setPhase('grew') : navigate('/belajar')

  if (outcome.passed) {
    const costume = completedBetween(course, before, progress, seed)[0]
    return (
      <UnitPassed
        costume={costume ? { id: costume, special: false } : undefined}
        label={t.unitPassed.label}
        title={t.unitPassed.title(meta.code)}
        canDo={meta.goal}
        count={{ label: t.unitPassed.lessons, value: meta.lessons.length }}
        nextLabel={nextUnit(course, unitId) ? t.unitPassed.nextUnit : t.common.continue}
        next={nextUnit(course, unitId)}
        outcome={outcome}
        stage={cat.stage}
        onNext={afterPass}
        onMap={() => navigate('/belajar')}
      />
    )
  }

  return (
    <Summary
      title={t.summary.testFailed}
      subtitle={(skip ? t.summary.skipFailedBody : t.summary.testFailedBody)(
        Math.round(outcome.score * 100),
      )}
      outcome={outcome}
      stage={cat.stage}
      mood="sad"
      stats={[
        { label: t.summary.xp, value: String(outcome.xpGained), tone: 'xp' },
        { label: t.summary.score, value: `${Math.round(outcome.score * 100)}%`, tone: 'acc' },
        { label: t.summary.time, value: formatDuration(duration), tone: 'time' },
      ]}
      actions={
        <>
          <Button
            block
            autoFocus
            onClick={() => {
              setAttempt((value) => value + 1)
              setPhase('play')
            }}
          >
            {t.summary.retryTest}
          </Button>
          <Button block variant="ghost" onClick={() => navigate('/belajar')}>
            {t.summary.backToMap}
          </Button>
        </>
      }
    />
  )
}
