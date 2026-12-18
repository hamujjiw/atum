import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { Button, Icon, Modal } from '@/components/ui'
import { useAppState } from '@/hooks/useAppState'
import { PROMPT_ROUTES, useQuietPrompt } from '@/hooks/useQuietPrompt'
import { useRewardPresentationActive } from '@/hooks/useRewardPresentation'
import { useSplashDone } from '@/hooks/useSplashDone'
import { prefetchSupportMilestone } from '@/hooks/useSupportMilestone'
import { FeedCat } from '@/screens/feed/FeedAtum'
import styles from '@/screens/feed/FeedAtum.module.css'
import { feedService } from '@/services'
import { t } from '@/strings'

export function FeedPrompt() {
  const { pathname, key } = useLocation()
  const rewardActive = useRewardPresentationActive()
  const splashDone = useSplashDone()
  if (!PROMPT_ROUTES.has(pathname) || rewardActive || !splashDone) return null
  return <FeedInvitation key={key} />
}

function FeedInvitation() {
  const navigate = useNavigate()
  const { auth, user } = useAppState()
  const [open, setOpen] = useState(false)
  const pending = user?.settings.feedPrompt

  useQuietPrompt(
    auth.status !== 'signedOut' && !open,
    () => feedService.takePrompt(),
    () => setOpen(true),
    [pending],
  )

  useEffect(() => {
    if (auth.status !== 'signedOut' && open) prefetchSupportMilestone()
  }, [auth.status, open])

  return (
    <Modal
      open={auth.status !== 'signedOut' && open}
      onClose={() => setOpen(false)}
      showClose={false}
      title={<span className={styles.promptTitle}>{t.feed.promptTitle}</span>}
      banner={
        <div className={styles.popupArt}>
          <FeedCat />
        </div>
      }
      actions={
        <>
          <Button
            block
            icon={<Icon name="heart" size={17} />}
            onClick={() => {
              setOpen(false)
              navigate('/feed-atum')
            }}
          >
            {t.feed.title}
          </Button>
          <Button block variant="ghost" onClick={() => setOpen(false)}>
            {t.feed.later}
          </Button>
        </>
      }
    >
      <span className={styles.promptBody}>{t.feed.promptBody}</span>
    </Modal>
  )
}
