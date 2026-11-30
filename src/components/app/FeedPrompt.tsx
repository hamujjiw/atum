import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { Button, Modal } from '@/components/ui'
import { useAppState } from '@/hooks/useAppState'
import {
  rewardPresentationActive,
  rewardPresentationJustEnded,
  useRewardPresentationActive,
} from '@/hooks/useRewardPresentation'
import { useSplashDone } from '@/hooks/useSplashDone'
import { FeedCat } from '@/screens/feed/FeedAtum'
import styles from '@/screens/feed/FeedAtum.module.css'
import { feedService } from '@/services'
import { t } from '@/strings'

const SAFE_ROUTES = new Set(['/belajar', '/kana', '/ulangan', '/kata', '/profil'])

export function FeedPrompt() {
  const { pathname, key } = useLocation()
  const rewardActive = useRewardPresentationActive()
  const splashDone = useSplashDone()
  if (!SAFE_ROUTES.has(pathname) || rewardActive || !splashDone) return null
  return <FeedInvitation key={key} />
}

function FeedInvitation() {
  const navigate = useNavigate()
  const { auth, user } = useAppState()
  const [open, setOpen] = useState(false)
  const pending = user?.settings.feedPrompt

  useEffect(() => {
    if (auth.status === 'signedOut' || open) return
    let timer: number
    const blocked = () =>
      rewardPresentationActive() ||
      document.visibilityState !== 'visible' ||
      document.querySelector('dialog[open]') !== null
    const delay = rewardPresentationJustEnded() ? 75 : 1000
    let wasBlocked: boolean | undefined
    const reconsider = () => {
      const waiting = blocked()
      if (waiting === wasBlocked) return
      wasBlocked = waiting
      window.clearTimeout(timer)
      if (waiting) return
      timer = window.setTimeout(() => {
        if (!blocked() && feedService.takePrompt()) setOpen(true)
      }, delay)
    }
    const observer = new MutationObserver(reconsider)
    observer.observe(document.body, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['open'],
    })
    document.addEventListener('visibilitychange', reconsider)
    reconsider()
    return () => {
      window.clearTimeout(timer)
      observer.disconnect()
      document.removeEventListener('visibilitychange', reconsider)
    }
  }, [auth.status, open, pending])

  return (
    <Modal
      open={auth.status !== 'signedOut' && open}
      onClose={() => setOpen(false)}
      showClose={false}
      title={
        <span tabIndex={-1} data-initial-focus className={styles.promptTitle}>
          {t.feed.promptTitle}
        </span>
      }
      banner={
        <div className={styles.popupArt}>
          <FeedCat />
        </div>
      }
      actions={
        <>
          <Button
            block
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
      {t.feed.promptBody}
    </Modal>
  )
}
