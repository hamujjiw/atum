import { useEffect, useMemo, useRef, useState } from 'react'
import { Navigate, useNavigate, useSearchParams } from 'react-router'
import { BootSplash } from '@/app/BootSplash'
import type { Reward } from '@/components/app/RewardFly'
import type { PlayerResult } from '@/components/player/LessonPlayer'
import { chatFor, chatTurns, isChatUnlocked, nextChat } from '@/domain/chat'
import { useOwnedProgress } from '@/hooks/useAccess'
import { useAdmin } from '@/hooks/useAdmin'
import { useAdminPending } from '@/hooks/useAdminPending'
import { useAsync } from '@/hooks/useAsync'
import { useMascot } from '@/hooks/useMascot'
import { audioService, contentService, progressService } from '@/services'
import { chatUnitIds, course } from '@/services/local/contentService'
import type { Outcome } from '@/services/types'
import { t } from '@/strings'
import { resultStats } from '../lesson/format'
import { LoadFailed, Loading } from '../lesson/NotReady'
import { Summary, SummaryButton } from '../lesson/Summary'
import { ChatPlayer } from './ChatPlayer'

type Phase = 'chat' | 'summary'

/** Ngobrol dengan kucing lain di tempat yang sesuai situasinya, ditawarkan setelah pelajaran percakapan tiap unit. */
export function ChatRoute() {
  const [params] = useSearchParams()
  const requested = params.get('unit')
  const progress = useOwnedProgress()
  const admin = useAdmin()
  const blocked = Boolean(
    requested &&
    chatUnitIds.has(requested) &&
    !admin &&
    !isChatUnlocked(course, progress, requested),
  )
  if (useAdminPending(blocked)) return <BootSplash overlay />
  return <ChatSession key={requested ?? ''} requested={requested} />
}

function ChatSession({ requested }: { requested: string | null }) {
  const navigate = useNavigate()
  const progress = useOwnedProgress()
  const mascot = useMascot()
  const admin = useAdmin()
  // Obrolan dibekukan saat rute dibuka, supaya tidak berganti setelah hasilnya disimpan. Admin bisa membuka
  // obrolan unit mana pun lewat ?unit=u5; pengguna biasa hanya boleh membuka obrolan yang sudah terbuka.
  const [offer] = useState(() => {
    if (requested) {
      if (!chatUnitIds.has(requested)) return null
      if (!admin && !isChatUnlocked(course, progress, requested)) return null
      return chatFor(course, requested, mascot)
    }
    return nextChat(course, progress, mascot, chatUnitIds)
  })
  const finishing = useRef(false)
  const scripts = useAsync(
    () => (offer ? contentService.getChats() : Promise.resolve(null)),
    [offer],
  )
  const turns = useMemo(
    () =>
      scripts.data && offer
        ? chatTurns(scripts.data, offer.unit.id, t.mascots[offer.partner].name)
        : [],
    [scripts.data, offer],
  )
  const [phase, setPhase] = useState<Phase>('chat')
  const [startedAt] = useState(() => Date.now())
  const [done, setDone] = useState<{ outcome: Outcome; result: PlayerResult } | null>(null)

  useEffect(() => {
    if (turns.length > 0 && offer)
      audioService.preload(
        turns.flatMap((turn) => [
          { text: turn.prompt.jp, speaker: offer.partner },
          ...turn.choices.map((choice) => ({ text: choice, speaker: 'me' as const })),
        ]),
      )
  }, [turns, offer])

  // Musik mulai pelan begitu obrolan siap, dan berhenti saat halaman ditinggalkan.
  useEffect(() => {
    if (turns.length === 0) return
    audioService.startMusic()
    return () => audioService.stopMusic()
  }, [turns.length])

  if (!offer) return <Navigate to="/belajar" replace />
  if (scripts.status === 'loading') return <Loading />
  if (scripts.status === 'failed') return <LoadFailed onRetry={scripts.retry} back="/belajar" />
  if (turns.length === 0) return <Navigate to="/belajar" replace />

  const name = t.mascots[offer.partner].name
  const leave = () => {
    audioService.stopMusic()
    navigate('/belajar')
  }

  if (phase === 'chat' || !done) {
    return (
      <ChatPlayer
        turns={turns}
        partner={offer.partner}
        startedAt={startedAt}
        onExit={leave}
        onFinish={async (result) => {
          if (finishing.current) return
          finishing.current = true
          audioService.stopMusic()
          try {
            const outcome = await progressService.completeChat({
              unitId: offer.unit.id,
              answers: result.answers.map((answer) => ({
                itemIds: answer.itemIds,
                correct: answer.correct,
              })),
              accuracy: result.accuracy,
              perfect: result.perfect,
            })
            setDone({ outcome, result })
            setPhase('summary')
          } catch {
            finishing.current = false
          }
        }}
      />
    )
  }

  const { outcome, result } = done
  const home = () => {
    const rewards: Reward[] = []
    if (outcome.streak.increased) rewards.push({ kind: 'streak', amount: 1 })
    if (outcome.xpGained) rewards.push({ kind: 'xp', amount: outcome.xpGained })
    navigate('/belajar', { state: { rewards } })
  }

  return (
    <Summary
      title={result.perfect ? t.summary.perfectTitle : t.chat.doneTitle}
      subtitle={t.chat.doneBody(name)}
      outcome={outcome}
      perfect={result.perfect}
      stats={resultStats({
        xp: outcome.xpGained,
        accuracy: result.accuracy,
        durationMs: result.durationMs,
        questions: turns.length,
      })}
      actions={<SummaryButton onClick={home} />}
    />
  )
}
