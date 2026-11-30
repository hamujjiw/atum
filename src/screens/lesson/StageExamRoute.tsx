import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { LessonPlayer, type PlayerResult } from '@/components/player/LessonPlayer'
import { BADGE_IDS, type BadgeId } from '@/domain/progressModel'
import { citiesOf, cityOfStage, cityStages, stageNumber } from '@/domain/city'
import { PAW_MAP_CITIES, pawCityExamId, pawCityFinalStage, pawsOfCity } from '@/domain/pawMap'
import { varyTest } from '@/domain/sessionVariety'
import { useAsync } from '@/hooks/useAsync'
import { audioService, progressService } from '@/services'
import { course, itemsById } from '@/services/local/contentService'
import type { TestOutcome } from '@/services/types'
import { t } from '@/strings'
import { Loading, NotReady } from './NotReady'
import { loadExam } from './pawExam'
import { AssessmentSummary } from './AssessmentSummary'

type Phase = 'play' | 'result'

const isBadge = (value: string | undefined): value is BadgeId =>
  (BADGE_IDS as readonly string[]).includes(value ?? '')

export function StageExamRoute() {
  const { stageId = '' } = useParams()
  const navigate = useNavigate()
  const pawCity = PAW_MAP_CITIES.find((city) => stageId === String(pawCityFinalStage(city)))
  const pawFinal = pawCity !== undefined
  const legacyFinal = pawCity ? cityStages(course, pawCity).at(-1) : undefined
  // Ujian kota peta Paw memakai judul dan lencana ujian kota lama, dengan soal dari Paw kota itu.
  const stage =
    pawCity && legacyFinal?.exam
      ? { ...legacyFinal, exam: { ...legacyFinal.exam, id: pawCityExamId(pawCity) } }
      : course.stages.find((entry) => String(entry.id) === stageId)
  const examId = stage?.exam?.id ?? ''
  const exam = useAsync(() => loadExam(examId), [examId])
  const [attempt, setAttempt] = useState(0)
  const [phase, setPhase] = useState<Phase>('play')
  const [outcome, setOutcome] = useState<TestOutcome | null>(null)
  const [result, setResult] = useState<PlayerResult | null>(null)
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
  const unitCount = pawCity ? pawsOfCity(pawCity).length : stage.units.length
  const city = citiesOf(course).find((city) => city.id === cityOfStage(course, stage))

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
        setAttempt((value) => value + 1)
        setPhase('play')
      }}
      onMap={() => navigate('/belajar')}
    />
  )
}
