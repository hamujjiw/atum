import type { ReactNode } from 'react'
import { SeasonalBackdrop } from '@/components/app/SeasonalBackdrop'
import { IconButton } from '@/components/ui'
import { cx } from '@/lib/cx'
import { t } from '@/strings'
import styles from './FlowHero.module.css'

/** Langkah dari pilih bahasa sampai rute, dihitung satu bilah. */
export const FLOW_STEPS = 6

export function FlowProgress({ step, onBack }: { step: number; onBack: () => void }) {
  return (
    <div className={styles.top}>
      <IconButton
        icon="chevronLeft"
        label={t.common.back}
        className={styles.back}
        onClick={onBack}
      />
      <div className={styles.steps} role="img" aria-label={t.onboarding.step(step, FLOW_STEPS)}>
        {Array.from({ length: FLOW_STEPS }, (_, index) => (
          <span key={index} className={cx(index < step && styles.stepOn)} />
        ))}
      </div>
    </div>
  )
}

/** Kucing di latar musim yang menanyakan langkah ini lewat gelembungnya. */
export function FlowHero({
  step,
  onBack,
  title,
  note,
  noteLang,
  children,
}: {
  /** Tanpa langkah berarti layar lepas (pilih level), jadi tanpa bilah kemajuan. */
  step?: number
  onBack?: () => void
  title: string
  note?: string
  noteLang?: string
  children: ReactNode
}) {
  return (
    <div className={styles.hero}>
      <div className={styles.scene} aria-hidden="true">
        <SeasonalBackdrop variant="profile" />
      </div>
      {step && onBack && <FlowProgress step={step} onBack={onBack} />}
      <div key={title} className={styles.bubble}>
        <h1 id="judul-langkah" className={styles.title}>
          {title}
        </h1>
        {note && (
          <p className={styles.note} lang={noteLang}>
            {note}
          </p>
        )}
      </div>
      <div className={styles.cat}>{children}</div>
    </div>
  )
}
