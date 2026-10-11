import { useState } from 'react'
import { Button, Cat, ProgressBar } from '@/components/ui'
import type { CostumeId } from '@/domain/costume'
import { useCostume } from '@/hooks/useMascot'
import { useStats } from '@/hooks/useStats'
import { cx } from '@/lib/cx'
import { progressService } from '@/services'
import { t } from '@/strings/id'
import styles from './CostumeReward.module.css'

/** Gambar kucing pengguna memakai kostum; siluet kalau kostumnya masih rahasia. */
export function CostumeFigure({
  costume,
  owned,
  size,
}: {
  costume: CostumeId
  owned: boolean
  size: number
}) {
  const { cat } = useStats()
  return (
    <span className={styles.figure} style={{ width: size }}>
      <Cat
        stage={cat.stage}
        costume={costume}
        animated={false}
        size={size}
        label=""
        className={cx(!owned && styles.silhouette)}
      />
      {!owned && (
        <span className={styles.secret} aria-hidden="true">
          ?
        </span>
      )}
    </span>
  )
}

/** Kartu kostum yang sedang dikumpulkan di tahap ini: rahasia dengan jumlah keping, atau sudah dimiliki. */
export function StageCostumeCard({
  costume,
  pieces,
  total,
  owned,
}: {
  costume: CostumeId
  pieces: number
  total: number
  owned: boolean
}) {
  return (
    <div className={styles.unitCard}>
      <span className={styles.frame}>
        <CostumeFigure costume={costume} owned={owned} size={68} />
      </span>
      <span className={styles.text}>
        <span className={styles.label}>{t.puzzle.reward}</span>
        <span className={styles.name}>{owned ? t.costumes[costume].name : t.puzzle.secret}</span>
        {owned ? (
          <span className={styles.small}>{t.puzzle.owned}</span>
        ) : (
          <>
            <ProgressBar
              value={pieces / total}
              label={t.puzzle.progress(pieces, total)}
              tone="gold"
              className={styles.bar}
            />
            <span className={styles.small}>{t.puzzle.progress(pieces, total)}</span>
          </>
        )}
      </span>
    </div>
  )
}

/** Kostum yang baru lengkap (misalnya setelah lulus tes lompat), dengan tombol pakai. */
export function CostumeUnlocked({ costume, special }: { costume: CostumeId; special: boolean }) {
  const worn = useCostume()
  const [busy, setBusy] = useState(false)
  const wearing = worn === costume
  return (
    <div className={cx(styles.unlocked, special && styles.special)}>
      <span className={cx(styles.frame, styles.frameLarge)}>
        <CostumeFigure costume={costume} owned size={92} />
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
