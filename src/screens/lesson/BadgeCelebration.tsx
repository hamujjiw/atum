import { useEffect, useState, type ReactNode } from 'react'
import { Button, Cat, Icon } from '@/components/ui'
import type { BadgeId } from '@/domain/progressModel'
import { useCueOnMount } from '@/hooks/useCue'
import { cx } from '@/lib/cx'
import { reducedMotion } from '@/lib/motion'
import { t } from '@/strings'
import { Banner } from './Summary'
import layout from './Lesson.module.css'
import styles from './BadgeCelebration.module.css'

/** Hanya membaca lencana baru dari hasil tersimpan, tidak memberi hadiah lagi. */
export function BadgeCelebration({
  badge,
  actions,
  final = true,
}: {
  badge: BadgeId
  actions: ReactNode
  /** Langkah terakhir ringkasan sesi (dipakai `Summary`); layar lencana mandiri selalu terakhir. */
  final?: boolean
}) {
  const [talking, setTalking] = useState(() => !reducedMotion())
  const reason = t.badges[badge].earned
  useCueOnMount('celebrate')
  useEffect(() => {
    const stop = window.setTimeout(
      () => setTalking(false),
      Math.max(1600, reason.split(/\s+/).length * 330),
    )
    return () => window.clearTimeout(stop)
  }, [reason])
  return (
    <main
      className={cx(layout.summary, layout.celebration)}
      data-badge-earned={badge}
      data-summary-step={`badge:${badge}`}
      data-summary-final={final}
    >
      <div className={cx(layout.summaryBody, layout.scoreBody, styles.body)}>
        <Banner celebrate milestone title={t.summary.badge} />
        <div className={styles.medal} aria-hidden="true">
          <Icon name="star" size={64} />
        </div>
        <h2 className={cx(layout.title, styles.name)}>{t.badges[badge].name}</h2>
        <div className={styles.guide}>
          <Cat mascot="atum" host mood="happy" talking={talking} size={100} label="" />
          <p>{reason}</p>
        </div>
      </div>
      <div className={layout.footer}>{actions}</div>
    </main>
  )
}

export function BadgeAwards({
  badges,
  onDone,
}: {
  badges: readonly BadgeId[]
  onDone: () => void
}) {
  const [index, setIndex] = useState(0)
  return (
    <BadgeCelebration
      key={badges[index]}
      badge={badges[index]!}
      final={index + 1 >= badges.length}
      actions={
        <Button
          block
          autoFocus
          onClick={() => (index + 1 < badges.length ? setIndex(index + 1) : onDone())}
        >
          {t.common.continue}
        </Button>
      }
    />
  )
}
