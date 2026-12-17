import { useMemo, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router'
import type { Reward } from '@/components/app/RewardFly'
import { LessonPlayer, type PlayerResult } from '@/components/player/LessonPlayer'
import { Button } from '@/components/ui'
import { findLesson, previousUnitId } from '@/domain/courseView'
import { mixLessonSession, SLOW_ACCURACY } from '@/domain/sessionMix'
import { diversifyLesson, varyLesson } from '@/domain/sessionVariety'
import { useAdmin } from '@/hooks/useAdmin'
import { useAppState } from '@/hooks/useAppState'
import { useAsync } from '@/hooks/useAsync'
import { audioService, contentService, progressService } from '@/services'
import { course, itemsById } from '@/services/local/contentService'
import type { LessonOutcome } from '@/services/types'
import { InviteCard } from '@/components/app/TabHost'
import { pickInvite } from '@/domain/hosts'
import { t } from '@/strings'
import { LoginPrompt } from '../login/LoginPrompt'
import { FingerDone } from './FingerDone'
import { LoadFailed, LessonSkeleton, Loading, NotReady } from './NotReady'
import { PawLesson } from './PawLesson'
import { Paw02Lesson } from './Paw02Lesson'
import { CoursePawLesson } from './CoursePawLesson'
import { paw02 } from '@/domain/paw02'
import { coursePaw } from '@/domain/pawCourse'
import { loadCoursePaw } from '@/domain/pawCourseLoad'
import { nextIncompletePawId, pawReleased } from '@/domain/pawMap'
import { localeService } from '@/services/local/localeService'
import { newItemsText, resultStats } from './format'
import { bestCombo } from '@/domain/combo'
import { Summary, SummaryButton } from './Summary'
import { freshIntroItems } from '@/domain/freshIntro'
import { activeSrs, taughtBefore } from '@/domain/taught'
import { CAFE_PATH, cafeReplaySession } from '@/domain/cafe'

type Phase = 'play' | 'summary' | 'finger' | 'login'

export function LessonRoute() {
  const { lessonId = '' } = useParams()
  const [params] = useSearchParams()
  const routeKey = `${lessonId}:${params.get('langkah') ?? ''}:${params.get('sesi') ?? ''}`
  if (lessonId === 'paw-01') return <PawLesson key={routeKey} />
  if (lessonId === 'paw-02') return <Paw02Lesson key={routeKey} />
  if (coursePaw(lessonId)) return <CoursePawRoute key={routeKey} pawId={lessonId} />
  return <CourseLesson key={routeKey} lessonId={lessonId} />
}

const pawTitleOf = (id: string) =>
  id === paw02.id || coursePaw(id)
    ? (coursePaw(id) ?? paw02).title[localeService.locale]
    : t.paw01.title

/** Isi soal Paw dimuat saat Paw dibuka, bukan bersama aplikasi. */
function CoursePawRoute({ pawId }: { pawId: string }) {
  const navigate = useNavigate()
  const { progress } = useAppState()
  const admin = useAdmin()
  if (!pawReleased(pawId, admin)) {
    const target = nextIncompletePawId(progress)
    return (
      <NotReady
        message={t.pawCourse.unreleased}
        action={
          target
            ? { label: pawTitleOf(target), onClick: () => navigate(`/pelajaran/${target}`) }
            : undefined
        }
        secondary={
          target ? { label: t.summary.backToMap, onClick: () => navigate('/belajar') } : undefined
        }
      />
    )
  }
  return <CoursePawLoader key={pawId} pawId={pawId} />
}

function CoursePawLoader({ pawId }: { pawId: string }) {
  const navigate = useNavigate()
  const loaded = useAsync(() => loadCoursePaw(pawId), [pawId])
  if (loaded.status === 'loading') return <LessonSkeleton />
  // Gagal muat (biasanya tanpa internet) dibedakan dari Paw yang memang tidak ada.
  if (loaded.status === 'failed')
    return (
      <NotReady
        message={t.lesson.offline}
        action={{ label: t.common.retry, onClick: loaded.retry }}
        secondary={{ label: t.summary.backToMap, onClick: () => navigate('/belajar') }}
      />
    )
  if (!loaded.data) return <NotReady />
  return <CoursePawLesson paw={loaded.data} />
}

function CourseLesson({ lessonId }: { lessonId: string }) {
  const navigate = useNavigate()
  const { progress, srs } = useAppState()
  const found = findLesson(course, lessonId)
  const unitId = found?.unit.id ?? ''
  const unit = useAsync(
    () => (unitId ? contentService.getUnit(unitId) : Promise.resolve(null)),
    [unitId],
  )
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
    return done < total ? done : cafeReplaySession(lessonId, total)
  })
  const [phase, setPhase] = useState<Phase>('play')
  const [outcome, setOutcome] = useState<LessonOutcome | null>(null)
  const [result, setResult] = useState<PlayerResult | null>(null)
  const [start] = useState(() => ({
    srs: activeSrs(course, progress, srs.items, srs.words),
    lastAccuracy: progress.lastAccuracy,
    lesson: progress.lessons[lessonId],
    now: Date.now(),
  }))
  const session = unit.data?.lessons.find((lesson) => lesson.id === lessonId)?.sessions[
    sessionIndex
  ]
  const introduced = useMemo(
    () =>
      freshIntroItems(
        lessonId,
        progress.lessons[lessonId],
        unit.data?.lessons.find((lesson) => lesson.id === lessonId)?.sessions ?? [],
        sessionIndex,
      ),
    // Dibaca sekali per sesi: selesai satu sesi tidak boleh mengubah soal yang sedang berjalan.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [lessonId, sessionIndex, unit.data],
  )
  const questions = useMemo(() => {
    if (!session) return []
    if (session.fixedOrder) return session.questions
    const voiced = audioService.hasVoice
    // Butir kurikulum lama yang belum diajarkan di jalur sekarang diistirahatkan, dan sisipan hanya memakai
    // butir dari pelajaran sebelum pelajaran ini.
    const before = taughtBefore(course, lessonId)
    const allowed = (id: string) =>
      before === null || !/^(vocab|pattern):/.test(id) || before.has(id)
    const earlier =
      unit.data?.lessons
        .find((lesson) => lesson.id === lessonId)
        ?.sessions.slice(0, sessionIndex)
        .flatMap((other) => other.questions.flatMap((question) => question.items)) ?? []
    const srsNow = Object.fromEntries(
      Object.entries(start.srs).filter(([id]) => !introduced.has(id) && allowed(id)),
    )
    const known = new Set([...Object.keys(srsNow), ...earlier])
    const pool = [unit.data, previous.data].flatMap(
      (content) =>
        content?.lessons.flatMap((lesson) => lesson.sessions.flatMap((other) => other.questions)) ??
        [],
    )
    const diverse = diversifyLesson(session.questions, pool, known, voiced)
    const varied = varyLesson(diverse, known, voiced)
    return mixLessonSession(
      varied,
      srsNow,
      itemsById,
      start.now,
      start.lastAccuracy,
      voiced,
      pool,
      allowed,
      earlier,
    ).questions
  }, [session, start, unit.data, previous.data, introduced, lessonId, sessionIndex])

  if (!found) return <NotReady />
  if (unit.status === 'loading' || previous.status === 'loading') return <Loading />
  if (unit.status === 'failed' || previous.status === 'failed')
    return (
      <LoadFailed
        onRetry={() => {
          if (unit.status === 'failed') unit.retry()
          if (previous.status === 'failed') previous.retry()
        }}
      />
    )
  if (!session) return <NotReady />
  const cafePrepared = session.fixedOrder && unit.data?.cafe !== undefined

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
      cafePrepared,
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
    // Koban tidak ikut terbang ke peta: ringkasan sesi sudah menerbangkannya ke bilah harian.
    navigate('/belajar', { state: { rewards } })
  }

  const afterSummary = () => {
    if (!outcome) return
    if (outcome.lessonCompleted) setPhase('finger')
    else if (outcome.askToSignIn) setPhase('login')
    else home()
  }
  const openCafe = () => navigate(CAFE_PATH)

  if (phase === 'play') {
    return (
      <LessonPlayer
        questions={questions}
        retryMistakes={!session.fixedOrder}
        cards={session.cards}
        introduced={introduced}
        items={itemsById}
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
        kobanGained={outcome.kobanGained}
        kobanToday={outcome.kobanToday}
        kobanBefore={outcome.kobanBefore}
        kobanCapped={outcome.kobanCapped}
        xp={outcome.xpGained}
        onContinue={() => (outcome.askToSignIn ? setPhase('login') : home())}
        onCafe={cafePrepared && !outcome.askToSignIn ? openCafe : undefined}
      />
    )
  }

  const mistakes = new Set(
    result.answers.filter((answer) => !answer.correct).map((answer) => answer.questionId),
  ).size
  // Ajakan santai tampil di setiap sesi yang memenuhi syarat, tapi hanya kalau sesudah ringkasan langsung
  // kembali ke peta, supaya layar jari selesai dan ajakan masuk tidak terlewat.
  const quiet = !outcome.lessonCompleted && !outcome.askToSignIn
  const invite = quiet ? pickInvite({ mistakes, unit: found.unit, items: srs.items }) : null
  const repeated = (start.lesson?.sessionsDone ?? 0) >= outcome.sessionsTotal

  return (
    <>
      <Summary
        combo={bestCombo(result.answers)}
        accuracy={result.accuracy}
        title={result.perfect ? t.summary.perfectTitle : t.summary.title}
        subtitle={`${found.unit.code} · ${found.lesson.title}${
          found.lesson.sessions > 1
            ? ` · ${t.summary.sessionProgress(outcome.sessionsDone, outcome.sessionsTotal)}`
            : ''
        }`}
        outcome={outcome}
        learning={{
          label: found.lesson.title,
          kind: repeated ? 'accuracy' : 'sessions',
          before: repeated
            ? Math.round((start.lesson?.bestAccuracy ?? 0) * 100)
            : (start.lesson?.sessionsDone ?? 0),
          done: repeated
            ? Math.round(Math.max(start.lesson?.bestAccuracy ?? 0, result.accuracy) * 100)
            : outcome.sessionsDone,
          total: repeated ? 100 : outcome.sessionsTotal,
        }}
        perfect={result.perfect}
        stats={resultStats({
          xp: outcome.xpGained,
          accuracy: result.accuracy,
          durationMs: result.durationMs,
          questions: questions.length,
        })}
        items={
          (newItemsText(outcome.newItems) || result.accuracy < SLOW_ACCURACY) && (
            <span>
              {newItemsText(outcome.newItems)}
              {result.accuracy < SLOW_ACCURACY && ` ${t.summary.slowNext}`}
            </span>
          )
        }
        extra={
          invite && (
            <InviteCard invite={invite} onGo={() => navigate(invite.path, { replace: true })} />
          )
        }
        actions={
          cafePrepared && !outcome.lessonCompleted && !outcome.askToSignIn ? (
            <>
              <SummaryButton onClick={openCafe}>{t.cafe.practiceTitle}</SummaryButton>
              <Button block variant="secondary" onClick={home}>
                {t.common.continue}
              </Button>
            </>
          ) : (
            <SummaryButton onClick={afterSummary} />
          )
        }
      />
      <LoginPrompt open={phase === 'login'} onLater={home} onLinked={home} />
    </>
  )
}
