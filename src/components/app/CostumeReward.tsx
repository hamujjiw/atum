import { useState } from 'react'
import { Button, Cat } from '@/components/ui'
import type { CostumeId } from '@/domain/costume'
import { useCostume } from '@/hooks/useMascot'
import { cx } from '@/lib/cx'
import { progressService } from '@/services'
import { t } from '@/strings'
import styles from './CostumeReward.module.css'

/** Kostum yang baru didapat, dengan tombol pakai. */
export function CostumeUnlocked({ costume, special }: { costume: CostumeId; special: boolean }) {
  const worn = useCostume()
  const [busy, setBusy] = useState(false)
  const wearing = worn === costume
  return (
    <div className={cx(styles.unlocked, special && styles.special)}>
      <span className={cx(styles.frame, styles.frameLarge)}>
        <Cat costume={costume} animated={false} size={92} label="" />
      </span>
      <span className={styles.text}>
        <span className={styles.label}>
          {special ? t.costumeReward.stage : t.costumeReward.unit}
        </span>
        <span className={styles.name}>{t.costumes[costume].name}</span>
        <span className={styles.small}>{t.costumes[costume].line}</span>
      </span>
      <Button
        variant="secondary"
        className={styles.wear}
        disabled={wearing || busy}
        onClick={async () => {
          setBusy(true)
          await progressService.setCostume(costume)
          setBusy(false)
        }}
      >
        {wearing ? t.costumeReward.worn : t.costumeReward.wear}
      </Button>
    </div>
  )
}
