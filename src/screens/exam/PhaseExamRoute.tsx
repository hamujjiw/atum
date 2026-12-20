import { useEffect, useMemo, useState } from 'react'
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router'
import { BootSplash } from '@/app/BootSplash'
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
  sectionLine,
  STAGE_RULE,
  type ExamSection,
} from '@/domain/examMode'
import { citiesOf, cityStages, HIDDEN_CITIES, isUpcomingLevel } from '@/domain/city'
import { pawMapDone } from '@/domain/pawMap'
import { useAdmin } from '@/hooks/useAdmin'
import { useAdminPending } from '@/hooks/useAdminPending'
import { useAppState } from '@/hooks/useAppState'
import { progressService } from '@/services'
import { course } from '@/services/local/contentService'
import { markGuestLessonUsed } from '@/services/local/progressService'
import { t } from '@/strings'
import { NotReady } from '../lesson/NotReady'
import { gradePawTicketWrite, phaseExam } from '../lesson/pawExam'
import { StageExamRoute } from '../lesson/StageExamRoute'
import { phaseTarget, practiceOpen, type PhaseExamTarget } from './phaseTarget'

/**
 * Ujian tahap atau kota dalam mode ujian (Rancangan Ujian bagian 7): fase Dengar, Baca, Tulis. Percobaan resmi
 * menentukan kelulusan dan berjeda 24 jam setelah gagal; yang sudah lulus, sedang berjeda, atau dibuka sebagai
 * latihan tidak mengubah progres.
 */
const PRACTICE_KEY = (examId: string) => `atum:phase-practice:${examId}`

function readPracticeOffset(examId: string): number {
  try {
    const raw = Number(window.localStorage.getItem(PRACTICE_KEY(examId)))
    return Number.isInteger(raw) && raw >= 0 ? raw : 0
  } catch {
    return Math.floor(Math.random() * 1_000_000)
  }
}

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
  // Mode latihan tidak menambah riwayat resmi, jadi simpan penghitung lokal agar tiap buka latihan mendapat set baru.
  const [practiceOffset] = useState(() => (official ? 0 : readPracticeOffset(target.examId)))
  useEffect(() => {
    if (official) return
    try {
      window.localStorage.setItem(PRACTICE_KEY(target.examId), String(practiceOffset + 1))
    } catch {
      // Penyimpanan lokal tidak tersedia (mode privat): fallback acak sudah dipakai saat membaca.
    }
  }, [official, practiceOffset, target.examId])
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
  const seed = official
    ? state.attempts.length < 20
      ? state.attempts.length
      : (state.attempts.at(-1)?.at ?? state.attempts.length)
    : state.attempts.length + 1 + practiceOffset
  const pawKey = target.pawIds.join(',')
  const sections: ExamSection[] = useMemo(
    () => phaseExam(target.pawIds, target.kind, seed),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [pawKey, target.kind, seed],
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
        skillCutoffs={{
          listening: sectionLine(rule, 'dengar') || null,
          reading: sectionLine(rule, 'baca') || null,
          sentences: sectionLine(rule, 'tulis') || null,
        }}
        gradeTyped={gradePawTicketWrite}
        onRetry={() => navigate('/belajar')}
        onMap={() => navigate('/belajar')}
      />
    )
  return (
    <ExamMode
      title={official ? target.title : `${target.title} (${t.exam.practice})`}
      badge={{ kind: 'city', kanji: target.cityKanji, name: target.cityName }}
      sections={sections}
      rule={rule}
      resultTitle={t.exam.resultOf(target.title)}
      practice={!official}
      reward={reward}
      onExit={() => (celebration ? setCelebrating(true) : navigate(back))}
      onFinished={(scores, answers, results) => {
        if (!official) {
          markGuestLessonUsed()
          return
        }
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
  const admin = useAdmin()
  const cityMeta = target ? citiesOf(course).find((entry) => entry.id === target.city) : undefined
  const blocked =
    !admin &&
    target !== null &&
    (HIDDEN_CITIES.includes(target.city) ||
      isUpcomingLevel(cityMeta?.jlptLevel ?? '') ||
      !practiceOpen(progress, target, Number(stageId), admin))
  if (useAdminPending(blocked)) return <BootSplash overlay />
  if (!target || blocked || !practiceOpen(progress, target, Number(stageId), admin))
    return <Navigate to="/ulangan" replace />
  return <PhaseExam key={target.examId} target={target} practice back="/ulangan" />
}

/**
 * `/ujian-tahap/:stageId`: ujian kota peta Paw memakai mode ujian tiga fase; tahap kurikulum lama tetap memakai
 * pemutar pelajaran (StageExamRoute).
 */
export function StageExamSwitch() {
  const { stageId = '' } = useParams()
  const [search] = useSearchParams()
  const { progress } = useAppState()
  const admin = useAdmin()
  const target = phaseTarget(Number(stageId))
  const cityBlocked = (() => {
    if (target?.kind !== 'city' || admin) return false
    const cityMeta = citiesOf(course).find((entry) => entry.id === target.city)
    const released =
      !HIDDEN_CITIES.includes(target.city) && !isUpcomingLevel(cityMeta?.jlptLevel ?? '')
    if (!released) return true
    const legacyUnits = cityStages(course, target.city).flatMap((stage) => stage.units)
    const legacyCityDone =
      legacyUnits.length > 0 &&
      legacyUnits.every((unit) => progress.units[unit.id]?.status === 'completed')
    const unlocked =
      progress.units[target.examId]?.status === 'completed' ||
      pawMapDone(progress, target.city) ||
      legacyCityDone
    return !unlocked
  })()
  if (useAdminPending(cityBlocked)) return <BootSplash overlay />
  if (target?.kind === 'city') {
    if (cityBlocked) return <NotReady />
    const practice = search.has('latihan')
    return (
      <PhaseExam
        key={`${target.examId}:${practice ? '1' : '0'}`}
        target={target}
        practice={practice}
        back="/belajar"
      />
    )
  }
  return <StageExamRoute />
}
