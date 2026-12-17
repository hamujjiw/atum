import { useMemo, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router'
import { LessonPlayer, type PlayerResult } from '@/components/player/LessonPlayer'
import { Button } from '@/components/ui'
import { cityOfStage, HIDDEN_CITIES, isUpcomingLevel, stageNumber } from '@/domain/city'
import { buildPawMap, pawCityOfStage, pawOfNode } from '@/domain/pawMap'
import { BADGE_IDS, type BadgeId } from '@/domain/progressModel'
import { varyTest } from '@/domain/sessionVariety'
import { skippedStagesFrom, stageSkipExamId, stageSkipQuestions } from '@/domain/stageSkip'
import { useAdmin } from '@/hooks/useAdmin'
import { useAppState } from '@/hooks/useAppState'
import { useAsync } from '@/hooks/useAsync'
import { useCourseView } from '@/hooks/useCourseView'
import { audioService, progressService } from '@/services'
import { course, itemsById } from '@/services/local/contentService'
import { localeService } from '@/services/local/localeService'
import type { TestOutcome } from '@/services/types'
import { t } from '@/strings'
import { LoginPrompt } from '../login/LoginPrompt'
import { formatDuration } from './format'
import { LoadFailed, Loading, NotReady } from './NotReady'
import { loadExam } from './pawExam'
import { Summary } from './Summary'
import { UnitPassed } from './UnitPassed'

type Phase = 'play' | 'result'

const PASS_SCORE = 0.8

const isBadge = (value: string | undefined): value is BadgeId =>
  (BADGE_IDS as readonly string[]).includes(value ?? '')

/** Tes lompat tahap: soal dari ujian tiap tahap yang dilewati, lulus 80% langsung masuk tahap tujuan. */
export function StageSkipRoute() {
  const { stageId = '' } = useParams()
  return <StageSkipInner key={stageId} stageId={stageId} />
}

function StageSkipInner({ stageId }: { stageId: string }) {
  const target = Number(stageId)
  const navigate = useNavigate()
  const location = useLocation()
  const { auth, progress } = useAppState()
  const admin = useAdmin()
  const view = useCourseView(true)
  const pawCity = pawCityOfStage(target)
  const stages = useMemo(
    () =>
      pawCity
        ? buildPawMap(
            progress,
            {
              paw: (paw) => (paw.title ? paw.title[localeService.locale] : t.paw01.title),
              step: (title) => title[localeService.locale],
              stage:
                pawCity === 'sendai'
                  ? t.home.sendaiPawStages
                  : pawCity === 'tokyo'
                    ? t.home.tokyoPawStages
                    : pawCity === 'yokohama'
                      ? t.home.yokohamaPawStages
                      : pawCity === 'shizuoka'
                        ? t.home.shizuokaPawStages
                        : pawCity === 'nagoya'
                          ? t.home.nagoyaPawStages
                          : pawCity === 'kyoto'
                            ? t.home.kyotoPawStages
                            : pawCity === 'osaka'
                              ? t.home.osakaPawStages
                              : pawCity === 'kobe'
                                ? t.home.kobePawStages
                                : pawCity === 'okayama'
                                  ? t.home.okayamaPawStages
                                  : pawCity === 'hiroshima'
                                    ? t.home.hiroshimaPawStages
                                    : t.home.pawStages,
              exam: '',
            },
            false,
            pawCity,
          )
        : view.stages,
    [pawCity, progress, view.stages],
  )
  // Tahap yang dilewati dibekukan saat rute dibuka, supaya tetap sama setelah tes lulus mengubah progres.
  const [skipped] = useState(() => skippedStagesFrom(stages, target))
  const [goalView] = useState(() => stages.find((stage) => stage.meta.id === target))
  const examIds = skipped.flatMap((stage) => {
    const id = stageSkipExamId(stage)
    return id ? [id] : []
  })
  const goal = goalView?.meta ?? course.stages.find((stage) => stage.id === target)
  const targetCity = pawCity ?? (goal ? cityOfStage(course, goal) : null)
  const cityView = targetCity ? view.cities.find((city) => city.meta.id === targetCity) : undefined
  const cityOpen =
    Boolean(cityView?.unlocked) &&
    targetCity !== null &&
    (admin ||
      (!HIDDEN_CITIES.includes(targetCity) && !isUpcomingLevel(cityView?.meta.jlptLevel ?? '')))
  const examIdsKey = examIds.join()
  const exams = useAsync(
    () =>
      cityOpen && examIds.length > 0
        ? Promise.all(examIds.map((id) => loadExam(id)))
        : Promise.resolve([]),
    [cityOpen, examIdsKey],
  )
  const [attempt, setAttempt] = useState(0)
  const [phase, setPhase] = useState<Phase>('play')
  const [outcome, setOutcome] = useState<TestOutcome | null>(null)
  const [duration, setDuration] = useState(0)
  const [perfect, setPerfect] = useState(false)
  const [showLogin, setShowLogin] = useState(false)
  const loaded = exams.data?.flatMap((exam) => (exam ? [exam] : []))
  // Setiap percobaan mendapat pilihan soal, urutan, dan bentuk yang berbeda.
  const questions = useMemo(
    () => (loaded ? varyTest(stageSkipQuestions(loaded), audioService.hasVoice) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [exams.data, attempt],
  )

  const shown = goal ? stageNumber(goal) : target
  if (!goal || skipped.length === 0) return <NotReady />
  if (!outcome && !cityOpen) return <NotReady />
  if (exams.status === 'loading') return <Loading />
  if (exams.status === 'failed') return <LoadFailed onRetry={exams.retry} />
  if (!loaded || loaded.length !== examIds.length || questions.length === 0) return <NotReady />
  const units = skipped.flatMap((stage) => stage.units.map((unit) => unit.meta.id))
  const nextUnit = goal.units[0] ?? null
  const nextPath = nextUnit && pawOfNode(nextUnit.id) ? `/pelajaran/${nextUnit.id}` : '/belajar'

  const finish = async (result: PlayerResult) => {
    const next = await progressService.completeStageSkip({
      unitIds: units,
      examIds,
      badges: skipped.flatMap((stage) => {
        const badge = stage.meta.exam?.badge
        return isBadge(badge) ? [badge] : []
      }),
      score: result.accuracy,
      passScore: PASS_SCORE,
      answers: result.answers.map((answer) => ({
        itemIds: answer.itemIds,
        correct: answer.correct,
      })),
    })
    setOutcome(next)
    setDuration(result.durationMs)
    setPerfect(result.perfect)
    setPhase('result')
  }

  if (phase === 'play') {
    return (
      <LessonPlayer
        key={attempt}
        questions={questions}
        items={itemsById}
        mode="test"
        label={t.skipStage.label(shown)}
        onExit={() => navigate('/belajar')}
        onFinish={finish}
      />
    )
  }

  if (!outcome) return <Loading />

  if (outcome.passed) {
    return (
      <UnitPassed
        label={t.skipStage.passedLabel}
        title={t.skipStage.passedTitle(shown)}
        count={{ label: t.unitPassed.units, value: units.length }}
        next={nextUnit}
        nextLabel={t.common.continue}
        outcome={outcome}
        perfect={perfect}
        onNext={() => navigate(nextPath)}
        onMap={() => navigate('/belajar')}
      />
    )
  }

  const restart = () => {
    setAttempt((value) => value + 1)
    setPhase('play')
  }

  return (
    <>
      <Summary
        title={t.summary.testFailed}
        subtitle={t.skipStage.failedBody(Math.round(outcome.score * 100))}
        outcome={outcome}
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
                if (!admin && auth.status === 'guest' && progress.guestLessonUsed) {
                  setShowLogin(true)
                  return
                }
                restart()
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
