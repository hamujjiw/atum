import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { RewardFly, type Reward } from '@/components/app/RewardFly'
import { StatsBar } from '@/components/app/StatsBar'
import { useToast } from '@/components/app/Toast'
import { Button, Cat, Paw, Skeleton } from '@/components/ui'
import type { LessonView, StageView, UnitView } from '@/domain/courseView'
import { focusFor } from '@/domain/focus'
import { skippedStages } from '@/domain/stageSkip'
import { clearDemoStatus } from '@/demo/applyPreset'
import { DemoReturn } from '@/demo/DemoReturn'
import { useAdmin } from '@/hooks/useAdmin'
import { useAppState } from '@/hooks/useAppState'
import { useCourseView } from '@/hooks/useCourseView'
import { useStats } from '@/hooks/useStats'
import { reducedMotion } from '@/lib/motion'
import { course } from '@/services/local/contentService'
import { t } from '@/strings'
import { LoginPrompt } from '../login/LoginPrompt'
import { ChatOffer } from './ChatOffer'
import { offerChatAgain } from './chatOfferState'
import { FocusCard } from './FocusCard'
import { LessonPopover } from './LessonPopover'
import { nextSessionIndex } from './mapLayout'
import { PawMap } from './PawMap'
import { SkipStageSheet } from './SkipStageSheet'
import { StreakSheet } from './StreakSheet'
import { UnitSheet } from './UnitSheet'
import styles from './Home.module.css'

type Status = 'ready' | 'loading' | 'failed'

export function Home() {
  const state = useAppState()
  const view = useCourseView()
  const stats = useStats()
  const navigate = useNavigate()
  const location = useLocation()
  const [toast, showToast] = useToast()
  // Hadiah dari sesi yang baru selesai terbang ke bar atas sekali saja, lalu dihapus dari riwayat.
  const [rewards, setRewards] = useState<Reward[] | null>(() => {
    const list = (location.state as { rewards?: Reward[] } | null)?.rewards
    return list?.length && !reducedMotion() ? list : null
  })
  const [open, setOpen] = useState<{ unit: UnitView; lesson: LessonView } | null>(null)
  const [sheetUnit, setSheetUnit] = useState<UnitView | null>(null)
  const [skipTarget, setSkipTarget] = useState<StageView | null>(null)
  const [streakOpen, setStreakOpen] = useState(false)
  const [loginFor, setLoginFor] = useState<string | null>(null)
  const [status, setStatus] = useState<Status>(
    state.demo.homeStatus === 'test' ? 'loading' : 'ready',
  )
  const currentRef = useRef<HTMLButtonElement>(null)

  // Admin bisa membuka pelajaran, ulangan, dan ujian mana pun untuk memeriksa isinya.
  const admin = useAdmin()
  const guestBlocked = state.auth.status === 'guest' && state.progress.guestLessonUsed

  useEffect(() => {
    if (!(location.state as { rewards?: Reward[] } | null)?.rewards) return
    // Baru selesai satu sesi: obrolan yang tadi ditunda boleh ditawarkan lagi.
    offerChatAgain()
    navigate(location.pathname, { replace: true, state: null })
  }, [location, navigate])

  useEffect(() => {
    if (status !== 'loading') return
    const timer = window.setTimeout(() => setStatus('failed'), 1600)
    return () => window.clearTimeout(timer)
  }, [status])

  useEffect(() => {
    if (status !== 'ready') return
    const target = currentRef.current
    if (target && target.getBoundingClientRect().bottom > window.innerHeight - 120) {
      target.scrollIntoView({ block: 'center' })
    }
  }, [status])

  const startLesson = useCallback(
    (lesson: LessonView, session?: number) => {
      const path = `/pelajaran/${lesson.meta.id}${session === undefined ? '' : `?sesi=${session + 1}`}`
      if (guestBlocked) {
        setOpen(null)
        setLoginFor(path)
        return
      }
      navigate(path)
    },
    [guestBlocked, navigate],
  )

  const onToe = (unit: UnitView, lesson: LessonView) => {
    if (lesson.status === 'locked' && !admin) {
      showToast(unit.status === 'locked' ? t.home.nodeLocked : t.home.lessonLocked)
      return
    }
    setOpen((current) => (current?.lesson.meta.id === lesson.meta.id ? null : { unit, lesson }))
  }

  const onPad = (unit: UnitView) => {
    if (unit.test.status === 'locked' && !admin) {
      showToast(unit.status === 'locked' ? t.home.nodeLocked : t.home.testLocked)
      return
    }
    if (!unit.meta.test.playable) {
      showToast(t.lessonCard.notReady)
      return
    }
    const path = `/ulangan-unit/${unit.meta.id}`
    if (guestBlocked) setLoginFor(path)
    else navigate(path)
  }

  const onExam = (stage: StageView) => {
    if (!stage.exam || (stage.exam.status === 'locked' && !admin)) {
      showToast(t.home.examLocked)
      return
    }
    const path = `/ujian-tahap/${stage.meta.id}`
    if (guestBlocked) setLoginFor(path)
    else navigate(path)
  }

  const onSkipStage = (stage: StageView) => setSkipTarget(stage)

  const onGuide = (unit: UnitView) => {
    if (unit.status === 'locked' && !admin) showToast(t.home.nodeLocked)
    else setSheetUnit(unit)
  }

  if (status !== 'ready') {
    return (
      <div className={styles.screen}>
        <StatsBar />
        {status === 'loading' ? (
          <main className={styles.loading} aria-busy="true" aria-label={t.home.loadingLabel}>
            <div className={styles.cards}>
              <Skeleton height={60} />
              <Skeleton height={60} />
            </div>
            <Skeleton height={76} />
            <div className={styles.walk} aria-hidden="true">
              {[0, 1, 2, 3].map((index) => (
                <Paw key={index} size={34} className={styles.walkPaw} />
              ))}
            </div>
            <p className={styles.muted}>{t.home.loadingWalk}</p>
          </main>
        ) : (
          <main className={styles.failed}>
            <Cat stage={stats.cat.stage} mood="sleep" size={150} label="" />
            <h1 className={styles.failedTitle}>{t.home.loadFailed}</h1>
            <Button
              onClick={() => {
                clearDemoStatus()
                setStatus('ready')
              }}
            >
              {t.common.retry}
            </Button>
          </main>
        )}
      </div>
    )
  }

  const focusRequires = focusFor(course, state.user?.onboarding?.reason)?.requires
  const slots: Partial<Record<string, ReactNode>> = {}
  if (focusRequires)
    slots[focusRequires] = (
      <FocusCard
        onStart={(lessonId) => {
          const path = `/pelajaran/${lessonId}`
          if (guestBlocked) setLoginFor(path)
          else navigate(path)
        }}
      />
    )

  return (
    <div className={styles.screen}>
      <StatsBar onStreak={() => setStreakOpen(true)} />
      <main className={styles.main}>
        <DemoReturn className={styles.demoReturn} />
        <PawMap
          stages={view.stages}
          slots={slots}
          catStage={stats.cat.stage}
          openLessonId={open?.lesson.meta.id ?? null}
          currentRef={currentRef}
          onToe={onToe}
          onPad={onPad}
          onExam={onExam}
          onGuide={onGuide}
          onSkipStage={onSkipStage}
          popover={
            open && (
              <LessonPopover
                unit={open.unit}
                lesson={open.lesson}
                admin={admin}
                onClose={() => setOpen(null)}
                onStart={(session) => startLesson(open.lesson, session)}
              />
            )
          }
        />
      </main>

      <UnitSheet
        unit={sheetUnit}
        onClose={() => setSheetUnit(null)}
        onStart={(unit) => {
          setSheetUnit(null)
          const lesson = unit.lessons.find((item) => item.status === 'current')
          if (lesson && nextSessionIndex(lesson) < lesson.meta.playableSessions) startLesson(lesson)
          else if (lesson) setOpen({ unit, lesson })
          else onPad(unit)
        }}
        onSkip={(unit) => {
          setSheetUnit(null)
          const path = `/ulangan-unit/${unit.meta.id}?lompat=1`
          if (guestBlocked) setLoginFor(path)
          else navigate(path)
        }}
      />
      <SkipStageSheet
        stage={skipTarget}
        skipped={skipTarget ? skippedStages(view, skipTarget.meta.id) : []}
        onClose={() => setSkipTarget(null)}
        onStart={(stage) => {
          setSkipTarget(null)
          const path = `/lompat-tahap/${stage.meta.id}`
          if (guestBlocked) setLoginFor(path)
          else navigate(path)
        }}
      />
      <StreakSheet open={streakOpen} onClose={() => setStreakOpen(false)} />
      <LoginPrompt
        open={loginFor !== null}
        required
        returnTo={loginFor ?? '/belajar'}
        onClose={() => setLoginFor(null)}
      />
      <ChatOffer
        ready={
          rewards === null &&
          open === null &&
          sheetUnit === null &&
          skipTarget === null &&
          !streakOpen &&
          loginFor === null
        }
        onStart={() => navigate('/ngobrol')}
      />
      {toast}
      {rewards && <RewardFly rewards={rewards} onDone={() => setRewards(null)} />}
    </div>
  )
}
