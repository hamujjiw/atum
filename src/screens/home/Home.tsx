import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { RewardFly, type Reward } from '@/components/app/RewardFly'
import { StatsBar } from '@/components/app/StatsBar'
import { useToast } from '@/components/app/Toast'
import { Button, Cat, Paw, Skeleton } from '@/components/ui'
import type { LessonView, StageView, UnitView } from '@/domain/courseView'
import { arrivalPath, FIRST_CITY } from '@/domain/city'
import { CAFE_CHECK_PATH, cafeAvailable, cafeCheckReady } from '@/domain/cafe'
import type { CityView } from '@/domain/courseView'
import { focusFor } from '@/domain/focus'
import { skippedStages } from '@/domain/stageSkip'
import { clearDemoStatus } from '@/demo/applyPreset'
import { DemoReturn } from '@/demo/DemoReturn'
import { useAdmin } from '@/hooks/useAdmin'
import { useLetterOffer } from '@/hooks/useLetters'
import { useSplashDone } from '@/hooks/useSplashDone'
import { useArrivalSeen } from '@/hooks/useArrival'
import { useAppState } from '@/hooks/useAppState'
import { useCity } from '@/hooks/useCity'
import { useCourseView } from '@/hooks/useCourseView'
import { useStats } from '@/hooks/useStats'
import { reducedMotion } from '@/lib/motion'
import { course } from '@/services/local/contentService'
import { TabHost } from '@/components/app/TabHost'
import { t } from '@/strings'
import { LoginPrompt } from '../login/LoginPrompt'
import { ChatOffer } from './ChatOffer'
import { LetterOffer } from './LetterOffer'
import { CityGate, CityHeader } from './CityBoard'
import { offerChatAgain } from './chatOfferState'
import { offerLetterAgain, postponedLetters } from './letterOfferState'
import { FocusCard } from './FocusCard'
import { LessonPopover } from './LessonPopover'
import { nextSessionIndex } from './mapLayout'
import { PawMap } from './PawMap'
import { SkipStageSheet } from './SkipStageSheet'
import { StreakSheet } from './StreakSheet'
import { TicketSheet } from './TicketSheet'
import { UnitSheet } from './UnitSheet'
import styles from './Home.module.css'

type Status = 'ready' | 'loading' | 'failed'

export function Home() {
  const state = useAppState()
  const view = useCourseView()
  const stats = useStats()
  const showCafeCheck =
    cafeAvailable(course, state.progress) && cafeCheckReady(state.progress, stats.now)
  const navigate = useNavigate()
  const location = useLocation()
  const [toast, showToast] = useToast()
  const arrivalSeen = useArrivalSeen(FIRST_CITY)
  const signedUp = state.user?.onboarding != null
  const { city, select } = useCity(view)
  const arrivals = state.user?.settings.arrivals
  const cityArrived = city.meta.id === FIRST_CITY || (arrivals?.includes(city.meta.id) ?? false)
  // Tiap kota menyambut sekali saat pertama dibuka: Fukuoka dengan animasi kereta, kota berikutnya dengan
  // sambutannya sendiri. Yang mulai langsung di Hiroshima tidak dipaksa menonton animasi Fukuoka.
  useEffect(() => {
    if (!signedUp) return
    if (city.meta.id === FIRST_CITY) {
      if (!arrivalSeen) navigate(arrivalPath(), { replace: true })
    } else if (!cityArrived) navigate(arrivalPath(undefined, city.meta.id), { replace: true })
  }, [signedUp, arrivalSeen, cityArrived, city.meta.id, navigate])
  // Hadiah dari sesi yang baru selesai terbang ke bar atas sekali saja, lalu dihapus dari riwayat.
  const [rewards, setRewards] = useState<Reward[] | null>(() => {
    const list = (location.state as { rewards?: Reward[] } | null)?.rewards
    return list?.length && !reducedMotion() ? list : null
  })
  const [open, setOpen] = useState<{ unit: UnitView; lesson: LessonView } | null>(null)
  const [sheetUnit, setSheetUnit] = useState<UnitView | null>(null)
  const [skipChoice, setSkipChoice] = useState<number | 'choose' | null>(null)
  const [streakOpen, setStreakOpen] = useState(false)
  const [ticketTo, setTicketTo] = useState<CityView | null>(null)
  const [loginFor, setLoginFor] = useState<string | null>(null)
  const splashDone = useSplashDone()
  // Surat didahulukan dari tawaran ngobrol, dan satu kali buka peta paling banyak satu pop-up.
  const letterOffer = useLetterOffer()
  const [letterShown, setLetterShown] = useState(false)
  const letterPending = letterOffer !== null && !postponedLetters.has(letterOffer.id)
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
    offerLetterAgain()
    navigate(location.pathname, { replace: true, state: null })
  }, [location, navigate])

  useEffect(() => {
    if (status !== 'loading') return
    const timer = window.setTimeout(() => setStatus('failed'), 1600)
    return () => window.clearTimeout(timer)
  }, [status])

  // Gulir ke pelajaran yang sedang berjalan sebelum peta digambar, supaya peta tidak melompat setelah tampil.
  // Lewat requestAnimationFrame (masih sebelum gambar pertama) karena AppShell mengembalikan gulir ke atas
  // sesudah efek halaman ini.
  useLayoutEffect(() => {
    if (status !== 'ready' || showCafeCheck) return
    const frame = requestAnimationFrame(() => {
      const target = currentRef.current
      if (target && target.getBoundingClientRect().bottom > window.innerHeight - 120) {
        target.scrollIntoView({ block: 'center' })
      }
    })
    return () => cancelAnimationFrame(frame)
  }, [status, showCafeCheck])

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
      showToast(
        unit.gated
          ? t.home.kanaGate
          : unit.status === 'locked'
            ? t.home.nodeLocked
            : t.home.lessonLocked,
      )
      return
    }
    setOpen((current) => (current?.lesson.meta.id === lesson.meta.id ? null : { unit, lesson }))
  }

  const onPad = (unit: UnitView) => {
    if (unit.test.status === 'locked' && !admin) {
      showToast(
        unit.gated
          ? t.home.kanaGate
          : unit.status === 'locked'
            ? t.home.nodeLocked
            : t.home.testLocked,
      )
      return
    }
    if (!unit.meta.test.playable) {
      showToast(t.lessonCard.notReady)
      return
    }
    // Unit yang sudah lulus diulang lewat soal ulang dari isinya, bukan ulangan unit yang sama lagi.
    const path =
      unit.test.status === 'done' && !admin
        ? `/ulangan/sesi?unit=${unit.meta.id}`
        : `/ulangan-unit/${unit.meta.id}`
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

  const onGuide = (unit: UnitView) => {
    if (unit.status === 'locked' && !admin)
      showToast(unit.gated ? t.home.kanaGate : t.home.nodeLocked)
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
            <Cat mood="sleep" size={150} label="" />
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

  const cityStages = view.stages.filter((stage) => stage.city === city.meta.id)
  const skipDestinations = cityStages.filter(
    (stage) => skippedStages(view, stage.meta.id).length > 0,
  )
  const skipTarget = skipDestinations.find((stage) => stage.meta.id === skipChoice)
  // Atum menyapa tepat di bawah unit yang sedang berjalan, karena peta langsung digulir ke sana.
  // Kalau semua unit di kota ini sudah selesai, ia menunggu di bawah peta.
  const currentUnit = cityStages
    .flatMap((stage) => stage.units)
    .find((unit) => unit.status === 'current')
  const host = (
    <TabHost tab="belajar" lines={stats.streak > 0 ? [t.hosts.streak(stats.streak)] : []} />
  )
  if (currentUnit) {
    const id = currentUnit.meta.id
    slots[id] = (
      <>
        {host}
        {slots[id]}
      </>
    )
  }

  const cityIndex = view.cities.findIndex((entry) => entry.meta.id === city.meta.id)
  const nextCity = view.cities[cityIndex + 1]
  const goToCity = (target: CityView) => {
    void select(target.meta.id)
    window.scrollTo({ top: 0 })
  }

  const popupsReady =
    rewards === null &&
    open === null &&
    sheetUnit === null &&
    skipChoice === null &&
    ticketTo === null &&
    !streakOpen &&
    loginFor === null &&
    splashDone

  return (
    <div className={styles.screen}>
      <StatsBar onStreak={() => setStreakOpen(true)} />
      {showCafeCheck && (
        <div className={styles.cafeCheck}>
          <Button block variant="secondary" onClick={() => navigate(CAFE_CHECK_PATH)}>
            {t.cafe.delayedTitle}
          </Button>
        </div>
      )}
      <main className={styles.main}>
        <DemoReturn className={styles.demoReturn} />
        <div className={styles.cityHead}>
          <CityHeader
            city={city}
            index={cityIndex}
            total={view.cities.length}
            onChange={() => navigate('/kota')}
          />
        </div>
        <PawMap
          stages={cityStages}
          admin={admin}
          firstSkipStageId={skipDestinations[0]?.meta.id}
          slots={slots}
          openLessonId={open?.lesson.meta.id ?? null}
          currentRef={currentRef}
          onToe={onToe}
          onPad={onPad}
          onExam={onExam}
          onGuide={onGuide}
          onSkipStage={() => setSkipChoice('choose')}
          popover={
            open && (
              <LessonPopover
                key={open.lesson.meta.id}
                unit={open.unit}
                lesson={open.lesson}
                admin={admin}
                onClose={() => setOpen(null)}
                onStart={(session) => startLesson(open.lesson, session)}
              />
            )
          }
        />
        {!currentUnit && <div className={styles.hostFoot}>{host}</div>}
        {nextCity && (
          <div className={styles.cityGate}>
            <CityGate
              from={city}
              to={nextCity}
              failedAt={state.user?.settings.ticketFailedAt?.[nextCity.meta.id]}
              now={stats.now}
              onGo={() => goToCity(nextCity)}
              onTicket={() => setTicketTo(nextCity)}
            />
          </div>
        )}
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
        open={skipChoice !== null}
        destinations={skipDestinations}
        stage={skipTarget}
        skipped={skipTarget ? skippedStages(view, skipTarget.meta.id) : []}
        onSelect={(id) => setSkipChoice(id ?? 'choose')}
        onClose={() => setSkipChoice(null)}
        onStart={(stage) => {
          setSkipChoice(null)
          const path = `/lompat-tahap/${stage.meta.id}`
          if (guestBlocked) setLoginFor(path)
          else navigate(path)
        }}
      />
      <StreakSheet open={streakOpen} onClose={() => setStreakOpen(false)} />
      <TicketSheet
        to={ticketTo}
        from={city}
        onClose={() => setTicketTo(null)}
        onStart={(target) => {
          setTicketTo(null)
          const path = `/tiket/${target.meta.id}`
          if (guestBlocked) setLoginFor(path)
          else navigate(path)
        }}
      />
      <LoginPrompt
        open={loginFor !== null}
        required
        returnTo={loginFor ?? '/belajar'}
        onClose={() => setLoginFor(null)}
      />
      <LetterOffer ready={popupsReady} onShown={() => setLetterShown(true)} />
      <ChatOffer
        ready={popupsReady && !letterPending && !letterShown}
        onStart={() => navigate('/ngobrol')}
      />
      {toast}
      {rewards && <RewardFly rewards={rewards} onDone={() => setRewards(null)} />}
    </div>
  )
}
