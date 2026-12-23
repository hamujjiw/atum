import { useId, useState, type ReactNode } from 'react'
import { DrillGrid } from './DrillTile'
import { Button, Icon } from '@/components/ui'
import { cx } from '@/lib/cx'
import { t } from '@/strings'
import styles from './DrillActions.module.css'

/** Aksi utama satu tab dan tombol di sampingnya yang membuka semua jenis latihan di tempat, dipakai Huruf, Kata, dan Ulangan. */
export function DrillActions({
  main,
  drills,
  label = t.kana.practiceTitle,
}: {
  main?: ReactNode
  drills?: ReactNode
  label?: string
}) {
  const [open, setOpen] = useState(false)
  const id = useId()
  if (!main && !drills) return null
  return (
    <>
      <div className={styles.actions}>
        {main}
        {drills && (
          <Button
            block
            variant={main ? 'secondary' : 'primary'}
            aria-expanded={open}
            aria-controls={id}
            onClick={() => setOpen(!open)}
          >
            <span className={styles.label}>
              {label}
              <Icon
                name="chevronRight"
                size={18}
                className={cx(styles.chevron, open && styles.chevronOpen)}
              />
            </span>
          </Button>
        )}
      </div>
      {drills && open && (
        <div id={id}>
          <DrillGrid>{drills}</DrillGrid>
        </div>
      )}
    </>
  )
}
