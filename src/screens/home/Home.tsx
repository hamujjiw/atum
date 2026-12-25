import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router'
import { BootSplash } from '@/app/BootSplash'
import { addTour, hasTour } from '@/domain/tabTour'
import { useDevicePref } from '@/hooks/useDevicePref'
import { AppTour } from '@/components/app/AppTour'
import { EventBanner } from '@/components/app/EventBanner'
import { RewardFly, type Reward } from '@/components/app/RewardFly'
import { StatsBar } from '@/components/app/StatsBar'
import { useToast } from '@/components/app/Toast'
import { Button, Cat, Icon, Skeleton } from '@/components/ui'
import { levelExamOf } from '@/domain/levelExam'
import { nextChat } from '@/domain/chat'
import type { LessonView, StageView, UnitView } from '@/domain/courseView'
import { CAFE_CHECK_PATH, cafeAvailable, cafeCheckReady } from '@/domain/cafe'
import type { CityView } from '@/domain/courseView'
import {
  buildPawMap,
  isPawMapCity,
  pawCityFinalStage,
  pawOfNode,
  pawStepPath,
} from '@/domain/pawMap'
import { skippedStagesFrom } from '@/domain/stageSkip'
import { clearDemoStatus } from '@/demo/applyPreset'
import { DemoReturn } from '@/demo/DemoReturn'
import { useOwnedProgress, usePaidLock } from '@/hooks/useAccess'
import { useAdmin } from '@/hooks/useAdmin'
import { useMascot } from '@/hooks/useMascot'
import { useSplashDone } from '@/hooks/useSplashDone'
import { useAdminPending } from '@/hooks/useAdminPending'
import { useAppState } from '@/hooks/useAppState'
import { usePawPrefetch } from '@/hooks/usePawPrefetch'
import { useCity } from '@/hooks/useCity'
import { useCourseView } from '@/hooks/useCourseView'
import { useStats } from '@/hooks/useStats'
import { reducedMotion } from '@/lib/motion'
import { localeService } from '@/services/local/localeService'
import { prefService, progressService } from '@/services'
import { chatUnitIds, course } from '@/services/local/contentService'
import { TabHost } from '@/components/app/TabHost'
import { t } from '@/strings'
import { LoginPrompt } from '../login/LoginPrompt'
import { LetterOffer } from './LetterOffer'
import { mapScrollPlan } from './mapLayout'
import { CityGate, CityHeader } from './CityBoard'
import { offerLetterAgain } from './letterOfferState'
import { LessonPopover } from './LessonPopover'
import { nextSessionIndex } from './mapLayout'
import { PawMap } from './PawMap'
import { SkipStageSheet } from './SkipStageSheet'
import { StreakSheet } from './StreakSheet'
import { TicketSheet } from './TicketSheet'
import { UnitSheet } from './UnitSheet'
import { ActivitiesSheet } from './ActivitiesSheet'
import { Shortcut } from './Shortcut'
import styles from './Home.module.css'
import { pageZoom } from '@/lib/zoom'

type Status = 'ready' | 'loading' | 'failed'
type HomeLocationState = {
  rewards?: Reward[]
  startTour?: boolean
  justArrived?: boolean
} | null

/** Posisi gulir peta per kota yang digulir pengguna sendiri, selama aplikasi terbuka. */
const mapScrollMemory = new Map<string, number>()
/** Bar statistik dan kartu unit menutupi bagian atas layar; bar tab menutupi bagian bawah. */
const MAP_TOP_INSET = 120
const MAP_BOTTOM_INSET = 120
const MAP_SETTLE_MS = 400

export function Home() {
  const { user } = useAppState()
  const view = useCourseView()
  const { city } = useCity(view)
  const location = useLocation()
  const chosen = user?.settings.city
  const cityLocked = Boolean(
    chosen && !view.cities.some((entry) => entry.unlocked && entry.meta.id === chosen),
  )
  if (useAdminPending(cityLocked)) return <BootSplash overlay />
  if (user?.onboarding && !user.settings.arrivals?.includes(city.meta.id))
    return <Navigate to="/tiba" replace state={location.state} />
  return <HomeMap />
}

function HomeMap() {
  const state = useAppState()
  const mascot = useMascot()
  const chatOffer = nextChat(course, useOwnedProgress(), mascot, chatUnitIds)
  const view = useCourseView()
  const stats = useStats()
  const showCafeCheck =
    cafeAvailable(course, state.progress) && cafeCheckReady(state.progress, stats.now)
  const navigate = useNavigate()
  const location = useLocation()
  const [toast, showToast] = useToast()
  const { city, select } = useCity(view)
  usePawPrefetch(state.progress, city.meta.id)
  // Hadiah dari sesi yang baru selesai terbang ke bar atas sekali saja, lalu dihapus dari riwayat.
  const navState = location.state as HomeLocationState
  const [rewards, setRewards] = useState<Reward[] | null>(() => {
    const list = navState?.rewards
    return list?.length && !reducedMotion() ? list : null
  })
  const [toursSeen, setToursSeen] = useDevicePref('toursSeen')
  const [manualTour, setManualTour] = useState(() => navState?.startTour === true)
  const [justArrived] = useState(() => navState?.justArrived === true)
  const [tourDismissed, setTourDismissed] = useState(false)
  const [seenKey, setSeenKey] = useState(location.key)

  if (location.key !== seenKey) {
    setSeenKey(location.key)
    if (navState?.rewards?.length && !reducedMotion()) setRewards(navState.rewards)
    if (navState?.startTour) {
      setManualTour(true)
      setTourDismissed(false)
    }
  }
  const [open, setOpen] = useState<{ unit: UnitView; lesson: LessonView } | null>(null)
  const [sheetUnit, setSheetUnit] = useState<UnitView | null>(null)
  const [skipTarget, setSkipTarget] = useState<StageView | null>(null)
  const [streakOpen, setStreakOpen] = useState(false)
  const [ticketTo, setTicketTo] = useState<CityView | null>(null)
  const [loginFor, setLoginFor] = useState<string | null>(null)
  const [activitiesOpen, setActivitiesOpen] = useState(false)
  // Admin bisa membuka pelajaran, ulangan, dan ujian mana pun untuk memeriksa isinya.
  const admin = useAdmin()
  const { canOpen } = usePaidLock()
  const levelExam = levelExamOf(course, state.progress, city.meta.jlptLevel ?? '', admin)
  const cityLevelExam = levelExam?.city === city.meta.id ? levelExam : null
  const splashDone = useSplashDone()
  const [status, setStatus] = useState<Status>(
    state.demo.homeStatus === 'test' ? 'loading' : 'ready',
  )
  const currentRef = useRef<HTMLButtonElement>(null)

  const guestBlocked = !admin && state.auth.status === 'guest' && state.progress.guestLessonUsed
  const isBrandNewProgress =
    Object.keys(state.progress.lessons).length === 0 &&
    Object.keys(state.progress.units).length === 0 &&
    (state.user?.stats.xpTotal ?? 0) === 0 &&
    (state.user?.stats.lessonsCompleted ?? 0) === 0
  const canAutoTour =
    Boolean(state.user?.onboarding) &&
    state.user?.settings.tourSeen !== true &&
    !state.demo.admin &&
    state.demo.homeStatus === 'normal' &&
    (isBrandNewProgress || (justArrived && Object.keys(state.progress.units).length === 0))
  // Yang mulai dari kana baru dikenalkan ke Belajar saat petanya terbuka.
  const afterKanaTour = hasTour(toursSeen, 'kana') && !hasTour(toursSeen, 'home')
  const tourOpen =
    status === 'ready' &&
    splashDone &&
    rewards === null &&
    !tourDismissed &&
    (manualTour || canAutoTour || afterKanaTour)

  const closeTour = useCallback(() => {
    setTourDismissed(true)
    setManualTour(false)
    void progressService.markTourSeen()
    // Diputar ulang dari Pengaturan: petunjuk tab lain ikut muncul lagi.
    setToursSeen(manualTour ? 'home' : addTour(prefService.get('toursSeen'), 'home'))
  }, [manualTour, setToursSeen])

  useEffect(() => {
    const current = location.state as HomeLocationState
    if (!current?.rewards && !current?.startTour && !current?.justArrived) return
    if (current.rewards) offerLetterAgain()
    navigate(location.pathname, { replace: true, state: null })
  }, [location, navigate])

  useEffect(() => {
    if (status !== 'loading') return
    const timer = window.setTimeout(() => setStatus('failed'), 1600)
    return () => window.clearTimeout(timer)
  }, [status])

  // Saat peta dibuka: pulihkan posisi kalau pengguna sendiri tadi menggulirnya, selain itu taruh jari aktif di tengah.
  // Lewat requestAnimationFrame (masih sebelum gambar pertama) karena AppShell mengembalikan gulir ke atas sesudah
  // efek halaman ini. Diperiksa lagi sesudah peta tenang, kalau browser (Safari) memulihkan gulir sendiri belakangan,
  // selama pengguna belum menyentuh peta.
  useLayoutEffect(() => {
    if (status !== 'ready' || showCafeCheck || tourOpen) return
    const key = city.meta.id
    let touched = false
    let restored = false
    const place = (saved: number | null) => {
      // Gulir dan kotak elemen dalam piksel layar; tinggi dokumen dan jarak tepi dalam piksel CSS (lib/zoom).
      const zoom = pageZoom()
      const target = currentRef.current?.getBoundingClientRect()
      const plan = mapScrollPlan({
        saved,
        max: document.documentElement.scrollHeight * zoom - window.innerHeight,
        target: target ? { top: target.top, bottom: target.bottom } : null,
        top: MAP_TOP_INSET * zoom,
        bottom: window.innerHeight - MAP_BOTTOM_INSET * zoom,
      })
      if (plan === 'center') currentRef.current?.scrollIntoView({ block: 'center' })
      else if (plan) {
        restored = true
        window.scrollTo(0, plan.restore)
      }
    }
    const frame = requestAnimationFrame(() => place(mapScrollMemory.get(key) ?? null))
    const settle = window.setTimeout(() => {
      if (!touched && !restored) place(null)
    }, MAP_SETTLE_MS)
    // Posisi dicatat saat digulir, karena saat halaman ditutup gulirnya sudah dikembalikan ke atas.
    let lastY = window.scrollY
    const onInput = () => {
      touched = true
    }
    const onScroll = () => {
      lastY = window.scrollY
    }
    const inputs = ['wheel', 'touchmove', 'keydown'] as const
    for (const type of inputs) window.addEventListener(type, onInput, { passive: true })
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      window.clearTimeout(settle)
      for (const type of inputs) window.removeEventListener(type, onInput)
      window.removeEventListener('scroll', onScroll)
      if (touched) mapScrollMemory.set(key, lastY)
    }
  }, [status, showCafeCheck, city.meta.id, tourOpen])

  const startLesson = useCallback(
    (lesson: LessonView, session?: number) => {
      // Sesudah pelajaran, peta kembali ke jari aktif yang baru, bukan ke posisi gulir lama.
      mapScrollMemory.clear()
      const paw = pawStepPath(lesson.meta.id)
      const pick = session === undefined ? '' : `sesi=${session + 1}`
      const path = paw
        ? `${paw}${pick ? `${paw.includes('?') ? '&' : '?'}${pick}` : ''}`
        : `/pelajaran/${lesson.meta.id}${pick ? `?${pick}` : ''}`
      if (guestBlocked) {
        setOpen(null)
        setLoginFor(path)
        return
      }
      navigate(path)
    },
    [guestBlocked, navigate],
  )

  // Paw yang butuh paket membuka layar terkuncinya sendiri (PaidGate).
  const openPaid = (unit: UnitView) => {
    if (unit.paid) navigate(`/pelajaran/${unit.meta.id}`)
    return unit.paid === true
  }

  const onToe = (unit: UnitView, lesson: LessonView) => {
    if (openPaid(unit)) return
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
    if (openPaid(unit)) return
    if (unit.test.status === 'locked' && !admin) {
      showToast(
        unit.gated
          ? t.home.kanaGate
          : unit.status === 'locked'
            ? t.home.nodeLocked
            : unit.status === 'completed'
              ? t.paw01.wait
              : t.home.testLocked,
      )
      return
    }
    if (!unit.meta.test.playable) {
      showToast(t.lessonCard.notReady)
      return
    }
    const pawPath = pawStepPath(unit.meta.test.id)
    if (pawPath) {
      if (guestBlocked) setLoginFor(pawPath)
      else navigate(pawPath)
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

  const onLevelExam = () => {
    if (!cityLevelExam) return
    if (!cityLevelExam.unlocked && !admin) {
      showToast(t.jlpt.locked)
      return
    }
    const path = `/ujian-jlpt/${cityLevelExam.level}`
    if (guestBlocked) setLoginFor(path)
    else navigate(path)
  }

  const onSkipStage = (stage: StageView) => setSkipTarget(stage)

  const onGuide = (unit: UnitView) => {
    if (openPaid(unit)) return
    const paw = pawOfNode(unit.meta.id)
    if (unit.status === 'locked' && !admin) showToast(t.home.nodeLocked)
    // Paw yang sedang berjalan membuka lembar unit, supaya bisa dilompati lewat tes singkat (Keputusan bagian 1).
    else if (paw && unit.status !== 'current') navigate(`/pelajaran/${paw}`)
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
                <Icon name="spinner" key={index} size={34} className={styles.walkPaw} />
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

  const pawCity = isPawMapCity(city.meta.id) ? city.meta.id : null
  const legacyCityStages = view.stages.filter((stage) => stage.city === city.meta.id)
  const legacyCityUnits = legacyCityStages.flatMap((stage) => stage.units)
  const legacyCityDone =
    legacyCityUnits.length > 0 && legacyCityUnits.every((unit) => unit.status === 'completed')
  const cityStages = pawCity
    ? buildPawMap(
        state.progress,
        {
          paw: (paw) => (paw.title ? paw.title[localeService.locale] : t.paw01.title),
          step: (title) => title[localeService.locale],
          stage:
            pawCity === 'sendai'
              ? t.home.sendaiPawStages
              : pawCity === 'tokyo'
                ? t.home.tokyoPawStages
                : pawCity === 'yokohama'
                  ? t.home.yokohamaPawStages
                  : pawCity === 'shizuoka'
                    ? t.home.shizuokaPawStages
                    : pawCity === 'nagoya'
                      ? t.home.nagoyaPawStages
                      : pawCity === 'kyoto'
                        ? t.home.kyotoPawStages
                        : pawCity === 'osaka'
                          ? t.home.osakaPawStages
                          : pawCity === 'kobe'
                            ? t.home.kobePawStages
                            : pawCity === 'okayama'
                              ? t.home.okayamaPawStages
                              : pawCity === 'hiroshima'
                                ? t.home.hiroshimaPawStages
                                : t.home.pawStages,
          exam: legacyCityStages.at(-1)?.exam?.title ?? t.exam.cityExam(city.meta.name),
        },
        admin,
        pawCity,
        legacyCityDone,
        canOpen,
      )
    : legacyCityStages
  const levelExamStageId =
    cityLevelExam && pawCity ? pawCityFinalStage(pawCity) : cityLevelExam?.stageId
  const cityUnits = cityStages.flatMap((stage) => stage.units)
  const header = pawCity
    ? {
        ...city,
        stages: cityStages,
        unitsDone: cityUnits.filter((unit) => unit.status === 'completed').length,
        unitsTotal: cityUnits.length,
      }
    : city
  // Saat ada unit aktif, mapCat sudah tampil di samping telapak (Opsi A), jadi TabHost duplikat
  // disembunyikan dan hanya tampil di bawah peta ketika tidak ada unit aktif di kota ini.
  const hasCurrentUnit = cityUnits.some((unit) => unit.status === 'current')
  const host = hasCurrentUnit ? null : (
    <TabHost tab="belajar" lines={stats.streak > 0 ? [t.hosts.streak(stats.streak)] : []} />
  )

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
    skipTarget === null &&
    ticketTo === null &&
    !streakOpen &&
    !activitiesOpen &&
    loginFor === null &&
    !tourOpen &&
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
          <EventBanner variant="home" />
          <CityHeader
            key={city.meta.id}
            city={header}
            index={cityIndex}
            total={view.cities.length}
          />
          <nav className={styles.shortcuts} aria-label={t.home.shortcuts}>
            <Shortcut icon="map" label={t.city.change} onClick={() => navigate('/kota')} />
            {pawCity && (
              <>
                <Shortcut
                  icon="cards"
                  label={t.activities.short}
                  fullLabel={t.activities.title}
                  onClick={() => setActivitiesOpen(true)}
                />
                <Shortcut
                  icon="book"
                  label={t.bukuPaw.title}
                  tourTarget="buku-paw"
                  onClick={() => navigate('/buku-paw', { state: { fromHome: true } })}
                />
              </>
            )}
            {chatOffer && (
              <Shortcut
                icon="chat"
                label={t.chat.homeShort}
                fullLabel={t.chat.homeEntry(t.mascots[chatOffer.partner].name)}
                onClick={() => navigate('/ngobrol')}
              />
            )}
          </nav>
        </div>
        <ActivitiesSheet
          open={activitiesOpen}
          onClose={() => setActivitiesOpen(false)}
          city={city.meta.id}
        />
        <PawMap
          stages={cityStages}
          levelExam={
            cityLevelExam && levelExamStageId !== undefined
              ? {
                  stageId: levelExamStageId,
                  title: t.jlpt.exam(cityLevelExam.level),
                  status: cityLevelExam.passed
                    ? 'done'
                    : cityLevelExam.unlocked
                      ? 'current'
                      : 'locked',
                }
              : undefined
          }
          openLessonId={open?.lesson.meta.id ?? null}
          currentRef={currentRef}
          onToe={onToe}
          onPad={onPad}
          onExam={onExam}
          onLevelExam={onLevelExam}
          onGuide={onGuide}
          onSkipStage={onSkipStage}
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
        {host && <div className={styles.hostFoot}>{host}</div>}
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
        stage={skipTarget}
        skipped={skipTarget ? skippedStagesFrom(cityStages, skipTarget.meta.id) : []}
        onClose={() => setSkipTarget(null)}
        onStart={(stage) => {
          setSkipTarget(null)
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
      <LetterOffer ready={popupsReady} />
      {tourOpen && <AppTour withInstall={manualTour} onClose={closeTour} />}
      {toast}
      {rewards && (
        <RewardFly rewards={rewards} streak={stats.streak} onDone={() => setRewards(null)} />
      )}
    </div>
  )
}
