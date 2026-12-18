import { useEffect, useState, type ReactNode } from 'react'
import { KobanDaily } from '@/components/app/KobanDaily'
import { Button, Cat, Icon } from '@/components/ui'
import { useCueOnMount } from '@/hooks/useCue'
import { cx } from '@/lib/cx'
import { reducedMotion } from '@/lib/motion'
import type { Outcome } from '@/services/types'
import type { BadgeId } from '@/domain/progressModel'
import { t } from '@/strings'
import { LessonCelebration } from './LessonCelebration'
import { hasHabitStep } from './habit'
import { Award, Banner, HabitScreen, Summary, type SummaryStat } from './Summary'
import { BadgeAwards } from './BadgeCelebration'
import layout from './Lesson.module.css'
import styles from './Milestone.module.css'

export function TicketPassed({
  title,
  destination,
  outcome,
  stats,
  perfect = false,
  onBoard,
}: {
  title: string
  destination: string
  outcome: Outcome & { score: number }
  stats: SummaryStat[]
  perfect?: boolean
  onBoard: () => void
}) {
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
      actions={
        <Button block autoFocus onClick={() => setGuiding(true)}>
          {t.common.continue}
        </Button>
      }
    />
  )
}

/** Perayaan selesai dulu; tujuan berikutnya baru disampaikan Atum. */
export function Milestone({
  title,
  label,
  accuracy,
  perfect = false,
  detail,
  stats,
  highlight,
  outcome,
  badges = outcome?.badges ?? [],
  children,
}: {
  title: string
  label?: string
  accuracy: number
  perfect?: boolean
  detail?: ReactNode
  stats?: SummaryStat[]
  highlight?: ReactNode
  outcome?: Outcome
  badges?: BadgeId[]
  children: ReactNode
}) {
  const [step, setStep] = useState<'praise' | 'score' | 'habit' | 'badges' | 'rewards' | 'next'>(
    () => (reducedMotion() ? 'score' : 'praise'),
  )
  const rewards = outcome && (outcome.kobanGained > 0 || outcome.kobanCapped)
  const showHabit = Boolean(outcome && hasHabitStep(outcome))
  const afterHabit = badges.length ? 'badges' : rewards ? 'rewards' : 'next'
  const awards: SummaryStat[] = stats ?? [
    {
      label: t.summary.score,
      value: `${Math.round(accuracy * 100)}%`,
      tone: 'acc',
    },
  ]
  useCueOnMount('celebrate')
  if (step === 'praise') {
    return (
      <LessonCelebration accuracy={accuracy} perfect={perfect} onDone={() => setStep('score')} />
    )
  }
  if (step === 'next') return children
  if (step === 'habit' && outcome)
    return (
      <HabitScreen
        outcome={outcome}
        actions={
          <Button block autoFocus onClick={() => setStep(afterHabit)}>
            {t.common.continue}
          </Button>
        }
      />
    )
  if (step === 'badges')
    return <BadgeAwards badges={badges} onDone={() => setStep(rewards ? 'rewards' : 'next')} />
  return (
    <main className={cx(layout.summary, layout.celebration)} data-milestone-step={step}>
      <div className={cx(layout.summaryBody, layout.scoreBody)}>
        {step === 'score' ? (
          <>
            {label && (
              <span className={styles.eyebrow}>
                <Icon name="star" size={14} className={styles.eyebrowIcon} />
                <span>{label}</span>
              </span>
            )}
            <Banner celebrate milestone title={title} tone="asagi" />
            {highlight}
            <div className={cx(layout.awards, layout.scoreAwards)}>
              {awards.map((stat, index) => (
                <Award key={stat.tone} stat={stat} index={index} score={stat.tone === 'acc'} />
              ))}
            </div>
            {detail && <div className={styles.detail}>{detail}</div>}
            {outcome && (outcome.kobanGained > 0 || outcome.kobanCapped) && (
              <div className={styles.receiptWrap}>
                <KobanDaily
                  receipt
                  gained={outcome.kobanGained}
                  today={outcome.kobanToday}
                  before={outcome.kobanBefore}
                  capped={outcome.kobanCapped}
                />
              </div>
            )}
          </>
        ) : (
          outcome && (
            <>
              {(outcome.kobanGained > 0 || outcome.kobanCapped) && (
                <KobanDaily
                  alive
                  inline
                  gained={outcome.kobanGained}
                  today={outcome.kobanToday}
                  before={outcome.kobanBefore}
                  capped={outcome.kobanCapped}
                />
              )}
            </>
          )
        )}
      </div>
      <div className={layout.footer}>
        <Button
          block
          autoFocus
          onClick={() =>
            setStep(
              step === 'score' && showHabit ? 'habit' : step === 'score' ? afterHabit : 'next',
            )
          }
        >
          {t.common.continue}
        </Button>
      </div>
    </main>
  )
}

export function MilestoneHandoff({
  title,
  detail,
  highlight,
  introduction = false,
  children,
}: {
  title: string
  detail?: ReactNode
  highlight?: ReactNode
  introduction?: boolean
  children: ReactNode
}) {
  const [talking, setTalking] = useState(() => !reducedMotion())
  const [reacted, setReacted] = useState(false)
  useEffect(() => {
    if (reducedMotion()) return
    const react = window.setTimeout(() => setReacted(true), 800)
    const stop = window.setTimeout(
      () => setTalking(false),
      Math.max(1600, title.split(/\s+/).length * 330),
    )
    return () => {
      window.clearTimeout(react)
      window.clearTimeout(stop)
    }
  }, [title])
  return (
    <main className={layout.summary} data-milestone-step="next">
      <div className={cx(layout.summaryBody, styles.handoff)}>
        <div className={cx(styles.scene, introduction && styles.introduction)}>
          <div className={styles.guide}>
            <h1 className={layout.title}>{title}</h1>
          </div>
          <div className={styles.cats} aria-hidden="true">
            <Cat
              mood="happy"
              reaction={reacted ? 'correct' : undefined}
              size="var(--guide-cat)"
              label=""
            />
            <Cat
              mascot="atum"
              host
              mood="idle"
              talking={talking}
              size="var(--guide-cat)"
              label=""
            />
          </div>
        </div>
        {highlight}
        {detail && <div className={styles.detail}>{detail}</div>}
      </div>
      <div className={layout.footer}>{children}</div>
    </main>
  )
}
