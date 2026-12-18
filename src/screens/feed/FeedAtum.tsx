import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { useLocation, useNavigate } from 'react-router'
import page from '@/components/app/Page.module.css'
import { Button, Cat, Icon, IconButton } from '@/components/ui'
import { SAWERIA_URL } from '@/domain/feedAtum'
import { useAppState } from '@/hooks/useAppState'
import { useSupportMilestoneState } from '@/hooks/useSupportMilestone'
import { cx } from '@/lib/cx'
import { delay, reducedMotion } from '@/lib/motion'
import { t } from '@/strings'
import styles from './FeedAtum.module.css'

const PLUMP_HEART_PATH =
  'M14 23.4 C11.8 22.0 3.2 16.4 3.2 9.8 C3.2 5.9 6.2 3.2 9.6 3.2 C11.7 3.2 13.2 4.3 14 5.8 C14.8 4.3 16.3 3.2 18.4 3.2 C21.8 3.2 24.8 5.9 24.8 9.8 C24.8 16.4 16.2 22.0 14 23.4 Z'

const heartToneClass = {
  coral: styles.heartCoral,
  rose: styles.heartRose,
  peach: styles.heartPeach,
} as const

// Dasar `--duration-feed-hearts` 5.800 ms; pengali `pace` memberi rentang siklus tenang 5,6–6,4 dtk.
const heartSpecs = [
  { x: 7, y: 63, size: 8.8, drift: -1, pace: 1, tone: 'coral' },
  { x: 93, y: 58, size: 9.2, drift: 1, pace: 1.07, tone: 'rose' },
  { x: 9, y: 42, size: 9.6, drift: -1, pace: 0.97, tone: 'peach' },
  { x: 91, y: 38, size: 8.4, drift: 1, pace: 1.03, tone: 'coral' },
  { x: 15, y: 22, size: 8.8, drift: -1, pace: 1.1, tone: 'rose' },
  { x: 85, y: 20, size: 9.4, drift: 1, pace: 0.98, tone: 'peach' },
  { x: 37, y: 9, size: 8, drift: -1, pace: 1.05, tone: 'peach' },
  { x: 63, y: 10, size: 8.6, drift: 1, pace: 1.02, tone: 'coral' },
] as const

const patHeartSpecs = [
  { x: 34, y: 11, size: 6.2, drift: -1, rot: -10, delayMs: 0, tone: 'coral' },
  { x: 50, y: 7, size: 7, drift: 0, rot: 0, delayMs: 70, tone: 'rose' },
  { x: 66, y: 11, size: 6, drift: 1, rot: 10, delayMs: 140, tone: 'peach' },
] as const

// Jeda maksimum hati elus (140 ms) + durasi `--duration-feed-pat-heart` (880 ms) + margin bersih.
const PAT_CLEANUP_MS = 1050

function PlumpHeart() {
  return (
    <svg viewBox="0 0 28 26" aria-hidden="true">
      <path d={PLUMP_HEART_PATH} fill="currentColor" />
    </svg>
  )
}

function InteractiveFeedCat() {
  const [patId, setPatId] = useState(0)
  const nextPatId = useRef(0)
  const patTimer = useRef(0)

  useEffect(() => () => window.clearTimeout(patTimer.current), [])

  function handlePat() {
    if (reducedMotion()) return
    nextPatId.current += 1
    setPatId(nextPatId.current)
    window.clearTimeout(patTimer.current)
    patTimer.current = window.setTimeout(() => setPatId(0), PAT_CLEANUP_MS)
  }

  return (
    <div
      className={styles.cat}
      aria-hidden="true"
      data-feed-art=""
      data-pat={patId ? (patId % 2 === 0 ? 'a' : 'b') : undefined}
      onClick={handlePat}
    >
      <Cat
        mascot="atum"
        mood="idle"
        expression="happy"
        wear={null}
        look={null}
        size="102%"
        animated
        label=""
        className={styles.mascot}
      />
      <div className={styles.hearts} data-feed-hearts>
        {heartSpecs.map(({ x, y, size, drift, pace, tone }, index) => (
          <span
            key={x}
            className={cx(styles.heart, heartToneClass[tone])}
            style={
              {
                left: `${x}%`,
                top: `${y}%`,
                width: `${size}%`,
                '--phase': ((index * 3) % heartSpecs.length) / heartSpecs.length,
                '--drift': drift,
                '--pace': pace,
              } as CSSProperties
            }
          >
            <PlumpHeart />
          </span>
        ))}
      </div>
      {patId > 0 && (
        <div key={patId} className={styles.patHearts} data-feed-pat-hearts="" aria-hidden="true">
          {patHeartSpecs.map(({ x, y, size, drift, rot, delayMs, tone }) => (
            <span
              key={x}
              className={cx(styles.patHeart, heartToneClass[tone])}
              style={
                {
                  ...delay(delayMs),
                  left: `${x}%`,
                  top: `${y}%`,
                  width: `${size}%`,
                  '--drift': drift,
                  '--pat-rot': `${rot}deg`,
                } as CSSProperties
              }
            >
              <PlumpHeart />
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

export function FeedCat({ small = false }: { small?: boolean }) {
  if (small) {
    return (
      <div className={styles.smallCat} aria-hidden="true">
        <Cat
          mascot="atum"
          mood="happy"
          wear={null}
          look={null}
          size="108%"
          animated={false}
          label=""
          className={styles.smallMascot}
        />
      </div>
    )
  }
  return <InteractiveFeedCat />
}

export function FeedAtum() {
  const navigate = useNavigate()
  const { auth, user } = useAppState()
  const { milestone, loading: milestoneLoading } = useSupportMilestoneState('mobile')
  const sortedStepPositions = milestone
    ? milestone.steps.map((step) => step.positionPct).sort((a, b) => a - b)
    : []
  const stepsAligned = sortedStepPositions.every(
    (position, index) => index === 0 || position - sortedStepPositions[index - 1]! >= 30,
  )
  const hasEndStep = Boolean(milestone?.steps.some((step) => step.positionPct >= 100))
  const fromPreview = Boolean(
    (useLocation().state as { fromPreview?: boolean } | null)?.fromPreview,
  )
  const canVisitProfile = auth.status !== 'signedOut' && Boolean(user?.onboarding)
  function handleBack() {
    if (fromPreview) {
      navigate(-1)
      return
    }
    if (canVisitProfile) {
      navigate('/profil')
      return
    }
    // Tanpa bukti entri SPA sebelumnya (`idx > 0`), browser tidak membedakan `history.length > 1`
    // akibat riwayat mundur vs maju (mis. pulang dari Saweria di tab baru) atau tab `about:blank`.
    // Ganti entri ini ke `/` agar tombol Kembali selalu bekerja dan tombol Back browser langsung
    // kembali ke halaman asal tanpa membuka ulang `/feed-atum`.
    const idx = (window.history.state as { idx?: number } | null)?.idx
    if (typeof idx === 'number' && idx > 0) {
      navigate(-1)
      return
    }
    navigate('/', { replace: true })
  }
  return (
    <main className={styles.screen}>
      <header className={page.topBar}>
        <IconButton icon="chevronLeft" label={t.common.back} onClick={handleBack} />
        <h1 className={page.topTitle}>{t.feed.title}</h1>
        <span aria-hidden="true" />
      </header>
      <div className={styles.content}>
        <FeedCat />
        <div className={styles.copy}>
          <h2 className={page.title}>{t.feed.heading}</h2>
          <p className={styles.body}>{t.feed.body}</p>
        </div>
        {milestone ? (
          <section
            className={cx(styles.milestone, milestone.percent >= 100 && styles.milestoneComplete)}
            aria-labelledby="support-milestone-title"
            data-support-milestone=""
            data-complete={String(milestone.percent >= 100)}
          >
            <div className={styles.milestoneHead}>
              <div className={styles.milestoneMeta}>
                <h3 id="support-milestone-title" className={styles.milestoneTitle}>
                  {t.feed.milestone.title}
                </h3>
                <p className={styles.milestoneCount}>
                  <Icon name="heart" size={14} className={styles.milestoneHeart} />
                  <span>{t.feed.milestone.count(milestone.supportCount)}</span>
                </p>
              </div>
              <span className={styles.milestonePercent}>
                {t.feed.milestone.percent(milestone.percent)}
              </span>
            </div>
            <div className={styles.milestoneRail}>
              <div
                className={styles.milestoneTrack}
                role="progressbar"
                aria-label={t.feed.milestone.progressLabel}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={milestone.percent}
                aria-valuetext={t.feed.milestone.percent(milestone.percent)}
              >
                <div
                  className={cx(
                    styles.milestoneFill,
                    milestone.percent > 0 && styles.milestoneFillActive,
                  )}
                  style={{ width: `${milestone.percent}%` }}
                />
              </div>
              {milestone.steps.map((step) => {
                const isEnd = step.positionPct >= 100
                const isStart = step.positionPct <= 0
                return (
                  <span
                    key={step.key}
                    className={cx(
                      styles.milestoneNode,
                      isStart && styles.milestoneNodeStart,
                      isEnd && styles.milestoneNodeEnd,
                      step.reached && styles.milestoneNodeReached,
                    )}
                    style={
                      !isStart && !isEnd
                        ? { left: `clamp(14px, ${step.positionPct}%, calc(100% - 38px))` }
                        : undefined
                    }
                    aria-hidden="true"
                  >
                    {step.reached ? (
                      <Icon name="check" size={13} strokeWidth={3} />
                    ) : (
                      <span className={styles.milestoneDot} />
                    )}
                  </span>
                )
              })}
            </div>
            <ul
              className={cx(
                styles.milestoneSteps,
                stepsAligned ? styles.milestoneStepsAligned : styles.milestoneStepsRow,
              )}
            >
              {milestone.steps.map((step) => {
                const isEnd = step.positionPct >= 100
                const isStart = step.positionPct <= 0
                return (
                  <li
                    key={step.key}
                    className={cx(
                      styles.milestoneStep,
                      stepsAligned && isStart && styles.milestoneStepStart,
                      stepsAligned && isEnd && styles.milestoneStepEnd,
                      step.reached && styles.milestoneStepReached,
                    )}
                    style={
                      stepsAligned && !isStart && !isEnd
                        ? {
                            left: `clamp(30px, ${step.positionPct}%, calc(100% - ${hasEndStep ? 92 : 30}px))`,
                          }
                        : undefined
                    }
                    data-support-step={step.key}
                    data-reached={String(step.reached)}
                  >
                    {!stepsAligned && (
                      <span
                        className={cx(
                          styles.milestoneInlineDot,
                          step.reached && styles.milestoneInlineDotReached,
                        )}
                        aria-hidden="true"
                      />
                    )}
                    <span>{t.feed.milestone.steps[step.key]}</span>
                    <span className="sr-only">
                      {', '}
                      {step.reached ? t.feed.milestone.reached : t.feed.milestone.upcoming}
                    </span>
                  </li>
                )
              })}
            </ul>
          </section>
        ) : (
          milestoneLoading && (
            <div
              className={styles.milestoneSkeleton}
              aria-hidden="true"
              data-support-milestone-loading=""
            >
              <div className={styles.milestoneHead}>
                <div className={styles.milestoneMeta}>
                  <span className={cx(styles.milestoneBar, styles.milestoneBarTitle)} />
                  <span className={cx(styles.milestoneBar, styles.milestoneBarCount)} />
                </div>
                <span className={cx(styles.milestoneBar, styles.milestoneBarPill)} />
              </div>
              <div className={styles.milestoneRail}>
                <span className={cx(styles.milestoneBar, styles.milestoneBarTrack)} />
              </div>
              <div className={styles.milestoneSkeletonSteps}>
                <span className={cx(styles.milestoneBar, styles.milestoneBarStep)} />
                <span className={cx(styles.milestoneBar, styles.milestoneBarStep)} />
              </div>
            </div>
          )
        )}
        <div className={styles.actions}>
          <Button
            block
            icon={<Icon name="heart" size={18} />}
            onClick={() => window.location.assign(SAWERIA_URL)}
          >
            {t.feed.action}
          </Button>
          <p className={page.small}>{t.feed.optional}</p>
        </div>
      </div>
    </main>
  )
}
