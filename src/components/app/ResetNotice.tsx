import { Button, Cat, Modal } from '@/components/ui'
import { useAppState } from '@/hooks/useAppState'
import { progressService } from '@/services'
import { t } from '@/strings'

/** Pemberitahuan sekali sesudah progres di-reset untuk rilis N5 (`settings.resetNotice`). */
export function ResetNotice() {
  const { user } = useAppState()
  const open = Boolean(user?.settings.resetNotice)
  const close = () => void progressService.updateSettings({ resetNotice: undefined })
  return (
    <Modal
      open={open}
      onClose={close}
      showClose={false}
      title={t.resetNotice.title}
      illustration={<Cat mood="happy" size={110} label="" />}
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
