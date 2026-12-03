import { BottomSheet, Button } from '@/components/ui'
import { t } from '@/strings'
import styles from './InstallSheet.module.css'

interface InstallSheetProps {
  open: boolean
  onClose: () => void
}

/** Petunjuk singkat pemasangan PWA di Safari iOS (tanpa event beforeinstallprompt). */
export function InstallSheet({ open, onClose }: InstallSheetProps) {
  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title={t.settings.installIosTitle}
      footer={
        <Button block onClick={onClose}>
          {t.settings.installIosDone}
        </Button>
      }
    >
      <ol className={styles.steps}>
        {t.settings.installIosSteps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
    </BottomSheet>
  )
}
