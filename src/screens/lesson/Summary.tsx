import { Fragment, useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import { KobanDaily } from '@/components/app/KobanDaily'
import { DailyGoalRing } from '@/components/app/DailyGoalRing'
import { StreakFlame } from '@/components/app/StreakFlame'
import { StreakWeek } from '@/components/app/StreakWeek'
import { XpIcon } from '@/components/app/StatsBar'
import { Button, Card, Cat, Icon, ProgressBar, ProgressRing } from '@/components/ui'
import { useCountUp } from '@/hooks/useCountUp'
import { useCueOnMount } from '@/hooks/useCue'
import { useScrollTop } from '@/hooks/useScrollTop'
import { cx } from '@/lib/cx'
import { delay, reducedMotion } from '@/lib/motion'
import type { Outcome } from '@/services/types'
import { formatNumber, t } from '@/strings'
import { LessonCelebration } from './LessonCelebration'
import { MilestoneTrophyMoment } from './MilestoneTrophy'
import { BadgeCelebration } from './BadgeCelebration'
import { hasHabitStep } from './habit'
import styles from './Lesson.module.css'

export interface SummaryStat {
  label: string
  value: string
  tone: 'xp' | 'acc' | 'time'
}

export interface LearningProgress {
  label: string
  kind: 'steps' | 'sessions' | 'accuracy' | 'letters'
  before: number
  done: number
  total: number
}

interface SummaryProps {
  title: string
  subtitle?: string
  /** Tampilkan `subtitle` meski `learning` aktif dan hasilnya tidak sempurna. */
  showSubtitle?: boolean
  outcome: Outcome
  stats: SummaryStat[]
  combo?: number
  celebrate?: boolean
  trophy?: boolean
  accuracy?: number
  activityDays?: readonly string[]
  scoreNote?: string
  items?: ReactNode
  learning?: LearningProgress
  /** Assessment evidence uses the same progress step as lesson completion. */
  progress?: ReactNode
  scoreDetail?: ReactNode
  eyebrow?: ReactNode
  scoreLabel?: string
  scoreTone?: 'success' | 'primary'
  /** Kartu tambahan setelah lencana, misalnya ajakan santai. */
  extra?: ReactNode
  mood?: 'cheer' | 'sad'
  perfect?: boolean
  initialStep?: 'score' | 'progress' | 'streak' | 'goal' | 'rewards'
  /** Nonaktifkan pintasan Enter global saat ringkasan disembunyikan sementara (mis. latihan ulang salah). */
  paused?: boolean
  actions: ReactNode
}

/** Layar streak: hanya di kegiatan yang menaikkan streak hari itu. */
export function StreakStep({
  outcome,
  activityDays,
}: {
  outcome: Outcome
  activityDays?: readonly string[]
}) {
  const reached = outcome.goal.done >= outcome.goal.target
  return (
    <>
      {outcome.streak.current > 0 && (
        <div className={cx(styles.streakHero, styles.rise)}>
          <StreakFlame increased={outcome.streak.increased} celebrate />
          <h1 className={styles.streakHeading}>
            <StreakCount {...outcome.streak} />
            <span>{t.summary.streakDays}</span>
          </h1>
        </div>
      )}
      <StreakWeek activityDays={activityDays} increased={outcome.streak.increased} />
      <Card
        className={cx(styles.goalCard, reached && styles.goalDone, styles.rise)}
        style={delay(outcome.streak.increased ? 3100 : 1500)}
      >
        <DailyGoalRing {...outcome.goal} size={56} wait={outcome.streak.increased ? 3150 : 1550} />
        <div className={styles.goalText}>
          <strong className={styles.habitValue}>
            {Math.min(outcome.goal.done, outcome.goal.target)}/{outcome.goal.target}
          </strong>
          <span className={styles.habitLabel}>
            {reached ? t.summary.targetDone : t.summary.target}
          </span>
        </div>
      </Card>
    </>
  )
}

/** Layar target harian: kegiatan berikutnya di hari yang sama. */
export function GoalStep({ outcome }: { outcome: Outcome }) {
  const reached = outcome.goal.done >= outcome.goal.target
  return (
    <div className={cx(styles.goalHero, reached && styles.goalDone, styles.rise)}>
      <DailyGoalRing {...outcome.goal} size={112} wait={400} />
      <h1 className={styles.goalHeading}>
        <strong>
          {Math.min(outcome.goal.done, outcome.goal.target)}/{outcome.goal.target}
        </strong>
        <span>{reached ? t.summary.targetDone : t.summary.target}</span>
      </h1>
    </div>
  )
}

/** Layar streak atau target harian untuk hasil yang tidak memakai Summary (tantangan kilat, tes lulus). */
export function HabitScreen({
  outcome,
  actions,
  stack = false,
}: {
  outcome: Outcome
  actions: ReactNode
  /** Tombol bertumpuk di tengah juga di desktop, seperti di HP. */
  stack?: boolean
}) {
  const streak = outcome.streak.increased
  return (
    <div className={styles.summary} data-summary-step={streak ? 'streak' : 'goal'}>
      <div className={cx(styles.summaryBody, styles.rewardBody, streak && styles.streakBody)}>
        {streak ? <StreakStep outcome={outcome} /> : <GoalStep outcome={outcome} />}
      </div>
      <div className={cx(styles.footer, stack && styles.footerStack)}>{actions}</div>
    </div>
  )
}

const SPARKS = 14
const AWARD_START = 420
const AWARD_DURATION = 700
const LETTERS_START = 440
const LETTER_STEP = 24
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

function AwardValue({
  value,
  wait,
  score,
  label,
  tone,
  combo,
  comboAt = 0,
}: {
  value: string
  wait: number
  score: boolean
  label: string
  tone: 'success' | 'primary'
  combo?: number
  comboAt?: number
}) {
  const percent = /^(\d+)%$/.exec(value)
  const fraction = /^(\d+)\/(\d+)$/.exec(value)
  const plain = /^([+×]?)(\d+)$/.exec(value)
  const time = /^(\d+):(\d{2})$/.exec(value)
  const target = percent
    ? Number(percent[1])
    : fraction
      ? Number(fraction[1])
      : plain
        ? Number(plain[2])
        : time
          ? Number(time[1]) * 60 + Number(time[2])
          : 0
  const shown = useCountUp(target, wait, AWARD_DURATION)
  if (score && (percent || fraction))
    return (
      <ProgressRing
        value={target / (fraction ? Math.max(1, Number(fraction[2])) : 100)}
        reveal={{ delay: wait, duration: AWARD_DURATION }}
        size={160}
        strokeWidth={12}
        tone={tone}
        className={styles.scoreRing}
      >
        <div className={cx(styles.scoreNumber, tone === 'primary' && styles.scoreNeutral)}>
          <strong aria-hidden="true">{fraction ? `${shown}/${fraction[2]}` : `${shown}%`}</strong>
          <span aria-hidden="true">{label}</span>
          {combo !== undefined && <ComboBadge value={combo} wait={comboAt} />}
        </div>
      </ProgressRing>
    )
  if (percent) return <>{shown}%</>
  if (plain) return <>{`${plain[1]}${shown}`}</>
  if (time) return <>{`${Math.floor(shown / 60)}:${String(shown % 60).padStart(2, '0')}`}</>
  return <>{value}</>
}

function ComboBadge({ value, wait }: { value: number; wait: number }) {
  const count = useCountUp(value, wait + 100, AWARD_DURATION)
  return (
    <span
      className={styles.comboBadge}
      style={delay(wait)}
      role="group"
      aria-label={`${t.summary.combo}: ×${value}`}
      data-summary-combo
    >
      <span aria-hidden="true">{t.summary.combo}</span>
      <b aria-hidden="true">×{count}</b>
    </span>
  )
}

/** Kotak nilai yang muncul bergiliran lalu angkanya menghitung naik. */
export function Award({
  stat,
  index,
  offset = 0,
  wait: start,
  score = false,
  tone = 'success',
  combo,
  comboAt,
}: {
  stat: SummaryStat
  index: number
  offset?: number
  wait?: number
  score?: boolean
  tone?: 'success' | 'primary'
  combo?: number
  comboAt?: number
}) {
  const wait = start ?? AWARD_START + offset + index * AWARD_STEP
  return (
    <div
      className={cx(styles.award, styles[stat.tone], styles.popIn, score && styles.scoreAward)}
      style={{ ...delay(wait), '--appear': `${220 + index * 70}ms` } as CSSProperties}
      role="group"
      aria-label={`${stat.label}: ${stat.value}`}
      data-summary-stat={stat.tone}
    >
      {!score && (
        <div className={styles.awardHead} aria-hidden="true">
          {stat.label}
        </div>
      )}
      <div className={styles.awardBody} aria-hidden={score ? undefined : true}>
        {stat.tone === 'xp' && <XpIcon />}
        <AwardValue
          value={stat.value}
          wait={wait + 100}
          score={score}
          label={stat.label}
          tone={tone}
          combo={combo}
          comboAt={comboAt}
        />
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

export function Banner({
  celebrate = false,
  milestone = false,
  title,
}: {
  celebrate?: boolean
  milestone?: boolean
  title?: string
}) {
  return (
    <div
      className={cx(styles.banner, milestone && styles.milestoneBanner)}
      aria-hidden={title ? undefined : true}
    >
      <div className={styles.bannerTilt}>
        <span className={styles.bannerLines}>
          <i />
          <i />
          <i />
        </span>
        <span className={cx(styles.bannerTail, styles.bannerTailStart)} />
        <span className={cx(styles.bannerTail, styles.bannerTailEnd)} />
        <div className={styles.bannerBand}>
          <span className={styles.bannerShine} />
          {title && <h1 className={styles.bannerTitle}>{title}</h1>}
        </div>
        <span className={styles.bannerStar} />
        <span className={cx(styles.bannerStar, styles.bannerStarEnd)} />
        <span className={cx(styles.bannerRider, celebrate && styles.ribbonRider)}>
          {celebrate ? (
            <span className={styles.ribbonReveal} data-cat-ribbon>
              <span className={styles.ribbonCat}>
                <Cat mood="happy" size="100%" label="" />
              </span>
            </span>
          ) : (
            <span className={styles.bannerJump}>
              <Cat mood="cheer" expression="starry" size="100%" label="" />
            </span>
          )}
        </span>
      </div>
    </div>
  )
}

/** Judul yang muncul huruf demi huruf setelah spanduk berhenti; huruf satu kata tidak terpisah baris. */
function Letters({ text, start, step }: { text: string; start: number; step: number }) {
  const words = text.split(' ').map((word) => [...word])
  const firsts = words.map((_, w) =>
    words.slice(0, w).reduce((sum, word) => sum + word.length + 1, 0),
  )
  return (
    <>
      {words.map((word, w) => (
        <Fragment key={w}>
          {w > 0 && ' '}
          <span className={styles.word}>
            {word.map((letter, index) => (
              <span
                key={index}
                className={styles.letter}
                style={delay(start + ((firsts[w] ?? 0) + index) * step)}
              >
                {letter}
              </span>
            ))}
          </span>
        </Fragment>
      ))}
    </>
  )
}

function StreakCount({ current, increased }: { current: number; increased: boolean }) {
  const count = useCountUp(current, 1700, 450, increased ? Math.max(0, current - 1) : current)
  return (
    <span
      className={cx(styles.nextCount, increased && count === current && styles.countChanged)}
      data-previous={formatNumber(Math.max(0, current - 1))}
      aria-label={t.summary.streakUp(current)}
    >
      <span className={cx(increased && count === current && styles.streakDigit)} key={count}>
        {formatNumber(count)}
      </span>
    </span>
  )
}

function LearningGain({ progress }: { progress: LearningProgress }) {
  const { label, kind, before, done, total } = progress
  const count = useCountUp(done * 100, 700, 1400, before * 100, 'in-out') / 100
  const improved = before < done
  const arrived = count === done
  const metric =
    kind === 'accuracy'
      ? t.summary.bestAccuracy
      : kind === 'letters'
        ? t.letters.storedInProfile
        : kind === 'steps'
          ? t.summary.stepsDone
          : t.summary.sessionsDone
  const value = (n: number) =>
    kind === 'accuracy' ? `${Math.round(n)}%` : formatNumber(Math.floor(n))
  const finalValue = kind === 'accuracy' ? value(done) : t.summary.progressOf(value(done), total)
  const valueText = improved ? t.summary.progressChange(value(before), finalValue) : finalValue
  return (
    <section className={cx(styles.learningGain, styles.rise)} aria-label={label}>
      <span className={styles.learningMetric}>{metric}</span>
      <h1 className={styles.title}>{label}</h1>
      <div
        className={cx(styles.learningNumbers, improved && arrived && styles.learningArrived)}
        aria-hidden="true"
      >
        {improved && (
          <>
            <span className={styles.learningBefore}>{value(before)}</span>
            <Icon name="chevronRight" size={24} />
          </>
        )}
        <strong>{value(count)}</strong>
        {kind !== 'accuracy' && <span className={styles.learningTotal}>/{total}</span>}
      </div>
      <div className={styles.learningTrack}>
        <ProgressBar
          value={count / total}
          label={`${label} · ${metric}`}
          valueText={valueText}
          segments={kind !== 'accuracy' && total <= 12 ? total : 1}
          className={styles.learningBar}
        />
        {improved && (
          <span
            className={cx(styles.learningFinish, arrived && styles.learningFinished)}
            style={{ left: `${(done / total) * 100}%` }}
            aria-hidden="true"
          >
            <Icon name="check" size={20} />
          </span>
        )}
      </div>
    </section>
  )
}

export function Summary({
  title,
  subtitle,
  showSubtitle = false,
  outcome,
  stats,
  combo,
  celebrate = false,
  trophy = false,
  accuracy,
  activityDays,
  scoreNote,
  items,
  learning,
  progress,
  scoreDetail,
  eyebrow,
  scoreLabel,
  scoreTone = 'success',
  extra,
  mood = 'cheer',
  perfect = false,
  initialStep,
  paused = false,
  actions,
}: SummaryProps) {
  useScrollTop()
  const koban = outcome.kobanGained > 0 || outcome.kobanCapped
  // Jumlah soal saja tidak cukup jadi layar sendiri; tanpa koban atau tambahan, ringkasan berhenti di layar sebelumnya.
  const rewards = koban || extra
  const habit = hasHabitStep(outcome) ? (outcome.streak.increased ? 'streak' : 'goal') : null
  const steps = [
    'score',
    ...(learning || progress ? ['progress'] : []),
    ...(habit ? [habit] : []),
    ...outcome.badges.map((badge) => `badge:${badge}`),
    ...(rewards ? ['rewards'] : []),
  ]
  const [position, setPosition] = useState(() => {
    const first =
      initialStep === 'streak' || initialStep === 'goal' ? (habit ?? undefined) : initialStep
    const idx = first ? steps.indexOf(first) : 0
    return idx >= 0 ? idx : 0
  })
  const closeup = combo !== undefined || celebrate
  const [welcomed, setWelcomed] = useState(() => !closeup || reducedMotion())
  const [trophyDone, setTrophyDone] = useState(() => !trophy)
  const step = steps[position]!
  const footer =
    position === steps.length - 1 ? (
      actions
    ) : (
      <Button block onClick={() => setPosition(position + 1)} autoFocus>
        {t.common.continue}
      </Button>
    )
  const cheer = mood === 'cheer'
  const [still] = useState(reducedMotion)
  // Semua tahap mengikuti panjang judul, bukan jeda tetap yang bisa saling menimpa saat bahasa berubah.
  const letterStep = Math.min(LETTER_STEP, 720 / Math.max(1, title.length))
  const lettersAt = !closeup ? LETTERS_START : 1100
  const scoreAt = closeup ? 700 : cheer ? lettersAt + title.length * letterStep + 250 : 420
  const xpAt = scoreAt + (!closeup ? 800 : 250)
  const timeAt = xpAt + (!closeup ? 180 : 650)
  // Kilau judul nilai sempurna baru dipasang setelah semua huruf mendarat.
  const [lettersDone, setLettersDone] = useState(still)
  useEffect(() => {
    if (still) return
    const timer = window.setTimeout(() => setLettersDone(true), scoreAt)
    return () => window.clearTimeout(timer)
  }, [scoreAt, still])

  const canAdvance =
    !paused &&
    position < steps.length - 1 &&
    !(step === 'score' && cheer && closeup && !welcomed) &&
    !(step === 'score' && welcomed && !trophyDone)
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
      )
        return
      event.preventDefault()
      setPosition((current) => Math.min(steps.length - 1, current + 1))
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [canAdvance, steps.length])

  useCueOnMount(cheer ? (perfect ? 'celebrate' : 'done') : null)

  if (step === 'score' && cheer && closeup && !welcomed) {
    return (
      <LessonCelebration
        accuracy={accuracy ?? 0}
        perfect={perfect}
        onDone={() => setWelcomed(true)}
      />
    )
  }

  if (step === 'score' && welcomed && !trophyDone)
    return <MilestoneTrophyMoment title={title} onDone={() => setTrophyDone(true)} />

  const badge = outcome.badges.find((id) => step === `badge:${id}`)
  if (badge)
    return (
      <BadgeCelebration
        key={badge}
        badge={badge}
        actions={footer}
        final={position === steps.length - 1}
      />
    )

  if (step !== 'score') {
    return (
      <div
        className={styles.summary}
        key={step}
        data-summary-step={step}
        data-summary-final={position === steps.length - 1}
      >
        <div
          className={cx(
            styles.summaryBody,
            styles.rewardBody,
            step === 'streak' && styles.streakBody,
          )}
        >
          {step === 'progress' && progress}
          {step === 'progress' && !progress && learning && (
            <>
              <LearningGain progress={learning} />
              {items && (
                <div className={cx(styles.rewardItems, styles.rise)} style={delay(2300)}>
                  {items}
                </div>
              )}
            </>
          )}
          {step === 'streak' && <StreakStep outcome={outcome} activityDays={activityDays} />}
          {step === 'goal' && <GoalStep outcome={outcome} />}
          {step === 'rewards' && (
            <>
              {koban && (
                <KobanDaily
                  alive
                  inline
                  gained={outcome.kobanGained}
                  today={outcome.kobanToday}
                  before={outcome.kobanBefore}
                  capped={outcome.kobanCapped}
                />
              )}
              {!learning && items && <div className={styles.rewardItems}>{items}</div>}
              {extra && <div className={styles.extra}>{extra}</div>}
            </>
          )}
        </div>
        <div className={styles.footer}>{footer}</div>
      </div>
    )
  }
  return (
    <div
      className={cx(styles.summary, cheer && closeup && styles.celebration)}
      key="score"
      data-summary-step="score"
      data-summary-final="false"
    >
      <div className={cx(styles.summaryBody, styles.scoreBody)}>
        {cheer && !closeup && <Confetti />}
        {cheer ? (
          <Banner celebrate={closeup} milestone={celebrate} title={celebrate ? title : undefined} />
        ) : (
          <div className={cx(styles.burstWrap, styles.popIn)}>
            <span className={styles.burst} aria-hidden="true" />
            <Cat mood={mood} size={170} label="" />
          </div>
        )}
        {(!celebrate || eyebrow || subtitle) && (
          <div className={styles.center}>
            {eyebrow}
            {celebrate ? null : cheer ? (
              <h1
                className={cx(styles.display, !closeup && perfect && lettersDone && styles.shine)}
                aria-label={title}
              >
                {closeup || lettersDone ? (
                  title
                ) : (
                  <Letters text={title} start={lettersAt} step={letterStep} />
                )}
              </h1>
            ) : (
              <h1 className={cx(styles.display, styles.rise)} style={delay(200)}>
                {title}
              </h1>
            )}
            {perfect && !closeup && (
              <span className={styles.twinkles} aria-hidden="true">
                <Icon name="star" size={22} strokeWidth={2.4} />
                <Icon name="star" size={16} strokeWidth={2.4} />
                <Icon name="star" size={18} strokeWidth={2.4} />
              </span>
            )}
            {subtitle && (showSubtitle || perfect || !learning) && (
              <p className={cx(styles.muted, styles.rise)} style={delay(scoreAt - 120)}>
                {subtitle}
              </p>
            )}
          </div>
        )}
        <div className={cx(styles.awards, styles.scoreAwards)}>
          {stats.map((stat, index) => (
            <Award
              key={stat.label}
              stat={
                stat.tone === 'xp' && /^\d+$/.test(stat.value) && Number(stat.value) > 0
                  ? { ...stat, value: `+${stat.value}` }
                  : stat.tone === 'acc'
                    ? { ...stat, label: scoreLabel ?? t.summary.accuracy }
                    : stat
              }
              index={index}
              wait={stat.tone === 'acc' ? scoreAt : stat.tone === 'xp' ? xpAt : timeAt}
              score={stat.tone === 'acc'}
              combo={stat.tone === 'acc' ? combo : undefined}
              comboAt={xpAt + 450}
              tone={scoreTone}
            />
          ))}
        </div>
        {scoreNote && (
          <p className={cx(styles.muted, styles.rise)} style={delay(timeAt)}>
            {scoreNote}
          </p>
        )}
        {scoreDetail}
      </div>
      <div className={styles.footer} data-summary-footer>
        {footer}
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
