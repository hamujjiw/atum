import { useState } from 'react'
import { KobanIcon } from '@/components/app/KobanIcon'
import { Button, Icon } from '@/components/ui'
import { cx } from '@/lib/cx'
import type { Outcome } from '@/services/types'
import { t } from '@/strings'
import { MilestoneHandoff } from './Milestone'
import { Summary, type SummaryStat } from './Summary'
import styles from './TicketPassed.module.css'

export interface TicketCardProps {
  origin?: string
  originJp?: string
  originLevel?: string
  destination: string
  destinationJp?: string
  destinationLevel?: string
  passed: boolean
  correct?: number
  total?: number
  kobanGained?: number
  scorePercent?: number
  passPercent?: number
  note?: string
}

/** Simplified matte mochi city ticket card with soft side notches and dashed perforation. */
export function TicketCard({
  origin,
  originJp,
  originLevel,
  destination,
  destinationJp,
  destinationLevel,
  passed,
  correct,
  total,
  kobanGained = 0,
  scorePercent = 0,
  passPercent = 85,
  note,
}: TicketCardProps) {
  const hasOrigin = Boolean(origin)
  const hasCounts = correct !== undefined && total !== undefined
  const routeLabel = hasOrigin ? t.city.gateTitle(origin!, destination) : destination
  const clampedScore = Math.min(100, Math.max(0, scorePercent))

  return (
    <section className={cx(styles.card, !passed && styles.cardWait)} aria-label={routeLabel}>
      <div className={cx(styles.route, !hasOrigin && styles.routeSingle)}>
        {hasOrigin && (
          <>
            <div className={styles.city}>
              <span className={styles.cityName}>{origin}</span>
              {originJp && (
                <span className={cx('notranslate', styles.cityKanji)} lang="ja" translate="no">
                  {originJp}
                </span>
              )}
              {originLevel && <span className={styles.cityLevel}>{originLevel}</span>}
            </div>
            <span className={cx(styles.arrow, passed && styles.arrowPass)} aria-hidden="true">
              →
            </span>
          </>
        )}
        <div className={cx(styles.city, styles.cityDest, passed && styles.cityActive)}>
          <span className={styles.cityName}>{destination}</span>
          {destinationJp && (
            <span className={cx('notranslate', styles.cityKanji)} lang="ja" translate="no">
              {destinationJp}
            </span>
          )}
          {destinationLevel && <span className={styles.cityLevel}>{destinationLevel}</span>}
        </div>
      </div>

      <div className={styles.perf} aria-hidden="true">
        <span className={cx(styles.notch, styles.notchLeft)} />
        <span className={cx(styles.notchMask, styles.notchMaskLeft)} />
        <span className={styles.perfLine} />
        <span className={cx(styles.notch, styles.notchRight)} />
        <span className={cx(styles.notchMask, styles.notchMaskRight)} />
      </div>

      <div className={styles.stub}>
        {passed ? (
          <div className={styles.stubPass}>
            <div className={styles.stubLead}>
              <span className={styles.stubCarrier}>
                <Icon name="train" size={16} />
                <span className={cx(hasCounts && styles.stubCarrierLabel)}>{t.city.gateLabel}</span>
              </span>
              {hasCounts && (
                <span
                  className={styles.stubCount}
                  aria-label={t.assessment.correct(correct, total)}
                >
                  {correct}/{total}
                </span>
              )}
            </div>
            <div className={styles.stubPills}>
              <span className={styles.statusPass}>
                <Icon name="check" size={14} strokeWidth={2.8} />
                {t.exam.passed}
              </span>
              {kobanGained > 0 && (
                <span className={styles.kobanPill}>
                  <KobanIcon size={14} />
                  {t.koban.gain(kobanGained)}
                </span>
              )}
            </div>
          </div>
        ) : (
          <div className={styles.stubWait}>
            <div className={styles.stubWaitHead}>
              {note ? (
                <p className={styles.waitNote}>{note}</p>
              ) : (
                <span className={styles.stubCarrier}>
                  <Icon name="train" size={16} />
                  {t.city.gateLabel}
                </span>
              )}
              <span className={styles.targetPill}>{t.assessment.target(passPercent)}</span>
            </div>
            <div
              className={styles.track}
              role="progressbar"
              aria-label={t.summary.score}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={clampedScore}
            >
              <span
                className={cx(styles.fill, clampedScore === 0 && styles.fillEmpty)}
                style={{ width: `${clampedScore}%` }}
              />
              {passPercent > 0 && passPercent < 100 && (
                <span
                  className={styles.tick}
                  style={{ left: `${passPercent}%` }}
                  aria-hidden="true"
                />
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}

export interface TicketPassedProps {
  title: string
  destination: string
  origin?: string
  originJp?: string
  originLevel?: string
  destinationJp?: string
  destinationLevel?: string
  correct?: number
  total?: number
  outcome: Outcome & { score: number }
  stats: SummaryStat[]
  perfect?: boolean
  onBoard: () => void
}

export function TicketPassed({
  title,
  destination,
  origin,
  originJp,
  originLevel,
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
  if (guiding)
    return (
      <MilestoneHandoff title={t.milestone.city(destination)}>
        <Button block autoFocus onClick={onBoard}>
          {t.ticket.board}
        </Button>
      </MilestoneHandoff>
    )
  return (
    <Summary
      title={title}
      outcome={outcome}
      stats={stats}
      celebrate
      accuracy={outcome.score}
      perfect={perfect}
      scoreDetail={
        <TicketCard
          origin={origin}
          originJp={originJp}
          originLevel={originLevel}
          destination={destination}
          destinationJp={destinationJp}
          destinationLevel={destinationLevel}
          passed
          correct={correct}
          total={total}
          kobanGained={outcome.kobanGained}
        />
      }
      actions={
        <Button block autoFocus onClick={() => setGuiding(true)}>
          {t.common.continue}
        </Button>
      }
    />
  )
}
