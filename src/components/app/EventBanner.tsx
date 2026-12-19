import { lazy, Suspense } from 'react'
import { useEventSheet } from '@/hooks/useEventSheet'
import styles from './App.module.css'

export type EventBannerVariant = 'home' | 'rail' | 'shop' | 'streak'

const LazyEventBannerInner = lazy(() =>
  import('./EventBannerInner').then((module) => ({ default: module.EventBannerInner })),
)

/** Pembungkus malas agar markup dan gaya banner event hanya dimuat selama masa event aktif. */
export function EventBanner({
  variant,
  className,
  onBeforeOpen,
}: {
  variant: EventBannerVariant
  className?: string
  onBeforeOpen?: () => void
}) {
  const ctx = useEventSheet()
  if (!ctx?.progress) return null
  const fallback =
    variant === 'home' ? <div className={styles.eventSlotHome} aria-hidden="true" /> : null
  return (
    <Suspense fallback={fallback}>
      <LazyEventBannerInner
        variant={variant}
        progress={ctx.progress}
        className={className}
        onOpen={() => {
          onBeforeOpen?.()
          ctx.openEvent()
        }}
      />
    </Suspense>
  )
}
