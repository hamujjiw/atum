import type { ReactNode } from 'react'
import { Button, Icon, type IconName } from '@/components/ui'
import styles from './DrillTile.module.css'

/** Kotak pilihan datar: ikon dan nama saja, syarat buka hanya tampil saat terkunci. Tombol 3D khusus aksi utama. */
export function DrillTile({
  icon,
  title,
  locked,
  tourTarget,
  raised,
  onClick,
}: {
  icon: IconName
  title: string
  locked?: string
  tourTarget?: string
  /** Bentuk mochi seperti tombol lain di tab Huruf. */
  raised?: boolean
  onClick: () => void
}) {
  return (
    <Button
      block
      variant={raised ? 'secondary' : 'ghost'}
      disabled={locked !== undefined}
      className={raised ? styles.raised : styles.tile}
      data-tour={tourTarget}
      aria-label={locked ? `${title}, ${locked}` : undefined}
      onClick={onClick}
    >
      <span className={styles.title}>
        <Icon name={locked ? 'lock' : icon} size={18} />
        {title}
      </span>
      {locked && <span className={styles.hint}>{locked}</span>}
    </Button>
  )
}

export function DrillGrid({ children }: { children: ReactNode }) {
  return <div className={styles.grid}>{children}</div>
}
