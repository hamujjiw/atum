import type { CSSProperties } from 'react'
import { useLocation, useNavigate } from 'react-router'
import page from '@/components/app/Page.module.css'
import { Button, Cat, Icon, IconButton } from '@/components/ui'
import { SAWERIA_URL } from '@/domain/feedAtum'
import { useAppState } from '@/hooks/useAppState'
import { useSupportMilestoneState } from '@/hooks/useSupportMilestone'
import { cx } from '@/lib/cx'
import { t } from '@/strings'
import styles from './FeedAtum.module.css'

const heartPositions = [
  [9, 63, 10],
  [90, 59, 11],
  [13, 43, 12],
  [86, 38, 9],
  [23, 28, 10],
  [77, 25, 12],
  [36, 17, 9],
  [64, 18, 10],
] as const

export function FeedCat({ small = false }: { small?: boolean }) {
  return (
    <div
      className={small ? styles.smallCat : styles.cat}
      aria-hidden="true"
      data-feed-art={small ? undefined : ''}
    >
      <Cat
        mascot="atum"
        mood="happy"
        size="82%"
        animated={false}
        label=""
        className={small ? undefined : styles.mascot}
      />
      {!small && (
        <div className={styles.hearts} data-feed-hearts>
          {heartPositions.map(([x, y, size], index) => (
            <span
              key={x}
              className={styles.heart}
              style={
                {
                  left: `${x}%`,
                  top: `${y}%`,
                  width: `${size}%`,
                  '--phase': ((index * 3) % heartPositions.length) / heartPositions.length,
                  '--drift': x < 50 ? -1 : 1,
                } as CSSProperties
              }
            >
              <Icon name="heart" />
            </span>
          ))}
        </div>
      )}
    </div>
  )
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
