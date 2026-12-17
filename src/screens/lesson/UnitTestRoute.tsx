import { useMemo, useState } from 'react'
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router'
import { LessonPlayer, type PlayerResult } from '@/components/player/LessonPlayer'
import { citiesOf, cityOfStage, HIDDEN_CITIES, isUpcomingLevel } from '@/domain/city'
import { findUnit, nextUnit } from '@/domain/courseView'
import { pawEvidence } from '@/domain/paw01'
import { paw02Ready } from '@/domain/paw02'
import { coursePaw, coursePawReady } from '@/domain/pawCourse'
import { allMapPaws, isPawId, pawCityOf, pawCityPaws, pawReleased } from '@/domain/pawMap'
import { varyTest } from '@/domain/sessionVariety'
import { useAdmin } from '@/hooks/useAdmin'
import { useAppState } from '@/hooks/useAppState'
import { useAsync } from '@/hooks/useAsync'
import { useCourseView } from '@/hooks/useCourseView'
import { audioService, contentService, progressService } from '@/services'
import { course, itemsById } from '@/services/local/contentService'
import type { TestOutcome } from '@/services/types'
import { t } from '@/strings'
import { LoginPrompt } from '../login/LoginPrompt'
import { LoadFailed, Loading, NotReady } from './NotReady'
import { AssessmentSummary } from './AssessmentSummary'
import { pawSkipExam } from './pawExam'

/** Data tampil satu Paw untuk tes lompatnya: nomor Paw sebagai kode unit. */
function pawMeta(pawId: string) {
  const index = allMapPaws.findIndex((paw) => paw.id === pawId)
  if (index === -1) return undefined
  const code = String(Number(pawId.replace('paw-', '')) || index + 1)
  return {
    code,
    goal: '',
    lessons: allMapPaws[index]!.steps,
    test: { title: t.summary.skipLabel(code) },
  }
}

type Phase = 'play' | 'result'

export function UnitTestRoute() {
  const { unitId = '' } = useParams()
  const [search] = useSearchParams()
  const skip = search.get('lompat') === '1'
  return <UnitTestInner key={`${unitId}:${skip ? '1' : '0'}`} unitId={unitId} skip={skip} />
}

function UnitTestInner({ unitId, skip }: { unitId: string; skip: boolean }) {
  const navigate = useNavigate()
  const location = useLocation()
  const { auth, progress } = useAppState()
  const admin = useAdmin()
  const view = useCourseView(true)
  const [attempt, setAttempt] = useState(0)
  const [phase, setPhase] = useState<Phase>('play')
  const [outcome, setOutcome] = useState<TestOutcome | null>(null)
  const [result, setResult] = useState<PlayerResult | null>(null)
  const [showLogin, setShowLogin] = useState(false)
  const isPaw = isPawId(unitId)
  const pawCity = isPaw ? pawCityOf(unitId) : null
  const legacyStage = !isPaw
    ? course.stages.find((entry) => entry.units.some((entryUnit) => entryUnit.id === unitId))
    : undefined
  const legacyCityId = legacyStage ? cityOfStage(course, legacyStage) : null
  const legacyCityMeta = legacyCityId
    ? citiesOf(course).find((entry) => entry.id === legacyCityId)
    : undefined
  const unitView = !isPaw
    ? view.stages.flatMap((stage) => stage.units).find((entry) => entry.meta.id === unitId)
    : undefined
  const allowed = isPaw
    ? (() => {
        if (!pawReleased(unitId, admin)) return false
        if (admin) return true
        if (!pawCity || !skip || pawEvidence(progress, 'palm', unitId)) return false
        const cityMeta = citiesOf(course).find((entry) => entry.id === pawCity)
        if (isUpcomingLevel(cityMeta?.jlptLevel ?? '')) return false
        const cityView = view.cities.find((entry) => entry.meta.id === pawCity)
        if (!cityView?.unlocked) return false
        if (pawCityPaws[pawCity][0]?.id === unitId || unitId === 'paw-01') return true
        if (unitId === 'paw-02') return paw02Ready(progress)
        const courseEntry = coursePaw(unitId)
        return Boolean(courseEntry && coursePawReady(courseEntry, progress))
      })()
    : (() => {
        if (!unitView || !legacyCityId) return false
        if (admin) return true
        if (
          HIDDEN_CITIES.includes(legacyCityId) ||
          isUpcomingLevel(legacyCityMeta?.jlptLevel ?? '')
        )
          return false
        if (skip)
          return (
            unitView.status === 'current' &&
            unitView.test.status === 'locked' &&
            unitView.meta.test.playable
          )
        return unitView.test.status !== 'locked'
      })()
  const canLoadPaw = isPaw && (outcome !== null || admin || allowed)
  const canLoadLegacy = !isPaw && Boolean(unitView) && (outcome !== null || admin || allowed)
  // Ambil sampel baru dari seluruh bank Paw setiap kali pengguna mencoba ulang tes lompat.
  const paw = useMemo(
    () => (canLoadPaw ? pawSkipExam(unitId) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [canLoadPaw, unitId, attempt],
  )
  const meta = isPaw ? pawMeta(unitId) : findUnit(course, unitId)
  const unit = useAsync(
    () => (canLoadLegacy ? contentService.getUnit(unitId) : Promise.resolve(null)),
    [unitId, canLoadLegacy],
  )
  const source = paw ? paw.questions : unit.data?.test?.questions
  // Setiap percobaan mendapat urutan dan bentuk soal yang berbeda.
  const questions = useMemo(
    () => (source ? varyTest(source, audioService.hasVoice) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [source, attempt],
  )

  if (!meta) return <NotReady />
  // Paw hanya bisa dilompati dari lembar unitnya (?lompat=1); ulangannya tetap telapak di peta.
  if (isPaw && !skip) return <NotReady />
  if (!outcome && !admin && !allowed) return <NotReady />
  if (!isPaw && unit.status === 'loading') return <Loading />
  if (!isPaw && unit.status === 'failed') return <LoadFailed onRetry={unit.retry} />
  const test = paw ?? unit.data?.test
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
        label={skip ? t.summary.skipLabel(meta.code) : meta.test.title}
        onExit={() => navigate('/belajar')}
        onFinish={finish}
      />
    )
  }

  if (!outcome || !result) return <Loading />
  const next = isPaw ? null : nextUnit(course, unitId)
  return (
    <>
      <AssessmentSummary
        label={skip ? t.summary.skipLabel(meta.code) : meta.test.title}
        title={t.unitPassed.title(meta.code)}
        coverage={t.assessment.lessons(meta.lessons.length)}
        canDo={meta.goal || undefined}
        destination={next ? `${next.code} · ${next.title}` : undefined}
        nextLabel={next ? t.unitPassed.nextUnit : t.common.continue}
        outcome={outcome}
        result={result}
        questions={questions}
        passScore={test.passScore}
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
