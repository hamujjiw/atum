import { useNavigate } from 'react-router'
import { Button, Icon } from '@/components/ui'
import { prefetchSupportMilestone } from '@/hooks/useSupportMilestone'
import { t } from '@/strings'
import styles from './FeedSoon.module.css'

/** Ajakan Feed Atum di bagian yang masih "segera hadir". Sukarela, tanpa hadiah (Keputusan bagian Feed Atum). */
export function FeedSoon({ text = t.feed.soonInvite }: { text?: string }) {
  const navigate = useNavigate()
  return (
    <div className={styles.soon}>
      <p className={styles.text}>{text}</p>
      <Button
        variant="secondary"
        block
        icon={<Icon name="heart" size={20} />}
        onPointerEnter={() => prefetchSupportMilestone()}
        onFocus={() => prefetchSupportMilestone()}
        onClick={() => navigate('/feed-atum', { state: { fromPreview: true } })}
      >
        {t.feed.title}
      </Button>
    </div>
  )
}
