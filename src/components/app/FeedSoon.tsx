import type { ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { Button, Cat, Icon } from '@/components/ui'
import { prefetchSupportMilestone } from '@/hooks/useSupportMilestone'
import { cx } from '@/lib/cx'
import { t } from '@/strings'
import styles from './FeedSoon.module.css'

const MEDALLION_CLASS = {
  lg: styles.medallionLg,
  md: styles.medallionMd,
  sm: styles.medallionSm,
  xs: styles.medallionXs,
} as const

type MedallionSize = keyof typeof MEDALLION_CLASS

function SleepMedallion({ size, animated = true }: { size: MedallionSize; animated?: boolean }) {
  return (
    <div className={cx(styles.medallion, MEDALLION_CLASS[size])} aria-hidden="true">
      <Cat
        mascot="atum"
        mood="sleep"
        wear={null}
        look={null}
        size={size === 'xs' ? '112%' : '108%'}
        animated={animated}
        label=""
        className={styles.mascot}
      />
    </div>
  )
}

function FeedButton({ className }: { className?: string }) {
  const navigate = useNavigate()
  return (
    <Button
      variant="primary"
      block
      icon={<Icon name="heart" size={20} />}
      className={cx(styles.cta, className)}
      onPointerEnter={() => prefetchSupportMilestone()}
      onFocus={() => prefetchSupportMilestone()}
      onClick={() => navigate('/feed-atum', { state: { fromPreview: true } })}
    >
      {t.feed.title}
    </Button>
  )
}

interface FeedSoonProps {
  text?: string
  variant?: 'stub' | 'banner'
  className?: string
}

/** Ajakan Feed Atum di bagian yang masih "segera hadir". Sukarela, tanpa hadiah (Keputusan bagian Feed Atum). */
export function FeedSoon({ text = t.feed.soonInvite, variant = 'stub', className }: FeedSoonProps) {
  if (variant === 'banner') {
    return (
      <section className={cx(styles.banner, className)} aria-label={t.feed.title}>
        <div className={styles.bannerBody}>
          <SleepMedallion size="xs" animated={false} />
          <div className={styles.bannerCopy}>
            <p className={styles.bannerText}>{text}</p>
            <p className={styles.note}>{t.feed.optional}</p>
          </div>
        </div>
        <div className={styles.bannerCta}>
          <FeedButton className={styles.bannerButton} />
        </div>
      </section>
    )
  }
  return (
    <div className={cx(styles.stub, className)}>
      <p className={styles.stubText}>{text}</p>
      <FeedButton />
      <p className={styles.note}>{t.feed.optional}</p>
    </div>
  )
}

interface FeedSoonCardProps {
  /** Judul status di bawah Atum tidur; dirender sebagai `<p>` (bukan `<h2>`) agar hierarki heading tetap rapi. */
  title: ReactNode
  text?: string
  band?: {
    label: string
    badge: string
  }
  size?: 'lg' | 'md' | 'sm'
  /** Mode bersarang di dalam kartu lain: tanpa bayangan tepi bawah dan lekukan mengikuti warna permukaan induk. */
  nested?: boolean
  as?: 'section' | 'div'
  'aria-label'?: string
  className?: string
}

/** Kartu stasiun matte dengan satu Atum tidur di medalion krem dan potongan tiket Feed Atum. */
export function FeedSoonCard({
  title,
  text = t.feed.soonInvite,
  band,
  size = 'lg',
  nested = false,
  as: Tag = 'section',
  'aria-label': ariaLabel,
  className,
}: FeedSoonCardProps) {
  return (
    <Tag className={cx(styles.card, nested && styles.nested, className)} aria-label={ariaLabel}>
      {band && (
        <div className={styles.band}>
          <span className={styles.route}>
            <span className={styles.routeDots} aria-hidden="true">
              <span className={cx(styles.routeDot, styles.routeDotMain)} />
              <span className={styles.routeDot} />
              <span className={styles.routeDot} />
            </span>
            <Icon name="lock" size={14} className={styles.routeLock} />
            <span>{band.label}</span>
          </span>
          <span className={styles.badge}>{band.badge}</span>
        </div>
      )}
      <div className={cx(styles.hero, nested && styles.heroCompact)}>
        <SleepMedallion size={size} />
        <p className={cx(styles.title, nested && styles.titleCompact)}>{title}</p>
      </div>
      <div className={styles.perf} aria-hidden="true" />
      <FeedSoon text={text} />
    </Tag>
  )
}
