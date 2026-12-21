import { useEffect, useState, type ReactNode } from 'react'
import { KobanDaily } from '@/components/app/KobanDaily'
import { KobanIcon } from '@/components/app/KobanIcon'
import { ShareProgressSheet } from '@/components/app/ShareProgressSheet'
import { Button, Cat, Icon } from '@/components/ui'
import { isStreakMilestone } from '@/domain/shareProgress'
import { useCueOnMount } from '@/hooks/useCue'
import { useScrollTop } from '@/hooks/useScrollTop'
import { cx } from '@/lib/cx'
import { reducedMotion } from '@/lib/motion'
import type { Outcome } from '@/services/types'
import { t } from '@/strings'
import { BadgeCelebration } from './BadgeCelebration'
import { hasHabitStep } from './habit'
import { LessonCelebration } from './LessonCelebration'
import { MilestoneHandoff } from './Milestone'
import { Banner, GoalStep, StreakStep, type SummaryStat } from './Summary'
import layout from './Lesson.module.css'
import styles from './TicketPassed.module.css'

const BRAND_NAME = 'ATUM EXPRESS'
const TRAIN_JP = '新幹線'
const STAMP_JP = '合格'

interface TicketRouteMeta {
  title: string
  origin?: string
  originJp?: string
  originLevel?: string
  destination: string
  destinationJp?: string
  destinationLevel?: string
  correct?: number
  total?: number
  outcome: Outcome & { score: number }
}

export interface TicketPassedProps extends TicketRouteMeta {
  stats: SummaryStat[]
  perfect?: boolean
  onBoard: () => void
}

export interface TicketFailedProps extends TicketRouteMeta {
  passScore: number
  onBack: () => void
}

function ShinkansenIcon({ width, wait = false }: { width: number; wait?: boolean }) {
  const height = Math.round((width * 18) / 44)
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 44 18"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={cx(styles.train, wait && styles.trainWait)}
    >
      <path
        d="M2.2 13.4V6.6C2.2 5.9 2.7 5.4 3.4 5.4H23.2C28.8 5.4 33.8 7.5 38.6 10.2C40.7 11.4 41.9 12.4 41.7 13.2C41.5 13.8 40.3 14.1 38.4 14.1H3.4C2.7 14.1 2.2 13.8 2.2 13.4Z"
        className={styles.trainBody}
        strokeWidth="1.35"
        strokeLinejoin="round"
      />
      <path
        d="M24.8 7.0H29.4C31.3 7.0 32.8 7.8 33.6 8.8C33.9 9.2 33.6 9.6 33.0 9.6H25.2C24.7 9.6 24.4 9.3 24.4 8.8V7.4C24.4 7.1 24.6 7.0 24.8 7.0Z"
        className={styles.trainVisor}
      />
      <rect x="5.6" y="7.5" width="3.9" height="2.1" rx="0.9" className={styles.trainVisor} />
      <rect x="11.4" y="7.5" width="3.9" height="2.1" rx="0.9" className={styles.trainVisor} />
      <rect x="17.2" y="7.5" width="3.9" height="2.1" rx="0.9" className={styles.trainVisor} />
      <path
        d="M2.9 11.7H35.8"
        className={styles.trainStripe}
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <path
        d="M1.5 16.0H42.2"
        className={styles.trainRail}
        strokeWidth="1.3"
        strokeLinecap="round"
      />
    </svg>
  )
}

function TicketScreen({
  passed,
  final,
  title,
  origin,
  originJp,
  originLevel,
  destination,
  destinationJp,
  destinationLevel,
  stub,
  action,
}: {
  passed: boolean
  final: boolean
  title: string
  origin?: string
  originJp?: string
  originLevel?: string
  destination: string
  destinationJp?: string
  destinationLevel?: string
  stub: ReactNode
  action: ReactNode
}) {
  const wait = !passed
  const levelBadge =
    originLevel && destinationLevel
      ? `${originLevel} → ${destinationLevel}`
      : (destinationLevel ?? originLevel)

  return (
    <main
      className={cx(layout.summary, passed && layout.celebration, styles.screen)}
      data-summary-step="score"
      data-summary-final={final}
    >
      <div className={cx(layout.summaryBody, styles.body)}>
        <div className={styles.stageWrap}>
          {passed ? (
            <Banner celebrate milestone tone="gold" />
          ) : (
            <div className={layout.banner} aria-hidden="true">
              <div className={cx(layout.stage, layout.stageNeutral, styles.failStage)}>
                <span className={layout.stageHalo} />
                <span className={layout.stageDisc} />
                <span className={layout.stageRider}>
                  <Cat mood="idle" size="100%" label="" />
                </span>
              </div>
            </div>
          )}
        </div>

        <span className={cx(styles.eyebrow, wait && styles.eyebrowWait)}>
          <Icon name={passed ? 'star' : 'clock'} size={13} className={styles.eyebrowIcon} />
          <span>{t.ticket.eyebrow}</span>
        </span>

        <div className={cx(layout.bannerBand, styles.headlineWrap)}>
          <h1 className={styles.headline}>{title}</h1>
        </div>

        <section className={cx(styles.card, wait && styles.cardWait)} aria-label={t.ticket.eyebrow}>
          <div className={styles.band}>
            <span className={styles.bandLeft}>
              <ShinkansenIcon width={36} wait={wait} />
              <span className={styles.brand} translate="no">
                {BRAND_NAME}
              </span>
              <span
                className={cx(styles.jp, styles.bandJp, 'notranslate')}
                lang="ja"
                translate="no"
              >
                {TRAIN_JP}
              </span>
            </span>
            {levelBadge && <span className={styles.levelPill}>{levelBadge}</span>}
          </div>

          {origin ? (
            <div className={styles.route}>
              <div>
                <div className={styles.stationName}>{origin}</div>
                {originJp && (
                  <div
                    className={cx(styles.jp, styles.stationKanji, 'notranslate')}
                    lang="ja"
                    translate="no"
                  >
                    {originJp}
                  </div>
                )}
              </div>

              <div className={styles.routeCenter}>
                <div className={styles.railTrack} aria-hidden="true">
                  <span className={styles.railDot} />
                  <span className={styles.railDots} />
                  <span className={styles.railPill}>
                    <ShinkansenIcon width={26} wait={wait} />
                    <span>→</span>
                  </span>
                  <span className={styles.railDots} />
                  <span className={cx(styles.railDot, styles.railDotEnd)} />
                </div>
                <span className={styles.routeCaption}>{t.city.gateLabel}</span>
              </div>

              <div className={cx(styles.stationEnd, styles.stationDest)}>
                <div className={styles.stationName}>{destination}</div>
                {destinationJp && (
                  <div
                    className={cx(styles.jp, styles.stationKanji, 'notranslate')}
                    lang="ja"
                    translate="no"
                  >
                    {destinationJp}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className={styles.routeSingle}>
              <span className={styles.railPill} aria-hidden="true">
                <ShinkansenIcon width={26} wait={wait} />
                <span>→</span>
              </span>
              <div className={styles.stationDest}>
                <div className={styles.stationName}>{destination}</div>
                {destinationJp && (
                  <div
                    className={cx(styles.jp, styles.stationKanji, 'notranslate')}
                    lang="ja"
                    translate="no"
                  >
                    {destinationJp}
                  </div>
                )}
              </div>
            </div>
          )}

          <div className={styles.perf} aria-hidden="true">
            <span className={cx(styles.notch, styles.notchLeft)} />
            <span className={cx(styles.notchMask, styles.notchMaskLeft)} />
            <div className={styles.perfLine} />
            <span className={cx(styles.notch, styles.notchRight)} />
            <span className={cx(styles.notchMask, styles.notchMaskRight)} />
          </div>

          <div className={styles.stub}>{stub}</div>
        </section>
      </div>

      <div className={cx(layout.footer, styles.footer)} data-summary-footer>
        {action}
      </div>
    </main>
  )
}

function TicketOutcomeFlow({
  outcome,
  celebrate = false,
  perfect = false,
  finalAction,
  renderScore,
}: {
  outcome: Outcome & { score: number }
  celebrate?: boolean
  perfect?: boolean
  finalAction: ReactNode
  renderScore: (opts: { final: boolean; action: ReactNode }) => ReactNode
}) {
  useScrollTop()
  const koban = outcome.kobanGained > 0 || outcome.kobanCapped
  const habit = hasHabitStep(outcome) ? (outcome.streak.increased ? 'streak' : 'goal') : null
  const steps = [
    'score',
    ...(habit ? [habit] : []),
    ...outcome.badges.map((badge) => `badge:${badge}`),
    ...(koban ? ['rewards'] : []),
  ]
  const [position, setPosition] = useState(0)
  const [welcomed, setWelcomed] = useState(() => !celebrate || reducedMotion())
  const [shareOpen, setShareOpen] = useState(false)
  const step = steps[position]!
  const isFinal = position === steps.length - 1
  const canShareStreak =
    step === 'streak' && outcome.streak.increased && isStreakMilestone(outcome.streak.current)

  const canAdvance = !shareOpen && !(step === 'score' && !welcomed) && !isFinal
  useEffect(() => {
    if (!canAdvance) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        event.key !== 'Enter' ||
        event.repeat ||
        event.isComposing ||
        event.keyCode === 229 ||
        event.defaultPrevented
      ) {
        return
      }
      const active = document.activeElement
      if (
        active &&
        active !== document.body &&
        active.closest('button, a, input, textarea, select')
      ) {
        return
      }
      event.preventDefault()
      setPosition((current) => Math.min(steps.length - 1, current + 1))
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [canAdvance, steps.length])

  if (step === 'score' && !welcomed) {
    return (
      <LessonCelebration
        accuracy={outcome.score}
        perfect={perfect}
        onDone={() => setWelcomed(true)}
      />
    )
  }

  const primaryFooter = isFinal ? (
    finalAction
  ) : (
    <Button block autoFocus onClick={() => setPosition((current) => current + 1)}>
      {t.common.continue}
    </Button>
  )
  const footer = canShareStreak ? (
    <>
      {primaryFooter}
      <Button
        block
        variant="ghost"
        icon={<Icon name="share" size={18} />}
        onClick={() => setShareOpen(true)}
      >
        {t.share.button}
      </Button>
    </>
  ) : (
    primaryFooter
  )

  const badge = outcome.badges.find((id) => step === `badge:${id}`)
  if (badge) {
    return <BadgeCelebration key={badge} badge={badge} actions={footer} final={isFinal} />
  }

  if (step !== 'score') {
    return (
      <main
        className={layout.summary}
        key={step}
        data-summary-step={step}
        data-summary-final={isFinal}
      >
        <div
          className={cx(
            layout.summaryBody,
            layout.rewardBody,
            step === 'streak' && layout.streakBody,
          )}
        >
          {step === 'streak' && <StreakStep outcome={outcome} />}
          {step === 'goal' && <GoalStep outcome={outcome} />}
          {step === 'rewards' && koban && (
            <KobanDaily
              alive
              inline
              gained={outcome.kobanGained}
              today={outcome.kobanToday}
              before={outcome.kobanBefore}
              capped={outcome.kobanCapped}
            />
          )}
        </div>
        <div className={layout.footer}>{footer}</div>
        {canShareStreak && (
          <ShareProgressSheet
            variant="streak"
            open={shareOpen}
            onClose={() => setShareOpen(false)}
            streakOverride={outcome.streak.current}
          />
        )}
      </main>
    )
  }

  return renderScore({ final: isFinal, action: footer })
}

export function TicketPassed({
  title,
  origin,
  originJp,
  originLevel,
  destination,
  destinationJp,
  destinationLevel,
  correct,
  total,
  outcome,
  stats,
  perfect = false,
  onBoard,
}: TicketPassedProps) {
  const [guiding, setGuiding] = useState(false)
  useCueOnMount(perfect ? 'celebrate' : 'done')

  if (guiding) {
    return (
      <MilestoneHandoff title={t.milestone.city(destination)}>
        <Button block autoFocus onClick={onBoard}>
          {t.ticket.board}
        </Button>
      </MilestoneHandoff>
    )
  }

  const scorePercent = Math.round(outcome.score * 100)
  const rawXp = stats.find((stat) => stat.tone === 'xp')?.value ?? String(outcome.xpGained)
  const xpValue = /^\d+$/.test(rawXp) && Number(rawXp) > 0 ? `+${rawXp}` : rawXp
  const timeValue = stats.find((stat) => stat.tone === 'time')?.value
  const hasCounts = correct !== undefined && total !== undefined && total > 0

  return (
    <TicketOutcomeFlow
      outcome={outcome}
      celebrate
      perfect={perfect}
      finalAction={
        <Button block autoFocus onClick={() => setGuiding(true)}>
          {t.common.continue}
        </Button>
      }
      renderScore={({ final, action }) => (
        <TicketScreen
          passed
          final={final}
          title={title}
          origin={origin}
          originJp={originJp}
          originLevel={originLevel}
          destination={destination}
          destinationJp={destinationJp}
          destinationLevel={destinationLevel}
          stub={
            <>
              <div className={cx(styles.stats, !timeValue && styles.statsTwo)}>
                <div
                  className={cx(styles.stat, styles.statMatcha)}
                  role="group"
                  aria-label={`${t.summary.score}: ${scorePercent}%`}
                  data-summary-stat="acc"
                >
                  <span className={styles.statVal} aria-hidden="true">
                    {scorePercent}%
                  </span>
                  <span className={styles.statLabel} aria-hidden="true">
                    {t.summary.score}
                  </span>
                </div>

                {timeValue && (
                  <div
                    className={cx(styles.stat, styles.statYama)}
                    role="group"
                    aria-label={`${t.summary.time}: ${timeValue}`}
                    data-summary-stat="time"
                  >
                    <span className={styles.statVal} aria-hidden="true">
                      {timeValue}
                    </span>
                    <span className={styles.statLabel} aria-hidden="true">
                      {t.summary.time}
                    </span>
                  </div>
                )}

                <div
                  className={cx(styles.stat, styles.statAi)}
                  role="group"
                  aria-label={`${t.summary.xp}: ${xpValue}`}
                  data-summary-stat="xp"
                >
                  <span className={styles.statVal} aria-hidden="true">
                    {xpValue}
                  </span>
                  <span className={styles.statLabel} aria-hidden="true">
                    {t.reward.xpUnit}
                  </span>
                </div>
              </div>

              <div className={styles.stubFoot}>
                <div className={styles.stubMeta}>
                  {hasCounts && (
                    <span className={styles.correctText}>
                      {t.assessment.correct(correct, total)}
                    </span>
                  )}
                  {outcome.kobanGained > 0 && (
                    <span className={styles.kobanPill}>
                      <KobanIcon size={14} />
                      <span>{t.koban.gain(outcome.kobanGained)}</span>
                    </span>
                  )}
                </div>

                <div className={styles.stamp} aria-hidden="true">
                  <span
                    className={cx(styles.jp, styles.stampJp, 'notranslate')}
                    lang="ja"
                    translate="no"
                  >
                    {STAMP_JP}
                  </span>
                  <span className={styles.stampRule} />
                  <span className={styles.stampLatin}>{t.ticket.stampPassed}</span>
                </div>
              </div>
            </>
          }
          action={action}
        />
      )}
    />
  )
}

export function TicketFailed({
  title,
  origin,
  originJp,
  originLevel,
  destination,
  destinationJp,
  destinationLevel,
  correct,
  total,
  passScore,
  outcome,
  onBack,
}: TicketFailedProps) {
  const scorePercent = Math.round(outcome.score * 100)
  const clampedScore = Math.max(0, Math.min(100, scorePercent))
  const targetPercent = Math.max(0, Math.min(100, Math.round(passScore * 100)))
  const hasCounts = correct !== undefined && total !== undefined && total > 0

  return (
    <TicketOutcomeFlow
      outcome={outcome}
      finalAction={
        <Button block autoFocus onClick={onBack}>
          {t.summary.backToMap}
        </Button>
      }
      renderScore={({ final, action }) => (
        <TicketScreen
          passed={false}
          final={final}
          title={title}
          origin={origin}
          originJp={originJp}
          originLevel={originLevel}
          destination={destination}
          destinationJp={destinationJp}
          destinationLevel={destinationLevel}
          stub={
            <>
              <div className={styles.failHead}>
                <div className={styles.failScoreGroup}>
                  <span className={styles.failPercent}>{scorePercent}%</span>
                  {hasCounts && (
                    <span className={styles.failCorrect}>
                      {t.assessment.correct(correct, total)}
                    </span>
                  )}
                </div>
                <span className={styles.targetPill}>{t.assessment.target(targetPercent)}</span>
              </div>

              <div
                className={styles.track}
                role="progressbar"
                aria-label={t.summary.score}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={clampedScore}
                aria-valuetext={t.ticket.scoreProgress(scorePercent, targetPercent)}
              >
                {clampedScore > 0 && (
                  <div className={styles.fill} style={{ width: `${clampedScore}%` }} />
                )}
                <span
                  className={styles.tick}
                  style={{ left: `${targetPercent}%` }}
                  aria-hidden="true"
                />
              </div>

              <div className={styles.retryNote}>
                <Icon name="clock" size={15} className={styles.retryIcon} />
                <span>{t.ticket.retryWait}</span>
              </div>
            </>
          }
          action={action}
        />
      )}
    />
  )
}
