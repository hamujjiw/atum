import type { ReactNode } from 'react'
import { Button, Icon, type IconName } from '@/components/ui'
import { cx } from '@/lib/cx'
import styles from './DrillTile.module.css'

/** Tombol pilihan berbentuk mochi: ikon dan nama saja, satu baris keterangan hanya saat terkunci atau ada rekor. */
export function DrillTile({
  icon,
  title,
  locked,
  label,
  note,
  wide,
  tourTarget,
  onClick,
}: {
  icon: IconName
  title: string
  locked?: string
  /** Nama lengkap untuk pembaca layar kalau judulnya saja belum cukup. */
  label?: string
  note?: string
  /** Selebar dua kolom, untuk pilihan ganjil terakhir. */
  wide?: boolean
  tourTarget?: string
  onClick: () => void
}) {
  const hint = locked ?? note
  return (
    <Button
      block
      variant="secondary"
      disabled={locked !== undefined}
      className={cx(styles.tile, wide && styles.wide)}
      data-tour={tourTarget}
      aria-label={hint ? `${title}, ${hint}` : label}
      onClick={onClick}
    >
      <span className={styles.title}>
        <Icon name={locked ? 'lock' : icon} size={18} />
        {title}
      </span>
      {hint && <span className={styles.hint}>{hint}</span>}
    </Button>
  )
}

export function DrillGrid({ children }: { children: ReactNode }) {
  return <div className={styles.grid}>{children}</div>
}
