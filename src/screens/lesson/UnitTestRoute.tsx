import { useMemo, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router'
import { LessonPlayer, type PlayerResult } from '@/components/player/LessonPlayer'
import { findUnit, nextUnit } from '@/domain/courseView'
import { allMapPaws, isPawId } from '@/domain/pawMap'
import { varyTest } from '@/domain/sessionVariety'
import { useAsync } from '@/hooks/useAsync'
import { audioService, contentService, progressService } from '@/services'
import { course, itemsById } from '@/services/local/contentService'
import type { TestOutcome } from '@/services/types'
import { t } from '@/strings'
import { Loading, NotReady } from './NotReady'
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
  const navigate = useNavigate()
  const [attempt, setAttempt] = useState(0)
  // Ambil sampel baru dari seluruh bank Paw setiap kali pengguna mencoba ulang tes lompat.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const paw = useMemo(() => (isPawId(unitId) ? pawSkipExam(unitId) : null), [unitId, attempt])
  const meta = paw ? pawMeta(unitId) : findUnit(course, unitId)
  const unit = useAsync(
    () => (paw ? Promise.resolve(null) : contentService.getUnit(unitId)),
    [unitId],
  )
  const [phase, setPhase] = useState<Phase>('play')
  const [outcome, setOutcome] = useState<TestOutcome | null>(null)
  const [result, setResult] = useState<PlayerResult | null>(null)
  const source = paw ? paw.questions : unit.data?.test?.questions
  // Setiap percobaan mendapat urutan dan bentuk soal yang berbeda.
  const questions = useMemo(
    () => (source ? varyTest(source, audioService.hasVoice) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [source, attempt],
  )

  if (!meta) return <NotReady />
  // Paw hanya bisa dilompati dari lembar unitnya (?lompat=1); ulangannya tetap telapak di peta.
  if (paw && !skip) return <NotReady />
  if (!paw && unit.status === 'loading') return <Loading />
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
  const next = paw ? null : nextUnit(course, unitId)
  return (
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
        setAttempt((value) => value + 1)
        setPhase('play')
      }}
      onMap={() => navigate('/belajar')}
    />
  )
}
