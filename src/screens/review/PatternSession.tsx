import { markPractice } from '@/hooks/usePracticeMarks'
import { useEffect, useState } from 'react'
import { Navigate, useNavigate, useSearchParams } from 'react-router'
import { LessonPlayer, type PlayerResult } from '@/components/player/LessonPlayer'
import { addSeen } from '@/domain/patternPractice'
import { useAsync } from '@/hooks/useAsync'
import { usePracticeCheck } from '@/hooks/usePracticeCheck'
import { prefService, progressService } from '@/services'
import { itemsById } from '@/services/local/contentService'
import type { ReviewOutcome } from '@/services/types'
import { t } from '@/strings'
import { resultStats } from '../lesson/format'
import { LoadFailed, Loading } from '../lesson/NotReady'
import { Summary, SummaryButton } from '../lesson/Summary'
import { ALL_PARTICLES } from './particles'
import { particleSet, patternSet } from './patternQuestions'

const BACK = '/ulangan?bagian=pola'

/** Latihan pola (`?kota=` atau `?paw=`) dan latihan partikel (`?partikel=`) dari Ulangan > Pola. */
export function PatternSession() {
  const [params] = useSearchParams()
  return <PatternSessionInner key={params.toString()} params={params} />
}

function PatternSessionInner({ params }: { params: URLSearchParams }) {
  const navigate = useNavigate()
  const paw = params.get('paw')
  const city = params.get('kota')
  const particle = params.get('partikel')
  const check = usePracticeCheck()
  // Dibekukan saat sesi dibuka: menyimpan hasil tidak boleh menyusun ulang soalnya.
  const [start] = useState(() => ({ check, seen: prefService.get('practiceSeen') }))
  const set = useAsync(async () => {
    if (particle)
      return particleSet(particle === ALL_PARTICLES ? null : particle, start.check, start.seen)
    if (paw) return patternSet({ paw }, start.check, start.seen)
    if (city) return patternSet({ city }, start.check, start.seen)
    return null
  }, [paw, city, particle, start])
  const [done, setDone] = useState<{ outcome: ReviewOutcome; durationMs: number } | null>(null)
  const back = () => navigate(BACK)

  const ids = set.data?.ids
  useEffect(() => {
    if (ids?.length) prefService.set('practiceSeen', addSeen(start.seen, ids))
  }, [ids, start])

  if (set.status === 'failed') return <LoadFailed onRetry={set.retry} back={BACK} />
  if (set.status === 'loading') return <Loading />
  if (!set.data?.questions.length) return <Navigate to={BACK} replace />
  const { questions, grade } = set.data

  const finish = async (result: PlayerResult) => {
    // Hanya jawaban pertama tiap soal yang dihitung, bukan perbaikannya.
    const first = new Map<string, boolean>()
    for (const { questionId, correct } of result.answers)
      if (!first.has(questionId)) first.set(questionId, correct)
    const outcome = await progressService.completePatternPractice({
      correct: [...first.values()].filter(Boolean).length,
      total: first.size,
    })
    if (particle && particle !== ALL_PARTICLES) markPractice('particle', [particle])
    setDone({ outcome, durationMs: result.durationMs })
  }

  if (!done)
    return (
      <LessonPlayer
        questions={questions}
        items={itemsById}
        mode="review"
        label={particle ? t.patterns.particles : t.patterns.drill}
        // は sebagai partikel dibaca わ, sedangkan klip hurufnya ha: yang berbunyi kalimat utuhnya sesudah dijawab.
        muteChoiceAudio={particle !== null}
        gradeTyped={(question, value) => grade(question.id, value)}
        onExit={back}
        onFinish={finish}
      />
    )

  const { outcome, durationMs } = done
  const accuracy = outcome.correct / Math.max(1, outcome.total)
  return (
    <Summary
      title={accuracy === 1 ? t.summary.perfectTitle : t.review.practiceDone}
      outcome={outcome}
      perfect={accuracy === 1}
      stats={resultStats({
        xp: outcome.xpGained,
        accuracy,
        durationMs,
        questions: questions.length,
      })}
      actions={<SummaryButton onClick={back} />}
    />
  )
}
