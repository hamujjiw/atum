import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { LessonPlayer, type PlayerResult } from '@/components/player/LessonPlayer'
import { Button } from '@/components/ui'
import { LEVEL_EXAM_PASS, levelExamOf, levelExamQuestions } from '@/domain/levelExam'
import { varyTest } from '@/domain/sessionVariety'
import { useAppState } from '@/hooks/useAppState'
import { useAsync } from '@/hooks/useAsync'
import { audioService, contentService, progressService } from '@/services'
import { course, itemsById } from '@/services/local/contentService'
import type { TestOutcome } from '@/services/types'
import { t } from '@/strings'
import { LoginPrompt } from '../login/LoginPrompt'
import { formatDuration } from './format'
import { Loading, NotReady } from './NotReady'
import { Summary } from './Summary'

export function LevelExamRoute() {
  const { level = '' } = useParams()
  const navigate = useNavigate()
  const { progress, auth } = useAppState()
  const checkpoint = levelExamOf(course, progress, level)
  const ids = checkpoint?.examIds ?? []
  const exams = useAsync(
    () => Promise.all(ids.map((id) => contentService.getExam(id))),
    [ids.join()],
  )
  const [attempt, setAttempt] = useState(0)
  const [outcome, setOutcome] = useState<TestOutcome | null>(null)
  const [duration, setDuration] = useState(0)
  const questions = useMemo(
    () =>
      exams.data?.every((exam) => exam !== null)
        ? varyTest(levelExamQuestions(exams.data), audioService.hasVoice)
        : [],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [exams.data, attempt],
  )
  if (!checkpoint?.unlocked) return <NotReady />
  if (auth.status === 'guest' && progress.guestLessonUsed)
    return (
      <LoginPrompt
        open
        required
        returnTo={`/ujian-jlpt/${level}`}
        onClose={() => navigate('/profil')}
      />
    )
  if (exams.status === 'loading') return <Loading />
  if (!exams.data || exams.data.length !== ids.length || !questions.length) return <NotReady />

  const retry = () => {
    setAttempt((value) => value + 1)
    setOutcome(null)
  }
  const finish = async (result: PlayerResult) => {
    const next = await progressService.completeStageExam({
      examId: checkpoint.id,
      badge: null,
      score: result.accuracy,
      passScore: LEVEL_EXAM_PASS,
      answers: result.answers.map((answer) => ({
        itemIds: answer.itemIds,
        correct: answer.correct,
      })),
    })
    setDuration(result.durationMs)
    setOutcome(next)
  }
  if (!outcome)
    return (
      <LessonPlayer
        key={attempt}
        questions={questions}
        items={itemsById}
        mode="test"
        label={t.jlpt.exam(level)}
        labelTone="gold"
        onExit={() => navigate('/belajar')}
        onFinish={finish}
      />
    )

  return (
    <Summary
      title={outcome.passed ? t.jlpt.complete : t.summary.testFailed}
      subtitle={t.jlpt.exam(level)}
      outcome={outcome}
      mood={outcome.passed ? 'cheer' : 'sad'}
      stats={[
        { label: t.summary.xp, value: String(outcome.xpGained), tone: 'xp' },
        { label: t.summary.score, value: `${Math.round(outcome.score * 100)}%`, tone: 'acc' },
        { label: t.summary.time, value: formatDuration(duration), tone: 'time' },
      ]}
      actions={
        <>
          <Button block autoFocus onClick={retry}>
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
