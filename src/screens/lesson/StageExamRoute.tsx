import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { LessonPlayer, type PlayerResult } from '@/components/player/LessonPlayer'
import { Button } from '@/components/ui'
import { STAGE_COSTUMES } from '@/domain/costume'
import { BADGE_IDS, type BadgeId } from '@/domain/progressModel'
import { varyTest } from '@/domain/sessionVariety'
import { useAppState } from '@/hooks/useAppState'
import { useAsync } from '@/hooks/useAsync'
import { useStats } from '@/hooks/useStats'
import { audioService, contentService, progressService } from '@/services'
import { course, itemsById } from '@/services/local/contentService'
import type { TestOutcome } from '@/services/types'
import { t } from '@/strings/id'
import { CatGrew } from './CatGrew'
import { formatDuration } from './format'
import { Loading, NotReady } from './NotReady'
import { Summary } from './Summary'
import { UnitPassed } from './UnitPassed'

type Phase = 'play' | 'result' | 'grew'

const isBadge = (value: string | undefined): value is BadgeId =>
  (BADGE_IDS as readonly string[]).includes(value ?? '')

export function StageExamRoute() {
  const { stageId = '' } = useParams()
  const navigate = useNavigate()
  const { cat } = useStats()
  const stage = course.stages.find((entry) => String(entry.id) === stageId)
  const examId = stage?.exam?.id ?? ''
  const exam = useAsync(() => contentService.getExam(examId), [examId])
  const { progress } = useAppState()
  const [passedBefore] = useState(() => progress.units[examId]?.status === 'completed')
  const [attempt, setAttempt] = useState(0)
  const [phase, setPhase] = useState<Phase>('play')
  const [outcome, setOutcome] = useState<TestOutcome | null>(null)
  const [duration, setDuration] = useState(0)
  const source = exam.data?.questions
  // Setiap percobaan mendapat urutan dan bentuk soal yang berbeda.
  const questions = useMemo(
    () => (source ? varyTest(source, audioService.hasVoice) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [source, attempt],
  )

  if (!stage?.exam) return <NotReady />
  if (exam.status === 'loading') return <Loading />
  if (!exam.data) return <NotReady />
  const content = exam.data
  const badge = stage.exam.badge

  const finish = async (result: PlayerResult) => {
    const next = await progressService.completeStageExam({
      examId: content.id,
      badge: isBadge(badge) ? badge : null,
      score: result.accuracy,
      answers: result.answers.map((answer) => ({
        itemIds: answer.itemIds,
        correct: answer.correct,
      })),
      passScore: content.passScore,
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
        label={stage.exam.title}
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

  if (outcome.passed) {
    const costume = STAGE_COSTUMES[stage.id]
    return (
      <UnitPassed
        costume={costume && !passedBefore ? { id: costume, special: true } : undefined}
        label={t.unitPassed.examLabel}
        title={t.unitPassed.examTitle(stage.id)}
        count={{ label: t.unitPassed.units, value: stage.units.length }}
        next={null}
        nextLabel={t.common.continue}
        outcome={outcome}
        stage={cat.stage}
        onNext={() =>
          outcome.cat.before !== outcome.cat.after ? setPhase('grew') : navigate('/belajar')
        }
        onMap={() => navigate('/belajar')}
      />
    )
  }

  return (
    <Summary
      title={t.summary.testFailed}
      subtitle={t.summary.testFailedBody(Math.round(outcome.score * 100))}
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
