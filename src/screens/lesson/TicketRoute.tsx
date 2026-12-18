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
import { course, itemsById, translateExam } from '@/services/local/contentService'
import type { TestOutcome } from '@/services/types'
import { t } from '@/strings'
import type { CityMeta, Question } from '@/domain/content'
import { formatDuration } from './format'
import { LoadFailed, Loading, NotReady } from './NotReady'
import { gradePawTicketWrite, pawTicketQuestions } from './pawTicket'
import { Summary } from './Summary'
import { TicketCard, TicketPassed } from './TicketPassed'

type Phase = 'play' | 'result'
type StaticTicket = { passScore: number; questions: Question[] }

const asStaticTicket = (mod: { default: unknown }): StaticTicket => mod.default as StaticTicket

const STATIC_TICKETS: Record<string, () => Promise<StaticTicket>> = {
  kobe: () => import('../../../content/tiket-kobe.json').then(asStaticTicket),
  osaka: () => import('../../../content/tiket-osaka.json').then(asStaticTicket),
  kyoto: () => import('../../../content/tiket-kyoto.json').then(asStaticTicket),
  nagoya: () => import('../../../content/tiket-nagoya.json').then(asStaticTicket),
  shizuoka: () => import('../../../content/tiket-shizuoka.json').then(asStaticTicket),
  yokohama: () => import('../../../content/tiket-yokohama.json').then(asStaticTicket),
  tokyo: () => import('../../../content/tiket-tokyo.json').then(asStaticTicket),
  sendai: () => import('../../../content/tiket-sendai.json').then(asStaticTicket),
}

/** Tes tiket ke kota berikutnya: soal dari semua tahap kota sebelumnya, lulus 85%, jeda 24 jam kalau gagal. */
export function TicketRoute() {
  const { city: target = '' } = useParams()
  const view = useCourseView(true)
  const index = view.cities.findIndex((city) => city.meta.id === target)
  const to = view.cities[index]
  const from = index > 0 ? view.cities[index - 1] : undefined
  if (!to || !from) return <NotReady />
  return (
    <TicketInner
      key={target}
      target={target}
      to={to.meta}
      toUnlocked={to.unlocked}
      from={from.meta}
    />
  )
}

function TicketInner({
  target,
  to,
  toUnlocked,
  from,
}: {
  target: string
  to: CityMeta
  toUnlocked: boolean
  from: CityMeta
}) {
  const navigate = useNavigate()
  const { now } = useStats()
  const { user, srs } = useAppState()
  const admin = useAdmin()
  // Jeda dibaca sekali saat rute dibuka, supaya kegagalan di percobaan ini tidak langsung menutup layar hasil.
  const [wait] = useState(() => ticketWait(user?.settings.ticketFailedAt?.[target], now))
  const [allowed] = useState(() => admin || (!toUnlocked && wait === 0))
  const canPlay = admin || allowed
  const stages = cityStages(course, from.id)
  const examIds = stages.flatMap((stage) => (stage.exam ? [stage.exam.id] : []))
  const staticLoader = STATIC_TICKETS[target]
  const hasStatic = Boolean(staticLoader)
  const usesPawTicket = !hasStatic && (from.id === 'fukuoka' || from.id === 'hiroshima')
  const staticTicket = useAsync(async () => {
    if (!canPlay || !staticLoader) return null
    const ticket = await staticLoader()
    const translated = await translateExam({
      id: target,
      passScore: ticket.passScore,
      questions: ticket.questions,
    })
    return { ...ticket, questions: translated.questions }
  }, [target, canPlay])
  const examIdsKey = examIds.join()
  const exams = useAsync(
    () =>
      !canPlay || hasStatic || usesPawTicket
        ? Promise.resolve([])
        : Promise.all(examIds.map((id) => contentService.getExam(id))),
    [canPlay, hasStatic || usesPawTicket ? 'built-in' : examIdsKey],
  )
  const itemIds = stages.flatMap((stage) => stage.units.flatMap((unit) => unit.items))
  const [phase, setPhase] = useState<Phase>('play')
  const [outcome, setOutcome] = useState<TestOutcome | null>(null)
  const [counts, setCounts] = useState<{ correct: number; total: number } | null>(null)
  const [duration, setDuration] = useState(0)
  const [perfect, setPerfect] = useState(false)
  const loaded = exams.data?.flatMap((exam) => (exam ? [exam] : []))
  const questions = useMemo(
    () =>
      !canPlay
        ? []
        : hasStatic
          ? staticTicket.data
            ? varyTest(staticTicket.data.questions, audioService.hasVoice)
            : []
          : usesPawTicket
            ? varyTest(pawTicketQuestions(from.id) ?? [], audioService.hasVoice)
            : loaded
              ? varyTest(
                  ticketQuestions(loaded, itemsById, itemIds, undefined, srs.items),
                  audioService.hasVoice,
                )
              : [],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [canPlay, exams.data, staticTicket.data, hasStatic, usesPawTicket, from.id],
  )

  // Penjaga hanya menahan mulai tes: lulus membuka kota tujuan, dan layar hasilnya tetap harus tampil.
  if (!outcome) {
    if (!canPlay) return <NotReady />
    if (
      (hasStatic && staticTicket.status === 'loading') ||
      (!hasStatic && !usesPawTicket && exams.status === 'loading')
    )
      return <Loading />
    if (hasStatic && staticTicket.status === 'failed')
      return <LoadFailed onRetry={staticTicket.retry} />
    if (!hasStatic && !usesPawTicket && exams.status === 'failed')
      return <LoadFailed onRetry={exams.retry} />
    if (
      (!hasStatic && !usesPawTicket && (!loaded || loaded.length !== examIds.length)) ||
      questions.length === 0
    )
      return <NotReady />
  }

  const finish = async (result: PlayerResult) => {
    const next = await progressService.completeTicket({
      city: to.id,
      score: result.accuracy,
      passScore: TICKET_PASS,
      answers: result.answers.map((answer) => ({
        itemIds: answer.itemIds,
        correct: answer.correct,
      })),
    })
    if (next.passed) await progressService.updateSettings({ city: to.id })
    const first = new Map<string, boolean>()
    for (const answer of result.answers) {
      if (!first.has(answer.questionId)) first.set(answer.questionId, answer.correct)
    }
    setCounts({
      correct: [...first.values()].filter(Boolean).length,
      total: first.size,
    })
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
        label={t.ticket.label(to.name)}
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
        title={t.ticket.passedTitle(to.name)}
        destination={to.name}
        origin={from.name}
        originJp={from.kanji}
        originLevel={from.jlptLevel}
        destinationJp={to.kanji}
        destinationLevel={to.jlptLevel}
        correct={counts?.correct}
        total={counts?.total}
        outcome={outcome}
        perfect={perfect}
        stats={stats}
        onBoard={board}
      />
    )
  }

  return (
    <Summary
      title={t.ticket.failedTitle(to.name)}
      outcome={outcome}
      mood="sad"
      scoreLabel={t.summary.score}
      scoreTone="primary"
      stats={stats}
      scoreDetail={
        <TicketCard
          origin={from.name}
          originJp={from.kanji}
          originLevel={from.jlptLevel}
          destination={to.name}
          destinationJp={to.kanji}
          destinationLevel={to.jlptLevel}
          passed={false}
          scorePercent={Math.round(outcome.score * 100)}
          passPercent={Math.round(TICKET_PASS * 100)}
          note={t.ticket.retryWait}
        />
      }
      actions={
        <Button block autoFocus onClick={() => navigate('/belajar')}>
          {t.summary.backToMap}
        </Button>
      }
    />
  )
}
