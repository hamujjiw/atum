import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { Button, Modal } from '@/components/ui'
import { feedPromptDue } from '@/domain/feedAtum'
import { useAppState } from '@/hooks/useAppState'
import { FeedCat } from '@/screens/feed/FeedAtum'
import styles from '@/screens/feed/FeedAtum.module.css'
import { feedService } from '@/services'
import { t } from '@/strings'

const SAFE_ROUTES = new Set(['/belajar', '/kana', '/ulangan', '/kata', '/profil'])

export function FeedPrompt() {
  const { pathname, key } = useLocation()
  const navigate = useNavigate()
  const { auth, user } = useAppState()
  const [shownOn, setShownOn] = useState<string | null>(null)
  const safe = SAFE_ROUTES.has(pathname)
  const pending = user?.settings.feedPrompt

  useEffect(() => {
    if (!safe || auth.status !== 'linked' || !feedPromptDue(pending, Date.now())) return
    let timer: number
    const schedule = () => {
      window.clearTimeout(timer)
      timer = window.setTimeout(() => {
        if (document.visibilityState !== 'visible' || document.querySelector('dialog[open]')) return
        if (feedService.takePrompt()) setShownOn(key)
      }, 1000)
    }
    const observer = new MutationObserver(schedule)
    observer.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open'] })
    document.addEventListener('visibilitychange', schedule)
    schedule()
    return () => {
      window.clearTimeout(timer)
      observer.disconnect()
      document.removeEventListener('visibilitychange', schedule)
    }
  }, [safe, key, auth.status, pending])

  return (
    <Modal
      open={safe && auth.status === 'linked' && shownOn === key}
      onClose={() => setShownOn(null)}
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
              setShownOn(null)
              navigate('/feed-atum')
            }}
          >
            {t.feed.title}
          </Button>
          <Button block variant="ghost" onClick={() => setShownOn(null)}>
            {t.feed.later}
          </Button>
        </>
      }
    >
      {t.feed.promptBody}
    </Modal>
  )
}
