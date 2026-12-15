import { useMemo, useState } from 'react'
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router'
import type { ExamReward } from '@/components/exam/ExamFx'
import { ExamMode } from '@/components/exam/ExamMode'
import type { PlayerResult } from '@/components/player/LessonPlayer'
import type { Question } from '@/domain/content'
import type { TestOutcome } from '@/services/types'
import { AssessmentSummary } from '../lesson/AssessmentSummary'
import {
  attemptOf,
  CITY_RULE,
  phaseExamState,
  STAGE_RULE,
  type ExamSection,
} from '@/domain/examMode'
import { useAppState } from '@/hooks/useAppState'
import { progressService } from '@/services'
import { t } from '@/strings'
import { phaseExam } from '../lesson/pawExam'
import { StageExamRoute } from '../lesson/StageExamRoute'
import { phaseTarget, practiceOpen, type PhaseExamTarget } from './phaseTarget'

/**
 * Ujian tahap atau kota dalam mode ujian (Rancangan Ujian bagian 7): fase Dengar, Baca, Tulis. Percobaan resmi
 * menentukan kelulusan dan berjeda 24 jam setelah gagal; yang sudah lulus, sedang berjeda, atau dibuka sebagai
 * latihan tidak mengubah progres.
 */
export function PhaseExam({
  target,
  practice,
  back,
}: {
  target: PhaseExamTarget
  practice: boolean
  back: string
}) {
  const navigate = useNavigate()
  const { progress } = useAppState()
  const [state] = useState(() => phaseExamState(progress.units[target.examId], Date.now()))
  const official = !practice && state.official
  const rule = target.kind === 'city' ? CITY_RULE : STAGE_RULE
  const [reward, setReward] = useState<ExamReward | null>(null)
  const [started] = useState(() => Date.now())
  // Perayaan kota lama (AssessmentSummary) setelah percobaan resmi ujian kota yang lulus, sesudah layar hasil.
  const [celebration, setCelebration] = useState<{
    outcome: TestOutcome
    result: PlayerResult
    questions: Question[]
  } | null>(null)
  const [celebrating, setCelebrating] = useState(false)
  const sections: ExamSection[] = useMemo(
    () => phaseExam(target.pawIds, target.kind, state.attempts.length),
    [target, state.attempts.length],
  )
  if (!sections.length) return <Navigate to={back} replace />
  if (celebrating && celebration)
    return (
      <AssessmentSummary
        label={target.title}
        trophy
        title={t.assessment.cityPassed(target.cityName)}
        coverage={t.assessment.paws(target.pawIds.length)}
        outcome={celebration.outcome}
        result={celebration.result}
        questions={celebration.questions}
        passScore={rule.total}
        onRetry={() => navigate('/belajar')}
        onMap={() => navigate('/belajar')}
      />
    )
  return (
    <ExamMode
      title={official ? target.title : `${target.title} · ${t.exam.practice}`}
      badge={{ kind: 'city', kanji: target.cityKanji, name: target.cityName }}
      sections={sections}
      rule={rule}
      resultTitle={t.exam.resultOf(target.title)}
      practice={!official}
      reward={reward}
      onExit={() => (celebration ? setCelebrating(true) : navigate(back))}
      onFinished={(scores, answers, results) => {
        if (!official) return
        const attempt = attemptOf(`p${state.attempts.length}`, true, scores, Date.now(), rule)
        void progressService
          .completeStageExam({
            examId: target.examId,
            badge: target.badge,
            score: attempt.ratio,
            passScore: rule.total,
            passed: attempt.passed,
            attempt,
            answers,
          })
          .then((outcome) => {
            if (outcome.passed && target.kind === 'city')
              setCelebration({
                outcome,
                questions: results.flatMap(({ question }) =>
                  question.source ? [question.source] : [],
                ),
                result: {
                  accuracy: attempt.ratio,
                  perfect: attempt.ratio === 1,
                  durationMs: Date.now() - started,
                  answers: results.map(({ question, correct }) => ({
                    questionId: question.source?.id ?? question.id,
                    itemIds: question.items ?? [],
                    correct,
                  })),
                },
              })
            if (outcome.passed && (outcome.kobanGained > 0 || outcome.badges.length > 0))
              setReward({
                koban: outcome.kobanGained,
                badge: target.badge && outcome.badges.includes(target.badge) ? target.badge : null,
              })
          })
      }}
    />
  )
}

/** Latihan ujian tahap atau kota dari segmen Ujian: hanya yang tahapnya sudah tuntas atau ujiannya sudah lulus. */
export function PracticeExamRoute() {
  const { stageId = '' } = useParams()
  const target = phaseTarget(Number(stageId))
  const { progress } = useAppState()
  if (!target || !practiceOpen(progress, target, Number(stageId)))
    return <Navigate to="/ulangan" replace />
  return <PhaseExam target={target} practice back="/ulangan" />
}

/**
 * `/ujian-tahap/:stageId`: ujian kota peta Paw memakai mode ujian tiga fase; tahap kurikulum lama tetap memakai
 * pemutar pelajaran (StageExamRoute).
 */
export function StageExamSwitch() {
  const { stageId = '' } = useParams()
  const [search] = useSearchParams()
  const target = phaseTarget(Number(stageId))
  if (target?.kind === 'city')
    return <PhaseExam target={target} practice={search.has('latihan')} back="/belajar" />
  return <StageExamRoute />
}
