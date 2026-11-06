import { useMemo, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router'
import { PuzzleCard } from '@/components/app/CostumePuzzle'
import { PuzzlePop } from '@/components/app/PuzzlePop'
import type { Reward } from '@/components/app/RewardFly'
import { LessonPlayer, type PlayerResult } from '@/components/player/LessonPlayer'
import { newPieces, stagePieces, stagePuzzles } from '@/domain/costume'
import { findLesson, isLessonDone, previousUnitId } from '@/domain/courseView'
import { mixLessonSession, SLOW_ACCURACY } from '@/domain/sessionMix'
import { diversifyLesson, varyLesson } from '@/domain/sessionVariety'
import { useAdmin } from '@/hooks/useAdmin'
import { useAppState } from '@/hooks/useAppState'
import { useAsync } from '@/hooks/useAsync'
import { usePuzzleSeed } from '@/hooks/useMascot'
import { useStats } from '@/hooks/useStats'
import { audioService, contentService, progressService } from '@/services'
import { course, itemsById } from '@/services/local/contentService'
import type { LessonOutcome } from '@/services/types'
import { InviteCard } from '@/components/app/TabHost'
import { pickInvite } from '@/domain/hosts'
import { t } from '@/strings'
import { LoginPrompt } from '../login/LoginPrompt'
import { CatGrew } from './CatGrew'
import { FingerDone } from './FingerDone'
import { Loading, NotReady } from './NotReady'
import { RomajiNotice } from './RomajiNotice'
import { newItemsText, resultStats } from './format'
import { Summary, SummaryButton } from './Summary'

type Phase = 'notice' | 'play' | 'summary' | 'grew' | 'finger' | 'login'

export function LessonRoute() {
  const { lessonId = '' } = useParams()
  const navigate = useNavigate()
  const { progress, srs, user } = useAppState()
  const { cat } = useStats()
  const found = findLesson(course, lessonId)
  const unitId = found?.unit.id ?? ''
  const unit = useAsync(() => contentService.getUnit(unitId), [unitId])
  // Kalimat dari unit sebelumnya ikut dipakai sebagai pengingat konteks saat sesi disusun.
  const previousId = previousUnitId(course, unitId)
  const previous = useAsync(
    () => (previousId ? contentService.getUnit(previousId) : Promise.resolve(null)),
    [previousId],
  )
  const [params] = useSearchParams()
  const admin = useAdmin()
  const [sessionIndex] = useState(() => {
    const done = progress.lessons[lessonId]?.sessionsDone ?? 0
    const total = found?.lesson.sessions ?? 1
    // Admin memilih sesinya sendiri dari kartu pelajaran (?sesi=2).
    const picked = Number(params.get('sesi'))
    if (admin && Number.isInteger(picked) && picked >= 1 && picked <= total) return picked - 1
    return done >= total ? 0 : done
  })
  // Pertama kali masuk unit tanpa romaji (kana sudah tamat): beri tahu dulu, dengan pilihan tetap memakai romaji.
  const [phase, setPhase] = useState<Phase>(() =>
    found?.unit.romajiMode === 'never' &&
    !user?.settings.romajiNotice &&
    user?.settings.romaji !== 'always'
      ? 'notice'
      : 'play',
  )
  const [outcome, setOutcome] = useState<LessonOutcome | null>(null)
  const [result, setResult] = useState<PlayerResult | null>(null)
  const seed = usePuzzleSeed()
  const stageMeta = course.stages.find((stage) => stage.id === found?.unit.stage)
  const [start] = useState(() => ({
    srs: srs.items,
    lastAccuracy: progress.lastAccuracy,
    now: Date.now(),
    pieces: stageMeta ? stagePieces(stageMeta, progress, seed) : 0,
  }))
  const session = unit.data?.lessons.find((lesson) => lesson.id === lessonId)?.sessions[
    sessionIndex
  ]
  const questions = useMemo(() => {
    if (!session) return []
    const voiced = audioService.hasVoice
    const known = new Set(Object.keys(start.srs))
    const pool = [unit.data, previous.data].flatMap(
      (content) =>
        content?.lessons.flatMap((lesson) => lesson.sessions.flatMap((other) => other.questions)) ??
        [],
    )
    const diverse = diversifyLesson(session.questions, pool, known, voiced)
    const varied = varyLesson(diverse, known, voiced)
    return mixLessonSession(
      varied,
      start.srs,
      itemsById,
      start.now,
      start.lastAccuracy,
      voiced,
      pool,
    ).questions
  }, [session, start, unit.data, previous.data])

  if (!found) return <NotReady />
  if (unit.status === 'loading' || previous.status === 'loading') return <Loading />
  if (!session) return <NotReady />

  const finish = async (result: PlayerResult) => {
    const cardItems = (session.cards ?? []).flatMap((card) =>
      card.kind === 'kana' ? [card.itemId] : [],
    )
    const itemIds = Array.from(
      new Set([...cardItems, ...session.questions.flatMap((question) => question.items)]),
    )
    const next = await progressService.completeLesson({
      unitId,
      lessonId,
      sessionsTotal: found.lesson.sessions,
      accuracy: result.accuracy,
      perfect: result.perfect,
      itemIds,
      answers: result.answers.map((answer) => ({
        itemIds: answer.itemIds,
        correct: answer.correct,
      })),
      durationMs: result.durationMs,
    })
    setOutcome(next)
    setResult(result)
    setPhase('summary')
  }

  // Kembali ke peta membawa XP dan streak yang baru didapat supaya terbang ke bar atas.
  const home = () => {
    const rewards: Reward[] = []
    if (outcome?.streak.increased) rewards.push({ kind: 'streak', amount: 1 })
    if (outcome?.xpGained) rewards.push({ kind: 'xp', amount: outcome.xpGained })
    navigate('/belajar', { state: { rewards } })
  }

  const afterSummary = () => {
    if (!outcome) return
    if (outcome.cat.before !== outcome.cat.after) setPhase('grew')
    else if (outcome.lessonCompleted) setPhase('finger')
    else if (outcome.askToSignIn) setPhase('login')
    else home()
  }

  if (phase === 'notice') {
    return (
      <RomajiNotice
        onReady={() => {
          void progressService.updateSettings({ romajiNotice: true })
          setPhase('play')
        }}
        onKeepRomaji={() => {
          void progressService.updateSettings({ romajiNotice: true, romaji: 'always' })
          setPhase('play')
        }}
      />
    )
  }

  if (phase === 'play') {
    return (
      <LessonPlayer
        questions={questions}
        cards={session.cards}
        items={itemsById}
        romajiMode={found.unit.romajiMode}
        onExit={() => navigate('/belajar')}
        onFinish={finish}
      />
    )
  }

  if (!outcome || !result) return <Loading />

  if (phase === 'finger') {
    return (
      <FingerDone
        unitCode={found.unit.code}
        lessonTitle={found.lesson.title}
        finger={found.unit.lessons.findIndex((lesson) => lesson.id === lessonId)}
        done={found.unit.lessons.map((lesson) => isLessonDone(progress, lesson))}
        xpTotal={outcome.xpTotal}
        xpGained={outcome.lessonXp}
        stage={outcome.cat.after}
        onContinue={() => (outcome.askToSignIn ? setPhase('login') : home())}
      />
    )
  }

  if (phase === 'grew') {
    return (
      <CatGrew
        from={outcome.cat.before}
        xp={outcome.xpTotal}
        onContinue={() => (outcome.askToSignIn ? setPhase('login') : home())}
      />
    )
  }

  // Sesi yang pertama kali selesai memberi keping acak untuk salah satu kostum tahap ini, kadang dua.
  // Kalau salah satunya melengkapi kostum, keping itu yang ditampilkan.
  const fresh = stageMeta
    ? newPieces(stageMeta, seed, start.pieces, stagePieces(stageMeta, progress, seed))
    : []
  const puzzles = stageMeta ? stagePuzzles(stageMeta, progress, seed) : []
  const owned = (costume: string) => puzzles.some((item) => item.costume === costume && item.owned)
  const piece = fresh.findLast((slot) => owned(slot.costume)) ?? fresh.at(-1)
  const puzzle = piece ? puzzles.find((item) => item.costume === piece.costume) : undefined
  const mistakes = new Set(
    result.answers.filter((answer) => !answer.correct).map((answer) => answer.questionId),
  ).size
  // Ajakan santai hanya tampil kalau tidak ada kartu keping (supaya ringkasan tetap muat satu layar) dan
  // sesudah ringkasan langsung kembali ke peta, supaya layar kucing tumbuh, jari selesai, dan ajakan masuk
  // tidak terlewat.
  const quiet =
    outcome.cat.before === outcome.cat.after && !outcome.lessonCompleted && !outcome.askToSignIn
  const invite =
    piece && puzzle
      ? null
      : quiet
        ? pickInvite({ mistakes, unit: found.unit, items: srs.items, words: srs.words })
        : null

  return (
    <>
      <Summary
        title={result.perfect ? t.summary.perfectTitle : t.summary.title}
        subtitle={
          result.perfect
            ? t.summary.perfectBody
            : `${found.unit.code} · ${found.lesson.title}${
                found.lesson.sessions > 1
                  ? ` · ${t.summary.sessionProgress(outcome.sessionsDone, outcome.sessionsTotal)}`
                  : ''
              }`
        }
        outcome={outcome}
        stage={cat.stage}
        perfect={result.perfect}
        stats={resultStats({
          xp: outcome.xpGained,
          accuracy: result.accuracy,
          durationMs: result.durationMs,
          questions: questions.length,
        })}
        items={
          <span>
            {newItemsText(outcome.newItems)}
            {result.accuracy < SLOW_ACCURACY && ` ${t.summary.slowNext}`}
          </span>
        }
        extra={
          invite ? (
            <InviteCard invite={invite} onGo={() => navigate(invite.path, { replace: true })} />
          ) : (
            piece &&
            puzzle && (
              <PuzzleCard
                costume={piece.costume}
                total={puzzle.total}
                pieces={puzzle.pieces}
                fresh={piece.piece}
                stage={found.unit.stage}
                count={fresh.length}
                wait={1100}
              />
            )
          )
        }
        actions={<SummaryButton onClick={afterSummary} />}
      />
      {/* Popup keping menunggu spanduk, judul, dan kotak nilai selesai muncul. */}
      {piece && puzzle && (
        <PuzzlePop
          costume={piece.costume}
          total={puzzle.total}
          pieces={puzzle.pieces}
          fresh={piece.piece}
          stage={found.unit.stage}
          count={fresh.length}
          wait={2400}
        />
      )}
      <LoginPrompt open={phase === 'login'} onLater={home} onLinked={home} />
    </>
  )
}
