import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { LessonPlayer, type PlayerResult } from '@/components/player/LessonPlayer'
import { Button } from '@/components/ui'
import { BADGE_IDS, type BadgeId } from '@/domain/progressModel'
import { cityOfStage, cityStages } from '@/domain/city'
import { mapPaws, PAW_CITY_EXAM, PAW_CITY_STAGE, PAW_MAP_CITY, PAW_STAGES } from '@/domain/pawMap'
import { varyTest } from '@/domain/sessionVariety'
import { useAsync } from '@/hooks/useAsync'
import { audioService, progressService } from '@/services'
import { course, itemsById } from '@/services/local/contentService'
import type { TestOutcome } from '@/services/types'
import { t } from '@/strings'
import { formatDuration } from './format'
import { Loading, NotReady } from './NotReady'
import { loadExam } from './pawExam'
import { Summary } from './Summary'
import { UnitPassed } from './UnitPassed'

type Phase = 'play' | 'result'

const isBadge = (value: string | undefined): value is BadgeId =>
  (BADGE_IDS as readonly string[]).includes(value ?? '')

export function StageExamRoute() {
  const { stageId = '' } = useParams()
  const navigate = useNavigate()
  const pawFinal = stageId === String(PAW_CITY_STAGE)
  const legacyFinal = cityStages(course, PAW_MAP_CITY).at(-1)
  // Ujian kota peta Paw memakai judul dan lencana ujian kota Fukuoka lama, dengan soal dari Paw.
  const stage =
    pawFinal && legacyFinal?.exam
      ? { ...legacyFinal, exam: { ...legacyFinal.exam, id: PAW_CITY_EXAM } }
      : course.stages.find((entry) => String(entry.id) === stageId)
  const examId = stage?.exam?.id ?? ''
  const exam = useAsync(() => loadExam(examId), [examId])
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
  const cityFinal = cityStages(course, cityOfStage(course, stage)).at(-1)?.id === stage.id
  const unitCount = pawFinal ? mapPaws.length : stage.units.length
  const stageNumber = pawFinal ? PAW_STAGES : stage.id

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

  if (outcome.passed) {
    return (
      <UnitPassed
        label={cityFinal ? stage.exam.title : t.unitPassed.examLabel}
        title={t.unitPassed.examTitle(stageNumber)}
        count={{ label: t.unitPassed.units, value: unitCount }}
        next={null}
        nextLabel={t.common.continue}
        outcome={outcome}
        onNext={() => navigate('/belajar')}
        onMap={() => navigate('/belajar')}
      />
    )
  }

  return (
    <Summary
      title={t.summary.testFailed}
      subtitle={t.summary.testFailedBody(Math.round(outcome.score * 100))}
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
