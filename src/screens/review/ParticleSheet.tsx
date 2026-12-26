import { BottomSheet, Button, Jp } from '@/components/ui'
import { localeService } from '@/services/local/localeService'
import { t } from '@/strings'
import { ALL_PARTICLES, PARTICLES } from './particles'
import styles from './ParticleSheet.module.css'

/** Pilih satu partikel atau campuran; hanya partikel yang sudah dipelajari yang tampil. */
export function ParticleSheet({
  open,
  ready,
  onPick,
  onClose,
}: {
  open: boolean
  ready: readonly string[]
  onPick: (particle: string) => void
  onClose: () => void
}) {
  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title={t.patterns.particlesTitle}
      footer={
        <Button block onClick={() => onPick(ALL_PARTICLES)}>
          {t.patterns.particlesAll}
        </Button>
      }
    >
      <div className={styles.grid}>
        {PARTICLES.filter(({ jp }) => ready.includes(jp)).map(({ jp, use }) => (
          <button key={jp} type="button" className={styles.cell} onClick={() => onPick(jp)}>
            <Jp className={styles.jp}>{jp}</Jp>
            <span className={styles.use}>{use[localeService.locale]}</span>
          </button>
        ))}
      </div>
    </BottomSheet>
  )
}
