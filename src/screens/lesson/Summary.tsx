import { useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import { XpIcon } from '@/components/app/StatsBar'
import { Button, Cat, Icon, Paw, ProgressBar, ProgressRing } from '@/components/ui'
import { catGrowth, type CatStage } from '@/domain/catGrowth'
import type { BadgeId } from '@/domain/progressModel'
import { useCountUp } from '@/hooks/useCountUp'
import { useCueOnMount } from '@/hooks/useCue'
import { useScrollTop } from '@/hooks/useScrollTop'
import { cx } from '@/lib/cx'
import { delay } from '@/lib/motion'
import type { Outcome } from '@/services/types'
import { formatNumber, t } from '@/strings/id'
import styles from './Lesson.module.css'

export interface SummaryStat {
  label: string
  value: string
  tone: 'xp' | 'acc' | 'time'
}

interface SummaryProps {
  title: string
  subtitle?: string
  outcome: Outcome
  stats: SummaryStat[]
  items?: ReactNode
  /** Kartu tambahan setelah lencana, misalnya keping puzzle kostum. */
  extra?: ReactNode
  stage: CatStage
  mood?: 'cheer' | 'sad'
  perfect?: boolean
  actions: ReactNode
}

const SPARKS = 14
const AWARD_START = 420
const AWARD_STEP = 140

/** Ledakan kecil di belakang kucing saat layar ringkasan muncul. */
export function Sparkburst() {
  return (
    <span className={styles.sparkburst} aria-hidden="true">
      {Array.from({ length: SPARKS }, (_, index) => (
        <span key={index} style={{ '--angle': `${(360 / SPARKS) * index}deg` } as CSSProperties} />
      ))}
    </span>
  )
}

function AwardValue({ value, wait }: { value: string; wait: number }) {
  const percent = /^(\d+)%$/.exec(value)
  const plain = /^(\+?)(\d+)$/.exec(value)
  const time = /^(\d+):(\d{2})$/.exec(value)
  const target = percent
    ? Number(percent[1])
    : plain
      ? Number(plain[2])
      : time
        ? Number(time[1]) * 60 + Number(time[2])
        : 0
  const shown = useCountUp(target, wait)
  if (percent) return <>{shown}%</>
  if (plain) return <>{`${plain[1]}${shown}`}</>
  if (time) return <>{`${Math.floor(shown / 60)}:${String(shown % 60).padStart(2, '0')}`}</>
  return <>{value}</>
}

/** Kotak nilai yang muncul bergiliran lalu angkanya menghitung naik. */
export function Award({ stat, index }: { stat: SummaryStat; index: number }) {
  const wait = AWARD_START + index * AWARD_STEP
  return (
    <div className={cx(styles.award, styles[stat.tone], styles.popIn)} style={delay(wait)}>
      <div className={styles.awardHead}>{stat.label}</div>
      <div className={styles.awardBody}>
        {stat.tone === 'xp' && <XpIcon />}
        <AwardValue value={stat.value} wait={wait + 100} />
      </div>
    </div>
  )
}

export function Confetti() {
  return (
    <div className={styles.confetti} aria-hidden="true">
      {Array.from({ length: 10 }, (_, index) => (
        <span key={index} />
      ))}
    </div>
  )
}

export function BadgeRow({ badges }: { badges: BadgeId[] }) {
  if (badges.length === 0) return null
  return (
    <div className={cx(styles.badgeRow, styles.popIn)} style={delay(860)}>
      {badges.map((badge) => (
        <span key={badge} className={styles.badgeChip}>
          <Icon name="star" size={18} />
          {t.summary.badge}: {t.badges[badge].name}
        </span>
      ))}
    </div>
  )
}

export function Summary({
  title,
  subtitle,
  outcome,
  stats,
  items,
  extra,
  stage,
  mood = 'cheer',
  perfect = false,
  actions,
}: SummaryProps) {
  useScrollTop()
  const growth = catGrowth(outcome.xpTotal, outcome.cat.after)
  const grew = outcome.cat.before !== outcome.cat.after
  const before = catGrowth(outcome.xpTotal - outcome.xpGained, outcome.cat.before)
  const leveled = growth.level > before.level
  const after = grew ? 1 : growth.progressToLevel
  const [bar, setBar] = useState(leveled ? 0 : before.progressToLevel)
  const cheer = mood === 'cheer'

  useCueOnMount(cheer ? (perfect ? 'celebrate' : 'done') : null)

  useEffect(() => {
    const timer = window.setTimeout(() => setBar(after), 1100)
    return () => window.clearTimeout(timer)
  }, [after])
  return (
    <div className={styles.summary}>
      <div className={styles.summaryBody}>
        {cheer && <Confetti />}
        <div className={cx(styles.burstWrap, styles.popIn)}>
          <span className={styles.burst} aria-hidden="true" />
          {cheer && <span className={styles.sticker} aria-hidden="true" />}
          {cheer && <Sparkburst />}
          {perfect && (
            <span className={styles.twinkles} aria-hidden="true">
              <Icon name="star" size={22} strokeWidth={2.4} />
              <Icon name="star" size={16} strokeWidth={2.4} />
              <Icon name="star" size={18} strokeWidth={2.4} />
            </span>
          )}
          <Cat stage={stage} mood={mood} size={170} label="" />
        </div>
        <div className={cx(styles.center, styles.rise)} style={delay(200)}>
          <h1 className={cx(styles.display, perfect && styles.shine)}>{title}</h1>
          {subtitle && <p className={styles.muted}>{subtitle}</p>}
        </div>
        <div className={styles.awards}>
          {stats.map((stat, index) => (
            <Award key={stat.label} stat={stat} index={index} />
          ))}
        </div>
        <BadgeRow badges={outcome.badges} />
        {extra && (
          <div className={cx(styles.extra, styles.rise)} style={delay(880)}>
            {extra}
          </div>
        )}
        <div className={cx(styles.listCard, styles.rise)} style={delay(900)}>
          {items && <div className={styles.listRow}>{items}</div>}
          <div className={styles.listRow}>
            <ProgressRing
              value={outcome.goal.done / outcome.goal.target}
              size={36}
              strokeWidth={6}
              tone={outcome.goal.done >= outcome.goal.target ? 'success' : 'streak'}
            />
            <span className={styles.flex}>
              {outcome.goal.reachedNow
                ? t.summary.goalReached
                : t.summary.goal(outcome.goal.done, outcome.goal.target)}
              {outcome.streak.increased && (
                <span className={styles.streakLine}>
                  <Paw size={18} className={cx(styles.pawStreak, styles.streakPop)} />
                  {t.summary.streakUp(outcome.streak.current)}
                </span>
              )}
            </span>
          </div>
          <div className={styles.listRow}>
            <Cat stage={outcome.cat.before} face size={38} animated={false} label="" />
            <span className={styles.flex}>
              <span className={styles.rowTop}>
                <span>
                  {grew
                    ? t.summary.catReady
                    : leveled
                      ? t.summary.levelUp(growth.level)
                      : t.cat.toNextLevel(formatNumber(growth.xpToLevel), growth.level + 1)}
                </span>
              </span>
              <ProgressBar
                value={bar}
                label={t.cat.levelLabel(growth.level)}
                tone="primary"
                className={styles.thinBar}
              />
            </span>
          </div>
        </div>
      </div>
      <div className={cx(styles.footer, styles.rise)} style={delay(1000)}>
        {actions}
      </div>
    </div>
  )
}

export function SummaryButton({
  onClick,
  children,
}: {
  onClick: () => void
  children?: ReactNode
}) {
  return (
    <Button block onClick={onClick} autoFocus>
      {children ?? t.common.continue}
    </Button>
  )
}
