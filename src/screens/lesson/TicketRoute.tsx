import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { LessonPlayer, type PlayerResult } from '@/components/player/LessonPlayer'
import { Button } from '@/components/ui'
import { arrivalPath, cityStages, ticketWait, TICKET_PASS } from '@/domain/city'
import { varyTest } from '@/domain/sessionVariety'
import { ticketQuestions } from '@/domain/ticket'
import { useAppState } from '@/hooks/useAppState'
import { useAsync } from '@/hooks/useAsync'
import { useCourseView } from '@/hooks/useCourseView'
import { useStats } from '@/hooks/useStats'
import { audioService, contentService, progressService } from '@/services'
import { course, itemsById } from '@/services/local/contentService'
import type { TestOutcome } from '@/services/types'
import { t } from '@/strings'
import { CatGrew } from './CatGrew'
import { formatDuration } from './format'
import { Loading, NotReady } from './NotReady'
import { Summary } from './Summary'

type Phase = 'play' | 'result' | 'grew'

/** Tes tiket ke kota berikutnya: soal dari semua tahap kota sebelumnya, lulus 85%, jeda 24 jam kalau gagal. */
export function TicketRoute() {
  const { city: target = '' } = useParams()
  const navigate = useNavigate()
  const { cat, now } = useStats()
  const { user } = useAppState()
  const view = useCourseView()
  const index = view.cities.findIndex((city) => city.meta.id === target)
  const to = view.cities[index]
  const from = index > 0 ? view.cities[index - 1] : undefined
  const stages = from ? cityStages(course, from.meta.id) : []
  const examIds = stages.flatMap((stage) => (stage.exam ? [stage.exam.id] : []))
  const exams = useAsync(
    () => Promise.all(examIds.map((id) => contentService.getExam(id))),
    [examIds.join()],
  )
  const itemIds = stages.flatMap((stage) => stage.units.flatMap((unit) => unit.items))
  const [phase, setPhase] = useState<Phase>('play')
  const [outcome, setOutcome] = useState<TestOutcome | null>(null)
  const [duration, setDuration] = useState(0)
  // Jeda dibaca sekali saat rute dibuka, supaya kegagalan di percobaan ini tidak langsung menutup layar hasil.
  const [wait] = useState(() => ticketWait(user?.settings.ticketFailedAt?.[target], now))
  const loaded = exams.data?.flatMap((exam) => (exam ? [exam] : []))
  const questions = useMemo(
    () =>
      loaded ? varyTest(ticketQuestions(loaded, itemsById, itemIds), audioService.hasVoice) : [],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [exams.data],
  )

  if (!to || !from || to.unlocked || wait > 0) return <NotReady />
  if (exams.status === 'loading') return <Loading />
  if (!loaded || loaded.length !== examIds.length || questions.length === 0) return <NotReady />

  const finish = async (result: PlayerResult) => {
    const next = await progressService.completeTicket({
      city: to.meta.id,
      score: result.accuracy,
      passScore: TICKET_PASS,
      answers: result.answers.map((answer) => ({
        itemIds: answer.itemIds,
        correct: answer.correct,
      })),
    })
    if (next.passed) await progressService.updateSettings({ city: to.meta.id })
    setOutcome(next)
    setDuration(result.durationMs)
    setPhase('result')
  }

  const board = () => navigate(arrivalPath(undefined, to.meta.id), { replace: true })

  if (phase === 'play') {
    return (
      <LessonPlayer
        questions={questions}
        items={itemsById}
        mode="test"
        label={t.ticket.label(to.meta.name)}
        onExit={() => navigate('/belajar')}
        onFinish={finish}
      />
    )
  }

  if (!outcome) return <Loading />

  if (phase === 'grew') {
    return <CatGrew from={outcome.cat.before} xp={outcome.xpTotal} onContinue={board} />
  }

  const stats = [
    { label: t.summary.xp, value: String(outcome.xpGained), tone: 'xp' as const },
    { label: t.summary.score, value: `${Math.round(outcome.score * 100)}%`, tone: 'acc' as const },
    { label: t.summary.time, value: formatDuration(duration), tone: 'time' as const },
  ]

  if (outcome.passed) {
    return (
      <Summary
        title={t.ticket.passedTitle(to.meta.name)}
        subtitle={t.ticket.passedLabel}
        outcome={outcome}
        stage={cat.stage}
        mood="cheer"
        stats={stats}
        actions={
          <Button
            block
            autoFocus
            onClick={() => (outcome.cat.before !== outcome.cat.after ? setPhase('grew') : board())}
          >
            {t.ticket.board}
          </Button>
        }
      />
    )
  }

  return (
    <Summary
      title={t.summary.testFailed}
      subtitle={t.ticket.failedBody(Math.round(outcome.score * 100))}
      outcome={outcome}
      stage={cat.stage}
      mood="sad"
      stats={stats}
      actions={
        <Button block autoFocus onClick={() => navigate('/belajar')}>
          {t.summary.backToMap}
        </Button>
      }
    />
  )
}
