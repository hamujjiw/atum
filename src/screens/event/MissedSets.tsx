import type { EventCopy } from '@/components/app/eventCopy'
import { Cat } from '@/components/ui'
import type { MissedEvent } from '@/domain/seasonalEvent'
import { cx } from '@/lib/cx'
import { t } from '@/strings'
import styles from './EventPage.module.css'

interface MissedSetsProps {
  missed: MissedEvent[]
  chased: MissedEvent | null
  /** Kartu bulan ini belum penuh, jadi cap belum masuk ke sini. */
  waiting: boolean
  copy: EventCopy
  onChoose: (theme: string) => void
}

export function MissedSets({ missed, chased, waiting, copy, onChoose }: MissedSetsProps) {
  if (missed.length === 0) return null
  return (
    <section className={styles.card} data-event-missed>
      <div className={styles.cardHeadText}>
        <h2 className={styles.cardTitle}>{copy.missedTitle}</h2>
        <p className={styles.cardSub}>{waiting ? copy.missedLater : copy.missedNow}</p>
      </div>
      <div className={styles.missedGrid}>
        {missed.map(({ event, points }) => {
          const name = t.sets[event.rewardSet].name
          return (
            <button
              key={event.theme}
              type="button"
              className={cx(styles.missedTile, chased?.event === event && styles.missedOn)}
              aria-pressed={chased?.event === event}
              aria-label={copy.missedPick(name, points, event.target)}
              onClick={() => onChoose(event.theme)}
            >
              <Cat wear={event.rewardSet} size={72} animated={false} label="" />
              <span className={styles.missedName}>{name}</span>
              <span className={styles.missedCount}>
                {points}/{event.target}
              </span>
            </button>
          )
        })}
      </div>
    </section>
  )
}
