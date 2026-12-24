import { Icon } from '@/components/ui/Icon'
import { useEventSheet } from '@/hooks/useEventSheet'
import { cx } from '@/lib/cx'
import { t } from '@/strings'
import styles from './ShopButton.module.css'

/** Ikon event musiman di samping Toko; menampilkan titik merah saat ada misi baru hari ini yang belum dibuka. */
export function EventButton({ className }: { className?: string }) {
  const ctx = useEventSheet()
  if (!ctx?.progress) return null
  const { progress, hasNew, openEvent } = ctx
  return (
    <button
      type="button"
      data-tour="event"
      data-event-new={hasNew || undefined}
      className={cx(styles.shop, styles.event, className)}
      aria-label={
        t.event.buttonLabel(progress.points, progress.target) + (hasNew ? t.event.buttonNew : '')
      }
      onClick={openEvent}
    >
      <span className={styles.iconWrap}>
        <Icon name="event" size={24} className={styles.eventIcon} />
        {hasNew && <span className={styles.dot} aria-hidden="true" />}
      </span>
    </button>
  )
}
