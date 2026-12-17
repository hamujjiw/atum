import { useMemo, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router'
import { LessonPlayer, type PlayerResult } from '@/components/player/LessonPlayer'
import { BADGE_IDS, type BadgeId } from '@/domain/progressModel'
import {
  citiesOf,
  cityOfStage,
  cityStages,
  HIDDEN_CITIES,
  isUpcomingLevel,
  stageNumber,
} from '@/domain/city'
import {
  PAW_MAP_CITIES,
  pawCityExamId,
  pawCityFinalStage,
  pawMapDone,
  pawsOfCity,
} from '@/domain/pawMap'
import { varyTest } from '@/domain/sessionVariety'
import { useAdmin } from '@/hooks/useAdmin'
import { useAppState } from '@/hooks/useAppState'
import { useAsync } from '@/hooks/useAsync'
import { useCourseView } from '@/hooks/useCourseView'
import { audioService, progressService } from '@/services'
import { course, itemsById } from '@/services/local/contentService'
import type { TestOutcome } from '@/services/types'
import { t } from '@/strings'
import { LoginPrompt } from '../login/LoginPrompt'
import { LoadFailed, Loading, NotReady } from './NotReady'
import { loadExam } from './pawExam'
import { AssessmentSummary } from './AssessmentSummary'

type Phase = 'play' | 'result'

const isBadge = (value: string | undefined): value is BadgeId =>
  (BADGE_IDS as readonly string[]).includes(value ?? '')

export function StageExamRoute() {
  const { stageId = '' } = useParams()
  return <StageExamInner key={stageId} stageId={stageId} />
}

function StageExamInner({ stageId }: { stageId: string }) {
  const navigate = useNavigate()
  const location = useLocation()
  const { auth, progress } = useAppState()
  const admin = useAdmin()
  const view = useCourseView(true)
  const pawCity = PAW_MAP_CITIES.find((city) => stageId === String(pawCityFinalStage(city)))
  const pawFinal = pawCity !== undefined
  const legacyFinal = pawCity ? cityStages(course, pawCity).at(-1) : undefined
  // Ujian kota peta Paw memakai judul dan lencana ujian kota lama, dengan soal dari Paw kota itu.
  const stage =
    pawCity && legacyFinal?.exam
      ? { ...legacyFinal, exam: { ...legacyFinal.exam, id: pawCityExamId(pawCity) } }
      : course.stages.find((entry) => String(entry.id) === stageId)
  const examId = stage?.exam?.id ?? ''
  const cityId = stage ? cityOfStage(course, stage) : null
  const city = cityId ? citiesOf(course).find((entry) => entry.id === cityId) : undefined
  const released =
    cityId !== null && !HIDDEN_CITIES.includes(cityId) && !isUpcomingLevel(city?.jlptLevel ?? '')
  const allowed = (() => {
    if (!stage?.exam || !cityId) return false
    if (admin) return true
    if (!released) return false
    if (pawCity) {
      const legacyUnits = cityStages(course, pawCity).flatMap((entry) => entry.units)
      const legacyCityDone =
        legacyUnits.length > 0 &&
        legacyUnits.every((unit) => progress.units[unit.id]?.status === 'completed')
      return (
        progress.units[stage.exam.id]?.status === 'completed' ||
        pawMapDone(progress, pawCity) ||
        legacyCityDone
      )
    }
    const stageView = view.stages.find((entry) => entry.meta.id === stage.id)
    return (
      stageView?.exam !== null &&
      stageView?.exam !== undefined &&
      stageView.exam.status !== 'locked'
    )
  })()
  const canLoad = Boolean(stage?.exam) && (admin || allowed)
  const exam = useAsync(
    () => (canLoad ? loadExam(examId) : Promise.resolve(null)),
    [examId, canLoad],
  )
  const [attempt, setAttempt] = useState(0)
  const [phase, setPhase] = useState<Phase>('play')
  const [outcome, setOutcome] = useState<TestOutcome | null>(null)
  const [result, setResult] = useState<PlayerResult | null>(null)
  const [showLogin, setShowLogin] = useState(false)
  const source = exam.data?.questions
  // Setiap percobaan mendapat urutan dan bentuk soal yang berbeda.
  const questions = useMemo(
    () => (source ? varyTest(source, audioService.hasVoice) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [source, attempt],
  )

  if (!stage?.exam) return <NotReady />
  if (!outcome && !admin && !allowed) return <NotReady />
  if (exam.status === 'loading') return <Loading />
  if (exam.status === 'failed') return <LoadFailed onRetry={exam.retry} />
  if (!exam.data) return <NotReady />
  const content = exam.data
  const badge = stage.exam.badge
  const cityFinal = cityStages(course, cityOfStage(course, stage)).at(-1)?.id === stage.id
  const unitCount = pawCity ? pawsOfCity(pawCity).length : stage.units.length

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
    setResult(result)
    setPhase('result')
  }

  const restart = () => {
    setAttempt((value) => value + 1)
    setPhase('play')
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

  if (!outcome || !result) return <Loading />
  return (
    <>
      <AssessmentSummary
        label={stage.exam.title}
        trophy={cityFinal}
        title={
          cityFinal && city
            ? t.assessment.cityPassed(city.name)
            : t.unitPassed.examTitle(stageNumber(stage))
        }
        coverage={pawFinal ? t.assessment.paws(unitCount) : t.assessment.units(unitCount)}
        outcome={outcome}
        result={result}
        questions={questions}
        passScore={content.passScore}
        onRetry={() => {
          if (!admin && auth.status === 'guest' && progress.guestLessonUsed) {
            setShowLogin(true)
            return
          }
          restart()
        }}
        onMap={() => navigate('/belajar')}
      />
      <LoginPrompt
        open={showLogin}
        required
        returnTo={`${location.pathname}${location.search}`}
        onClose={() => navigate('/belajar')}
        onLinked={() => {
          setShowLogin(false)
          restart()
        }}
      />
    </>
  )
}
