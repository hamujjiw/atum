import { Icon } from '@/components/ui'
import styles from './PreviewNote.module.css'

/** Catatan halus di materi yang masih gratis dan nanti ikut paket (keputusan pemilik, 23 Desember 2026). */
export function PreviewNote({ text }: { text: string }) {
  return (
    <p className={styles.preview}>
      <Icon name="sakura" size={18} />
      <span>{text}</span>
    </p>
  )
}
