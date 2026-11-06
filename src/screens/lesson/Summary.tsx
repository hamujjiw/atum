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
import { formatNumber, t } from '@/strings'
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
/** Dengan spanduk, kotak nilai menunggu judul selesai muncul. */
const BANNER_OFFSET = 830
const LETTERS_START = 560
const LETTER_STEP = 38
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
export function Award({
  stat,
  index,
  offset = 0,
}: {
  stat: SummaryStat
  index: number
  offset?: number
}) {
  const wait = AWARD_START + offset + index * AWARD_STEP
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

/**
 * Spanduk selesai: pita biru miring dengan ujung terlipat menyapu masuk dari kiri sambil membawa kucing,
 * kucingnya melompat saat pita berhenti, lalu pita disapu kilau dan bintang berkelip di ujungnya.
 */
function Banner({ stage }: { stage: CatStage }) {
  return (
    <div className={styles.banner} aria-hidden="true">
      <div className={styles.bannerTilt}>
        <span className={styles.bannerLines}>
          <i />
          <i />
          <i />
        </span>
        <span className={cx(styles.bannerTail, styles.bannerTailStart)} />
        <span className={cx(styles.bannerTail, styles.bannerTailEnd)} />
        <span className={styles.bannerBand}>
          <span className={styles.bannerShine} />
        </span>
        <span className={styles.bannerStar} />
        <span className={cx(styles.bannerStar, styles.bannerStarEnd)} />
        <span className={styles.bannerRider} data-stage={stage}>
          <span className={styles.bannerJump}>
            <Cat stage={stage} mood="cheer" size="100%" label="" />
          </span>
        </span>
      </div>
    </div>
  )
}

/** Judul yang muncul huruf demi huruf setelah spanduk berhenti. */
function Letters({ text, start }: { text: string; start: number }) {
  return (
    <>
      {[...text].map((letter, index) => (
        <span key={index} className={styles.letter} style={delay(start + index * LETTER_STEP)}>
          {letter}
        </span>
      ))}
    </>
  )
}

export function BadgeRow({ badges, offset = 0 }: { badges: BadgeId[]; offset?: number }) {
  if (badges.length === 0) return null
  return (
    <div className={cx(styles.badgeRow, styles.popIn)} style={delay(860 + offset)}>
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
  // Satu layar satu kabar: kucing, judul, dan nilai dulu; streak, target, kucing, dan hadiah di layar kedua.
  const [step, setStep] = useState<0 | 1>(0)
  const cheer = mood === 'cheer'
  const offset = cheer ? BANNER_OFFSET : 0
  // Kilau judul nilai sempurna baru dipasang setelah semua huruf mendarat.
  const [lettersDone, setLettersDone] = useState(false)
  useEffect(() => {
    const timer = window.setTimeout(
      () => setLettersDone(true),
      LETTERS_START + title.length * LETTER_STEP + 420,
    )
    return () => window.clearTimeout(timer)
  }, [title])

  useCueOnMount(cheer ? (perfect ? 'celebrate' : 'done') : null)

  useEffect(() => {
    if (step === 0) return
    const timer = window.setTimeout(() => setBar(after), 500)
    return () => window.clearTimeout(timer)
  }, [after, step])

  if (step === 1) {
    const streak = outcome.streak.increased
    return (
      <div className={styles.summary}>
        <div className={cx(styles.summaryBody, styles.summaryNext)}>
          <div className={cx(styles.nextHero, styles.popIn)}>
            {streak ? (
              <>
                <Paw size={112} className={styles.pawStreak} />
                <span className={styles.nextCount}>{formatNumber(outcome.streak.current)}</span>
                <span className={styles.nextLabel}>
                  {t.summary.streakUp(outcome.streak.current)}
                </span>
              </>
            ) : (
              <>
                <ProgressRing
                  value={outcome.goal.done / outcome.goal.target}
                  size={112}
                  strokeWidth={12}
                  tone={outcome.goal.done >= outcome.goal.target ? 'success' : 'streak'}
                />
                <span className={styles.nextLabel}>
                  {outcome.goal.reachedNow
                    ? t.summary.goalReached
                    : t.summary.goal(outcome.goal.done, outcome.goal.target)}
                </span>
              </>
            )}
          </div>
          {extra && (
            <div className={cx(styles.extra, styles.rise)} style={delay(120)}>
              {extra}
            </div>
          )}
          <div className={cx(styles.listCard, styles.rise)} style={delay(200)}>
            {items && <div className={styles.listRow}>{items}</div>}
            {streak && (
              <div className={styles.listRow}>
                <ProgressRing
                  value={outcome.goal.done / outcome.goal.target}
                  size={30}
                  strokeWidth={5}
                  tone={outcome.goal.done >= outcome.goal.target ? 'success' : 'streak'}
                />
                <span className={styles.flex}>
                  {outcome.goal.reachedNow
                    ? t.summary.goalReached
                    : t.summary.goal(outcome.goal.done, outcome.goal.target)}
                </span>
              </div>
            )}
            <div className={styles.listRow}>
              <Cat stage={outcome.cat.before} face size={30} animated={false} label="" />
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
        <div className={styles.footer}>{actions}</div>
      </div>
    )
  }
  return (
    <div className={styles.summary}>
      <div className={styles.summaryBody}>
        {cheer && <Confetti />}
        {cheer ? (
          <Banner stage={stage} />
        ) : (
          <div className={cx(styles.burstWrap, styles.popIn)}>
            <span className={styles.burst} aria-hidden="true" />
            <Cat stage={stage} mood={mood} size={170} label="" />
          </div>
        )}
        <div className={styles.center}>
          {cheer ? (
            <h1
              className={cx(styles.display, perfect && lettersDone && styles.shine)}
              aria-label={title}
            >
              {lettersDone ? title : <Letters text={title} start={LETTERS_START} />}
            </h1>
          ) : (
            <h1 className={cx(styles.display, styles.rise)} style={delay(200)}>
              {title}
            </h1>
          )}
          {perfect && (
            <span className={styles.twinkles} aria-hidden="true">
              <Icon name="star" size={22} strokeWidth={2.4} />
              <Icon name="star" size={16} strokeWidth={2.4} />
              <Icon name="star" size={18} strokeWidth={2.4} />
            </span>
          )}
          {subtitle && (
            <p className={cx(styles.muted, styles.rise)} style={delay(cheer ? 1100 : 260)}>
              {subtitle}
            </p>
          )}
        </div>
        <div className={styles.awards}>
          {stats.map((stat, index) => (
            <Award key={stat.label} stat={stat} index={index} offset={offset} />
          ))}
        </div>
        <BadgeRow badges={outcome.badges} offset={offset} />
      </div>
      <div className={cx(styles.footer, styles.rise)} style={delay(1000 + offset)}>
        <Button block onClick={() => setStep(1)} autoFocus>
          {t.common.continue}
        </Button>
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
