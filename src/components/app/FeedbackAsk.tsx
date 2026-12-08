import { useEffect, useState } from 'react'
import { useLocation } from 'react-router'
import { FeedbackForm } from '@/components/app/FeedbackForm'
import { Button, Cat, Modal } from '@/components/ui'
import { useAppState } from '@/hooks/useAppState'
import { PROMPT_ROUTES, useQuietPrompt } from '@/hooks/useQuietPrompt'
import { useRewardPresentationActive } from '@/hooks/useRewardPresentation'
import { useSplashDone } from '@/hooks/useSplashDone'
import { feedService } from '@/services'
import { t } from '@/strings'
import styles from './FeedbackAsk.module.css'

/** Ajakan saran dan kritik, sekali saja, setelah atum dibuka di tiga hari berbeda. */
export function FeedbackAsk() {
  const { pathname, key } = useLocation()
  const { auth } = useAppState()
  const rewardActive = useRewardPresentationActive()
  const splashDone = useSplashDone()
  const ready = auth.status !== 'signedOut' && splashDone

  useEffect(() => {
    if (ready) feedService.noteOpenDay()
  }, [ready])

  if (!PROMPT_ROUTES.has(pathname) || rewardActive || !ready) return null
  return <FeedbackInvitation key={key} />
}

function FeedbackInvitation() {
  const [open, setOpen] = useState(false)
  const [sent, setSent] = useState(false)
  useQuietPrompt(
    !open,
    () => feedService.takeFeedbackAsk(),
    () => setOpen(true),
    [],
  )
  const close = () => setOpen(false)

  return (
    <Modal
      open={open}
      onClose={close}
      showClose={false}
      title={
        <span tabIndex={-1} data-initial-focus className={styles.title}>
          {sent ? t.feedbackAsk.thanks : t.feedbackAsk.title}
        </span>
      }
      illustration={
        <div className={styles.art} aria-hidden="true">
          <Cat mood="happy" size="100%" />
        </div>
      }
    >
      {sent ? (
        <>
          <p className={styles.body} role="status">
            {t.feedbackAsk.thanksBody}
          </p>
          <Button block onClick={close}>
            {t.feedbackAsk.close}
          </Button>
        </>
      ) : (
        <>
          <p className={styles.body}>{t.feedbackAsk.body}</p>
          <FeedbackForm
            className={styles.form}
            onSent={() => setSent(true)}
            secondary={
              <Button block variant="ghost" onClick={close}>
                {t.feedbackAsk.later}
              </Button>
            }
          />
        </>
      )}
    </Modal>
  )
}
