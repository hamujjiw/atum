import { useId, useState, type ReactNode } from 'react'
import { DrillGrid } from '@/components/app/DrillTile'
import { Button, Icon } from '@/components/ui'
import { cx } from '@/lib/cx'
import { t } from '@/strings'
import styles from './LetterActions.module.css'

/** Aksi utama tab Huruf dan tombol Latihan yang membuka semua jenis latihan di bawahnya. */
export function LetterActions({ main, drills }: { main?: ReactNode; drills?: ReactNode }) {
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
              {t.kana.practiceTitle}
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
