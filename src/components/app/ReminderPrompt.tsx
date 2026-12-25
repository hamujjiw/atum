import { useEffect, useState } from 'react'
import { useLocation } from 'react-router'
import { Button, Icon, Modal } from '@/components/ui'
import { localDate } from '@/domain/dates'
import { useAppState } from '@/hooks/useAppState'
import { PROMPT_ROUTES, useQuietPrompt } from '@/hooks/useQuietPrompt'
import { useRewardPresentationActive } from '@/hooks/useRewardPresentation'
import { useSplashDone } from '@/hooks/useSplashDone'
import { prefService } from '@/services'
import { reminderService } from '@/services/reminderService'
import { t } from '@/strings'
import { MedallionCat } from './MedallionCat'
import { ReminderTime } from './ReminderTime'
import styles from './ReminderPrompt.module.css'

/** Aplikasi toko: ajakan menyalakan pengingat, sekali per perangkat setelah belajar pertama. */
export default function ReminderPrompt() {
  const { pathname, key } = useLocation()
  const { auth, user } = useAppState()
  const rewardActive = useRewardPresentationActive()
  const splashDone = useSplashDone()
  const studied = (user?.stats.lessonsCompleted ?? 0) > 0 || (user?.stats.xpTotal ?? 0) > 0
  const ready = auth.status !== 'signedOut' && splashDone && studied && !user?.settings.resetNotice

  if (!reminderService.available || !PROMPT_ROUTES.has(pathname) || rewardActive || !ready)
    return null
  return <ReminderInvitation key={key} />
}

function ReminderInvitation() {
  const [open, setOpen] = useState(false)

  useQuietPrompt(
    !open,
    () =>
      prefService.get('toursSeen') !== '' &&
      prefService.get('reminderAskedDay') === '' &&
      !prefService.get('reminderOn'),
    () => setOpen(true),
    [],
  )
  useEffect(() => {
    if (open) prefService.set('reminderAskedDay', localDate())
  }, [open])

  return (
    <Modal
      open={open}
      onClose={() => setOpen(false)}
      showClose={false}
      className={styles.modal}
      title={t.reminder.askTitle}
      illustration={<MedallionCat size="large" />}
      actions={
        <>
          <Button
            block
            icon={<Icon name="bell" size={18} />}
            onClick={() => {
              setOpen(false)
              void reminderService.enable().then((allowed) => {
                if (!allowed) void reminderService.disable()
              })
            }}
          >
            {t.reminder.askYes}
          </Button>
          <Button block variant="ghost" onClick={() => setOpen(false)}>
            {t.reminder.askLater}
          </Button>
        </>
      }
    >
      <div className={styles.body}>
        <p>{t.reminder.askBody}</p>
        <ReminderTime large />
      </div>
    </Modal>
  )
}
