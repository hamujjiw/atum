import { useNavigate } from 'react-router'
import { Button, Icon, IconButton } from '@/components/ui'
import { prefetchSupportMilestone } from '@/hooks/useSupportMilestone'
import { cx } from '@/lib/cx'
import { t } from '@/strings'
import styles from './FeedNote.module.css'

interface FeedNoteProps {
  text: string
  onDismiss?: () => void
  className?: string
  source?: string
}

/** Kartu ajakan Feed Atum yang ringan, hangat, dan selalu opsional di momen rasa syukur. */
export function FeedNote({ text, onDismiss, className, source }: FeedNoteProps) {
  const navigate = useNavigate()
  return (
    <aside
      className={cx(styles.card, className)}
      aria-label={t.feed.title}
      data-feed-note={source ?? ''}
    >
      <div className={styles.row}>
        <span className={styles.icon} aria-hidden="true">
          <Icon name="heart" size={16} />
        </span>
        <p className={styles.text}>{text}</p>
        {onDismiss && (
          <IconButton
            icon="close"
            label={t.common.close}
            className={styles.close}
            onClick={onDismiss}
          />
        )}
      </div>
      <div className={styles.actions}>
        <Button
          variant="secondary"
          className={styles.btn}
          icon={<Icon name="heart" size={15} />}
          onPointerEnter={() => prefetchSupportMilestone()}
          onFocus={() => prefetchSupportMilestone()}
          onClick={() => navigate('/feed-atum', { state: { fromPreview: true } })}
        >
          {t.feed.title}
        </Button>
      </div>
    </aside>
  )
}
