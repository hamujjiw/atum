import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { LessonPlayer, type PlayerResult } from '@/components/player/LessonPlayer'
import { LEVEL_EXAM_PASS, levelExamOf, levelExamQuestions } from '@/domain/levelExam'
import { varyTest } from '@/domain/sessionVariety'
import { useAdmin } from '@/hooks/useAdmin'
import { useAppState } from '@/hooks/useAppState'
import { useAsync } from '@/hooks/useAsync'
import { audioService, progressService } from '@/services'
import { course, itemsById } from '@/services/local/contentService'
import type { TestOutcome } from '@/services/types'
import { t } from '@/strings'
import { LoginPrompt } from '../login/LoginPrompt'
import { loadExam } from './pawExam'
import { Loading, NotReady } from './NotReady'
import { AssessmentSummary } from './AssessmentSummary'

export function LevelExamRoute() {
  const { level = '' } = useParams()
  const navigate = useNavigate()
  const { progress, auth } = useAppState()
  const admin = useAdmin()
  const checkpoint = levelExamOf(course, progress, level, admin)
  const ids = checkpoint?.examIds ?? []
  const exams = useAsync(() => Promise.all(ids.map((id) => loadExam(id))), [ids.join()])
  const [attempt, setAttempt] = useState(0)
  const [outcome, setOutcome] = useState<TestOutcome | null>(null)
  const [result, setResult] = useState<PlayerResult | null>(null)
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
    setResult(result)
    setOutcome(next)
  }
  if (!outcome || !result)
    return (
      <LessonPlayer
        key={attempt}
        questions={questions}
        items={itemsById}
        mode="test"
        muteChoiceAudio
        label={t.jlpt.exam(level)}
        labelTone="gold"
        onExit={() => navigate('/belajar')}
        onFinish={finish}
      />
    )

  return (
    <AssessmentSummary
      label={t.jlpt.exam(level)}
      title={t.assessment.finished}
      coverage={t.jlpt.exam(level)}
      gold
      outcome={outcome}
      result={result}
      questions={questions}
      passScore={LEVEL_EXAM_PASS}
      onRetry={retry}
      onMap={() => navigate('/belajar')}
    />
  )
}
