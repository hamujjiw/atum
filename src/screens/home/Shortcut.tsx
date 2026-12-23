import { Button, Icon, type IconName } from '@/components/ui'
import styles from './Home.module.css'

/** Satu pintu di baris atas peta Belajar: ikon di atas nama pendek. */
export function Shortcut({
  icon,
  label,
  fullLabel,
  tourTarget,
  onClick,
}: {
  icon: IconName
  label: string
  /** Nama lengkap untuk pembaca layar kalau `label` dipendekkan. */
  fullLabel?: string
  tourTarget?: string
  onClick: () => void
}) {
  return (
    <Button
      variant="secondary"
      className={styles.shortcut}
      aria-label={fullLabel}
      data-tour={tourTarget}
      onClick={onClick}
    >
      <span className={styles.shortcutContent}>
        <Icon name={icon} size={22} />
        {label}
      </span>
    </Button>
  )
}
