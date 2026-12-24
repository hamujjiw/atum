import { Cat, Icon } from '@/components/ui'
import { EVENT_TASKS, type EventProgress } from '@/domain/seasonalEvent'
import { cx } from '@/lib/cx'
import { t } from '@/strings'
import type { EventBannerVariant } from './EventBanner'
import { eventCopy, lowerFirst } from './eventCopy'
import styles from './EventBanner.module.css'

interface EventBannerInnerProps {
  variant: EventBannerVariant
  progress: EventProgress
  className?: string
  onOpen: () => void
}

export function EventBannerInner({ variant, progress, className, onOpen }: EventBannerInnerProps) {
  const copy = eventCopy(progress.event.id)
  const collapsed =
    (variant === 'home' || variant === 'rail') && progress.todayDone >= progress.todayTotal
  const ratio = Math.max(0, Math.min(1, progress.points / Math.max(1, progress.target)))
  const countText = progress.unlocked
    ? `${progress.points}/${progress.target}, ${lowerFirst(copy.unlockedShort)}`
    : `${progress.points}/${progress.target}`

  if (variant === 'streak') {
    return (
      <button
        type="button"
        className={cx(styles.card, styles.streak, className)}
        data-event-banner="streak"
        onClick={onOpen}
      >
        <span className={styles.accent} aria-hidden="true" />
        <span className={styles.rowBody}>
          <span className={styles.streakIcon} aria-hidden="true">
            <Icon name="event" size={18} />
          </span>
          <span className={styles.streakBody}>
            <span className={styles.title}>
              {copy.streakTitle} <span lang="ja">{copy.titleJp}</span>
            </span>
            <span className={styles.meta}>
              {countText}, {lowerFirst(copy.until)}
            </span>
          </span>
          <Icon name="chevronRight" size={18} className={styles.chevron} />
        </span>
      </button>
    )
  }

  if (variant === 'shop') {
    return (
      <button
        type="button"
        className={cx(styles.card, styles.shop, className)}
        data-event-banner="shop"
        onClick={onOpen}
      >
        <span className={styles.accent} aria-hidden="true" />
        <span className={styles.rowBody}>
          <span className={styles.thumbLg} aria-hidden="true">
            <Cat wear={progress.event.rewardSet} size={52} animated={false} label="" />
          </span>
          <span className={styles.shopBody}>
            <span className={styles.kicker}>{copy.shopKicker}</span>
            <span className={styles.title}>
              {t.sets[progress.event.rewardSet].name} (<span lang="ja">{copy.titleJp}</span>)
            </span>
            <span className={styles.meta}>
              {progress.unlocked
                ? copy.unlockedInCloset
                : `${countText}, ${lowerFirst(copy.until)}`}
            </span>
          </span>
          <Icon name="chevronRight" size={18} className={styles.chevron} />
        </span>
      </button>
    )
  }

  if (collapsed) {
    return (
      <button
        type="button"
        className={cx(styles.card, styles[variant], styles.collapsed, className)}
        data-event-banner={variant}
        data-collapsed="true"
        onClick={onOpen}
      >
        <span className={cx(styles.accent, styles.accentDone)} aria-hidden="true" />
        <span className={styles.collapsedBody}>
          <span className={styles.doneBadge} aria-hidden="true">
            <Icon name="check" size={13} strokeWidth={3} />
          </span>
          <span className={styles.collapsedText}>
            {copy.collapsedDone} ({progress.todayDone}/{progress.todayTotal})
          </span>
          <span className={styles.countChip}>{countText}</span>
          <Icon name="chevronRight" size={16} className={styles.chevron} />
        </span>
      </button>
    )
  }

  return (
    <button
      type="button"
      className={cx(styles.card, styles[variant], className)}
      data-event-banner={variant}
      onClick={onOpen}
    >
      <span className={styles.accent} aria-hidden="true" />
      <span className={styles.inner}>
        <span className={styles.row1}>
          <span className={styles.thumb} aria-hidden="true">
            <Cat wear={progress.event.rewardSet} size={36} animated={false} label="" />
          </span>
          <span className={styles.head}>
            <span className={styles.title}>
              {copy.titlePrefix} <span lang="ja">{copy.titleJp}</span>
            </span>
            <span className={styles.metaInline}>
              {progress.unlocked ? countText : `${countText}, ${copy.untilShort}`}
            </span>
          </span>
          <Icon name="chevronRight" size={16} className={styles.chevron} />
        </span>

        <span className={styles.track} aria-hidden="true">
          <span className={styles.fill} style={{ width: `${Math.round(ratio * 100)}%` }} />
        </span>

        <span className={cx(styles.checks, variant === 'rail' && styles.checksRail)}>
          {EVENT_TASKS.map((task) => {
            const done = progress.todayTasks[task]
            return (
              <span key={task} className={cx(styles.checkItem, done && styles.checkItemDone)}>
                <span className={styles.checkGlyph} aria-hidden="true">
                  {done ? (
                    <Icon name="check" size={12} strokeWidth={3} />
                  ) : (
                    <span className={styles.checkDot} />
                  )}
                </span>
                <span className={styles.checkLabel}>
                  {copy.taskShort[task]}
                  <span className="sr-only">, {done ? copy.statusDone : copy.statusTodo}</span>
                </span>
              </span>
            )
          })}
        </span>
      </span>
    </button>
  )
}
