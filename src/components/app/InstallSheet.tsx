import { BottomSheet, Button } from '@/components/ui'
import type { InstallGuide } from '@/hooks/useInstallPrompt'
import { t } from '@/strings'
import styles from './InstallSheet.module.css'

interface InstallSheetProps {
  open: boolean
  guide?: InstallGuide
  onClose: () => void
}

function copyFor(guide: InstallGuide): { title: string; steps: readonly string[] } {
  switch (guide) {
    case 'inAppIos':
      return { title: t.settings.installInAppIosTitle, steps: t.settings.installInAppIosSteps }
    case 'inApp':
      return { title: t.settings.installInAppTitle, steps: t.settings.installInAppSteps }
    case 'iosOther':
      return { title: t.settings.installIosTitle, steps: t.settings.installIosOtherSteps }
    case 'macSafari':
      return { title: t.settings.installMacSafariTitle, steps: t.settings.installMacSafariSteps }
    case 'browser':
      return { title: t.settings.installBrowserTitle, steps: t.settings.installBrowserSteps }
    default:
      return { title: t.settings.installIosTitle, steps: t.settings.installIosSteps }
  }
}

/** Petunjuk singkat pemasangan PWA untuk Safari iOS, browser dalam aplikasi (TikTok/IG), atau browser tanpa prompt otomatis. */
export function InstallSheet({ open, guide = 'ios', onClose }: InstallSheetProps) {
  const { title, steps } = copyFor(guide)
  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title={title}
      footer={
        <Button block onClick={onClose}>
          {t.settings.installIosDone}
        </Button>
      }
    >
      <ol className={styles.steps} role="list">
        {steps.map((step, index) => (
          <li key={step} className={styles.step}>
            <span className={styles.badge}>
              {index + 1}
              <span className="sr-only">. </span>
            </span>
            <span>{step}</span>
          </li>
        ))}
      </ol>
    </BottomSheet>
  )
}
