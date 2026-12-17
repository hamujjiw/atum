import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { LessonPlayer, type PlayerResult } from '@/components/player/LessonPlayer'
import { Button } from '@/components/ui'
import { stageNumber } from '@/domain/city'
import { buildPawMap, pawCityOfStage, pawOfNode } from '@/domain/pawMap'
import { BADGE_IDS, type BadgeId } from '@/domain/progressModel'
import { varyTest } from '@/domain/sessionVariety'
import { skippedStagesFrom, stageSkipExamId, stageSkipQuestions } from '@/domain/stageSkip'
import { useAppState } from '@/hooks/useAppState'
import { useAsync } from '@/hooks/useAsync'
import { useCourseView } from '@/hooks/useCourseView'
import { audioService, progressService } from '@/services'
import { course, itemsById } from '@/services/local/contentService'
import { localeService } from '@/services/local/localeService'
import type { TestOutcome } from '@/services/types'
import { t } from '@/strings'
import { formatDuration } from './format'
import { Loading, NotReady } from './NotReady'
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
  const target = Number(stageId)
  const navigate = useNavigate()
  const { progress } = useAppState()
  const view = useCourseView()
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
  const exams = useAsync(() => Promise.all(examIds.map((id) => loadExam(id))), [examIds.join()])
  const [attempt, setAttempt] = useState(0)
  const [phase, setPhase] = useState<Phase>('play')
  const [outcome, setOutcome] = useState<TestOutcome | null>(null)
  const [duration, setDuration] = useState(0)
  const [perfect, setPerfect] = useState(false)
  const loaded = exams.data?.flatMap((exam) => (exam ? [exam] : []))
  // Setiap percobaan mendapat pilihan soal, urutan, dan bentuk yang berbeda.
  const questions = useMemo(
    () => (loaded ? varyTest(stageSkipQuestions(loaded), audioService.hasVoice) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [exams.data, attempt],
  )

  const goal = goalView?.meta ?? course.stages.find((stage) => stage.id === target)
  const shown = goal ? stageNumber(goal) : target
  if (!goal || skipped.length === 0) return <NotReady />
  if (exams.status === 'loading') return <Loading />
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

  return (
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
