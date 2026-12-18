import { useSyncExternalStore } from 'react'
import { Button, Cat, Modal } from '@/components/ui'
import { useAppState } from '@/hooks/useAppState'
import { useSplashDone } from '@/hooks/useSplashDone'
import { progressService } from '@/services'
import { t } from '@/strings'

function subscribeOverlay(listener: () => void) {
  const observer = new MutationObserver((records) => {
    if (
      records.some((record) => !(record.target instanceof Element) || !record.target.closest('svg'))
    ) {
      listener()
    }
  })
  observer.observe(document.body, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: ['data-overlay-open'],
  })
  return () => observer.disconnect()
}

const hasOverlay = () => document.querySelector('[data-overlay-open]') !== null

/** Pemberitahuan sekali sesudah progres di-reset untuk rilis N5 (`settings.resetNotice`). */
export function ResetNotice() {
  const { user } = useAppState()
  const splashDone = useSplashDone()
  if (!user?.settings.resetNotice || !splashDone) return null
  return <ResetNoticeDialog />
}

function ResetNoticeDialog() {
  const overlayOpen = useSyncExternalStore(subscribeOverlay, hasOverlay, () => false)
  const open = !overlayOpen
  const close = () => void progressService.updateSettings({ resetNotice: undefined })
  return (
    <Modal
      open={open}
      onClose={close}
      showClose={false}
      title={t.resetNotice.title}
      illustration={open ? <Cat mood="happy" size={110} label="" /> : undefined}
      actions={
        <Button block onClick={close}>
          {t.resetNotice.action}
        </Button>
      }
    >
      <p>{t.resetNotice.body}</p>
    </Modal>
  )
}
