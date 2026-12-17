import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { LessonPlayer, type PlayerResult } from '@/components/player/LessonPlayer'
import { Button } from '@/components/ui'
import { cityStages, ticketWait, TICKET_PASS } from '@/domain/city'
import { varyTest } from '@/domain/sessionVariety'
import { ticketQuestions } from '@/domain/ticket'
import { useAdmin } from '@/hooks/useAdmin'
import { useAppState } from '@/hooks/useAppState'
import { useAsync } from '@/hooks/useAsync'
import { useCourseView } from '@/hooks/useCourseView'
import { useStats } from '@/hooks/useStats'
import { audioService, contentService, progressService } from '@/services'
import { course, itemsById } from '@/services/local/contentService'
import type { TestOutcome } from '@/services/types'
import { t } from '@/strings'
import tiketKobeJson from '../../../content/tiket-kobe.json' with { type: 'json' }
import tiketOsakaJson from '../../../content/tiket-osaka.json' with { type: 'json' }
import tiketKyotoJson from '../../../content/tiket-kyoto.json' with { type: 'json' }
import tiketNagoyaJson from '../../../content/tiket-nagoya.json' with { type: 'json' }
import tiketShizuokaJson from '../../../content/tiket-shizuoka.json' with { type: 'json' }
import tiketYokohamaJson from '../../../content/tiket-yokohama.json' with { type: 'json' }
import tiketTokyoJson from '../../../content/tiket-tokyo.json' with { type: 'json' }
import tiketSendaiJson from '../../../content/tiket-sendai.json' with { type: 'json' }
import type { Question } from '@/domain/content'
import { formatDuration } from './format'
import { Loading, NotReady } from './NotReady'
import { gradePawTicketWrite, pawTicketQuestions } from './pawTicket'
import { Summary } from './Summary'
import { TicketPassed } from './Milestone'

type Phase = 'play' | 'result'

/** Tes tiket ke kota berikutnya: soal dari semua tahap kota sebelumnya, lulus 85%, jeda 24 jam kalau gagal. */
export function TicketRoute() {
  const { city: target = '' } = useParams()
  const navigate = useNavigate()
  const { now } = useStats()
  const { user, srs } = useAppState()
  const view = useCourseView(true)
  const index = view.cities.findIndex((city) => city.meta.id === target)
  const to = view.cities[index]
  const from = index > 0 ? view.cities[index - 1] : undefined
  const stages = from ? cityStages(course, from.meta.id) : []
  const examIds = stages.flatMap((stage) => (stage.exam ? [stage.exam.id] : []))
  const staticTicket = (
    target === 'kobe'
      ? tiketKobeJson
      : target === 'osaka'
        ? tiketOsakaJson
        : target === 'kyoto'
          ? tiketKyotoJson
          : target === 'nagoya'
            ? tiketNagoyaJson
            : target === 'shizuoka'
              ? tiketShizuokaJson
              : target === 'yokohama'
                ? tiketYokohamaJson
                : target === 'tokyo'
                  ? tiketTokyoJson
                  : target === 'sendai'
                    ? tiketSendaiJson
                    : null
  ) as { passScore: number; questions: Question[] } | null
  const usesPawTicket =
    !staticTicket && (from?.meta.id === 'fukuoka' || from?.meta.id === 'hiroshima')
  const exams = useAsync(
    () =>
      staticTicket || usesPawTicket
        ? Promise.resolve([])
        : Promise.all(examIds.map((id) => contentService.getExam(id))),
    [staticTicket || usesPawTicket ? 'built-in' : examIds.join()],
  )
  const itemIds = stages.flatMap((stage) => stage.units.flatMap((unit) => unit.items))
  const [phase, setPhase] = useState<Phase>('play')
  const [outcome, setOutcome] = useState<TestOutcome | null>(null)
  const [duration, setDuration] = useState(0)
  const [perfect, setPerfect] = useState(false)
  // Jeda dibaca sekali saat rute dibuka, supaya kegagalan di percobaan ini tidak langsung menutup layar hasil.
  const admin = useAdmin()
  const [wait] = useState(() => ticketWait(user?.settings.ticketFailedAt?.[target], now))
  const loaded = exams.data?.flatMap((exam) => (exam ? [exam] : []))
  const questions = useMemo(
    () =>
      staticTicket
        ? varyTest(staticTicket.questions, audioService.hasVoice)
        : usesPawTicket && from
          ? varyTest(pawTicketQuestions(from.meta.id) ?? [], audioService.hasVoice)
          : loaded
            ? varyTest(
                ticketQuestions(loaded, itemsById, itemIds, undefined, srs.items),
                audioService.hasVoice,
              )
            : [],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [exams.data, staticTicket, usesPawTicket, from?.meta.id],
  )

  if (!to || !from) return <NotReady />
  // Penjaga hanya menahan mulai tes: lulus membuka kota tujuan, dan layar hasilnya tetap harus tampil.
  if (!outcome) {
    if (!admin && (to.unlocked || wait > 0)) return <NotReady />
    if (!staticTicket && !usesPawTicket && exams.status === 'loading') return <Loading />
    if (
      (!staticTicket && !usesPawTicket && (!loaded || loaded.length !== examIds.length)) ||
      questions.length === 0
    )
      return <NotReady />
  }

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
    setPerfect(result.perfect)
    setPhase('result')
  }

  const board = () => navigate('/belajar', { replace: true })

  if (phase === 'play') {
    return (
      <LessonPlayer
        questions={questions}
        items={itemsById}
        mode="test"
        label={t.ticket.label(to.meta.name)}
        gradeTyped={usesPawTicket ? gradePawTicketWrite : undefined}
        onExit={() => navigate('/belajar')}
        onFinish={finish}
      />
    )
  }

  if (!outcome) return <Loading />

  const stats = [
    { label: t.summary.xp, value: String(outcome.xpGained), tone: 'xp' as const },
    { label: t.summary.score, value: `${Math.round(outcome.score * 100)}%`, tone: 'acc' as const },
    { label: t.summary.time, value: formatDuration(duration), tone: 'time' as const },
  ]

  if (outcome.passed) {
    return (
      <TicketPassed
        title={t.ticket.passedTitle(to.meta.name)}
        destination={to.meta.name}
        outcome={outcome}
        perfect={perfect}
        stats={stats}
        onBoard={board}
      />
    )
  }

  return (
    <Summary
      title={t.summary.testFailed}
      subtitle={t.ticket.failedBody(Math.round(outcome.score * 100))}
      outcome={outcome}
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
