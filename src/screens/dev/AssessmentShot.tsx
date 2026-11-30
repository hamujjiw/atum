import { useNavigate, useSearchParams } from 'react-router'
import type { PlayerResult } from '@/components/player/LessonPlayer'
import { presetState } from '@/demo/presets'
import { levelExamOf, levelExamQuestions } from '@/domain/levelExam'
import { useAsync } from '@/hooks/useAsync'
import { AssessmentSummary } from '@/screens/lesson/AssessmentSummary'
import { Loading, NotReady } from '@/screens/lesson/NotReady'
import { loadExam } from '@/screens/lesson/pawExam'
import { allPawStageExams } from '@/domain/pawMap'
import { contentService } from '@/services'
import { course } from '@/services/local/contentService'
import type { TestOutcome } from '@/services/types'
import { t } from '@/strings'

/** Demo-only visual fixture; no score, practice, or reward is persisted. */
export function AssessmentShot() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const mode = params.get('mode') ?? 'city'
  const content = useAsync(async () => {
    if (mode === 'stage') return (await loadExam(allPawStageExams[0]!.id))?.questions ?? []
    if (mode === 'unit') return (await contentService.getUnit('f-u1'))?.test?.questions ?? []
    if (mode === 'n5') {
      const checkpoint = levelExamOf(course, presetState('pawSelesai').progress, 'N5')!
      const exams = await Promise.all(checkpoint.examIds.map(loadExam))
      return levelExamQuestions(exams.filter((exam) => exam !== null))
    }
    return (await loadExam('paw-fukuoka-ujian'))?.questions ?? []
  }, [mode])
  if (content.status === 'loading') return <Loading />
  const questions = content.data
  if (!questions?.length) return <NotReady />
  const requested = Number(params.get('score') ?? 83)
  const correct = Math.round((Math.min(100, Math.max(0, requested)) / 100) * questions.length)
  const result: PlayerResult = {
    accuracy: correct / questions.length,
    perfect: correct === questions.length,
    durationMs: 198000,
    answers: questions.map((question, index) => ({
      questionId: question.id,
      itemIds: question.items,
      correct: index < correct,
    })),
  }
  const previousBest = params.has('before') ? Number(params.get('before')) / 100 : undefined
  const passed = result.accuracy >= 0.8
  const reward = passed && (previousBest === undefined || previousBest < 0.8)
  const outcome: TestOutcome = {
    passed,
    score: result.accuracy,
    previousBest,
    xpGained: reward ? 50 : 0,
    xpTotal: 1190,
    newItems: { kana: 0, kanji: 0, vocab: 0, pattern: 0 },
    goal: { before: 1, done: 2, target: 2, reachedNow: true },
    streak: { current: 7, increased: true },
    badges: reward ? ['streak-7'] : [],
    kobanGained: reward ? 30 : 0,
    kobanToday: 5,
    kobanBefore: 5,
    kobanCapped: false,
  }
  return (
    <AssessmentSummary
      label={
        mode === 'stage'
          ? t.unitPassed.examLabel
          : mode === 'n5'
            ? t.jlpt.exam('N5')
            : mode === 'unit'
              ? t.assessment.lessons(4)
              : 'Ujian Fukuoka'
      }
      title={
        mode === 'stage'
          ? t.unitPassed.examTitle(1)
          : mode === 'n5'
            ? t.assessment.finished
            : mode === 'unit'
              ? t.unitPassed.title('1')
              : t.assessment.cityPassed('Fukuoka')
      }
      coverage={
        mode === 'stage'
          ? t.assessment.paws(2)
          : mode === 'unit'
            ? t.assessment.lessons(4)
            : mode === 'n5'
              ? t.jlpt.exam('N5')
              : t.assessment.paws(18)
      }
      outcome={outcome}
      result={result}
      questions={questions}
      passScore={0.8}
      gold={mode === 'n5'}
      trophy={mode === 'city'}
      onRetry={() =>
        navigate(
          mode === 'n5'
            ? '/ujian-jlpt/N5'
            : mode === 'unit'
              ? '/ulangan-unit/f-u1'
              : '/ujian-tahap/1009',
        )
      }
      onMap={() => navigate('/belajar')}
    />
  )
}
