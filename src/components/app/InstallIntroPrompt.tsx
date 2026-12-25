import { useEffect, useState } from 'react'
import { useLocation } from 'react-router'
import { Button, Cat, Icon, Modal } from '@/components/ui'
import { localDate } from '@/domain/dates'
import { useAppState } from '@/hooks/useAppState'
import { useInstallPrompt } from '@/hooks/useInstallPrompt'
import { PROMPT_ROUTES, useQuietPrompt } from '@/hooks/useQuietPrompt'
import { useRewardPresentationActive } from '@/hooks/useRewardPresentation'
import { useSplashDone } from '@/hooks/useSplashDone'
import { prefService } from '@/services'
import { t } from '@/strings'
import { InstallSheet } from './InstallSheet'

/**
 * Ajakan memasang atum, sekali per perangkat setelah belajar pertama. Hanya untuk yang melihat tur pertama di
 * perangkat ini; pengguna lama sudah pernah diajak di akhir tur versi lama.
 */
export function InstallIntroPrompt() {
  const { pathname, key } = useLocation()
  const { auth, user } = useAppState()
  const rewardActive = useRewardPresentationActive()
  const splashDone = useSplashDone()
  const { installed } = useInstallPrompt()
  const studied = (user?.stats.lessonsCompleted ?? 0) > 0 || (user?.stats.xpTotal ?? 0) > 0
  const ready = auth.status !== 'signedOut' && splashDone && studied && !user?.settings.resetNotice

  if (!PROMPT_ROUTES.has(pathname) || rewardActive || installed || !ready) return null
  return <InstallInvitation key={key} />
}

function InstallInvitation() {
  const { mode, guide, install } = useInstallPrompt()
  const [open, setOpen] = useState(false)
  const [sheetOpen, setSheetOpen] = useState(false)
  const inApp = guide === 'inAppIos' || guide === 'inApp'

  useQuietPrompt(
    !open && !sheetOpen,
    () => prefService.get('toursSeen') !== '' && prefService.get('installIntroDay') === '',
    () => setOpen(true),
    [],
  )
  useEffect(() => {
    if (open) prefService.set('installIntroDay', localDate())
  }, [open])

  return (
    <>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        showClose={false}
        title={t.tour.installStep.title}
        illustration={<Cat mood="cheer" size={112} label="" />}
        actions={
          <>
            <Button
              block
              icon={<Icon name="download" size={17} />}
              onClick={() => {
                setOpen(false)
                if (mode === 'prompt') void install()
                else setSheetOpen(true)
              }}
            >
              {mode === 'prompt' ? t.tour.installStep.action : t.tour.installStep.guideAction}
            </Button>
            <Button block variant="ghost" onClick={() => setOpen(false)}>
              {t.tour.installStep.later}
            </Button>
          </>
        }
      >
        {inApp ? t.tour.installStep.inAppBody : t.tour.installStep.body}
      </Modal>
      <InstallSheet open={sheetOpen} guide={guide} onClose={() => setSheetOpen(false)} />
    </>
  )
}
