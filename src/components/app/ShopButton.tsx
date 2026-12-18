import { useEffect } from 'react'
import { Link } from 'react-router'
import { Icon } from '@/components/ui/Icon'
import { useKoban, useShopReady } from '@/hooks/useCloset'
import { useRewardHold } from '@/hooks/useRewardHold'
import { useRewardPresentation } from '@/hooks/useRewardPresentation'
import { cx } from '@/lib/cx'
import { reducedMotion } from '@/lib/motion'
import { progressService } from '@/services'
import { formatCompactNumber, t } from '@/strings'
import { KobanIcon } from './KobanIcon'
import styles from './ShopButton.module.css'

/** Kedai bernoren, mengikuti gambar ikon isi dua lapis yang lain. */
export function ShopIcon({ size = 26, className }: { size?: number; className?: string }) {
  return <Icon name="shop" size={size} className={cx(styles.icon, className)} />
}

/**
 * Tombol Toko di bar statistik (HP) dan panel kanan (desktop): ikon kedai, angka koban, dan titik merah saat
 * koban pertama kali cukup untuk set termurah. Memantul sekali setelah hadiah yang terbang mendarat; angkanya menunggu koban yang terbang tiba.
 */
export function ShopButton({ className }: { className?: string }) {
  const koban = useKoban()
  const { ready, dot, nudged } = useShopReady()
  const hold = useRewardHold()
  const shownKoban = Math.max(0, koban - hold.koban)
  const hopping = ready && !nudged && !hold.xp && !hold.streak && !hold.koban
  useRewardPresentation(hopping && !reducedMotion())
  // Pantulan berlangsung sekitar 700 ms; sesudahnya ikon ditandai sudah memantul supaya tidak diulang.
  useEffect(() => {
    if (!hopping) return
    const timer = window.setTimeout(() => void progressService.markShopNudged(), 900)
    return () => window.clearTimeout(timer)
  }, [hopping])
  return (
    <Link
      to="/lemari?tab=toko"
      data-tour="shop"
      className={cx(styles.shop, className)}
      aria-label={t.shopButton.label(shownKoban) + (dot ? t.shopButton.ready : '')}
    >
      <span
        className={cx(styles.iconWrap, hopping && styles.hop)}
        data-shop-hop={hopping || undefined}
      >
        <ShopIcon />
        {dot && <span className={styles.dot} aria-hidden="true" />}
      </span>
      <span className={styles.amount} data-reward-target="koban" title={t.koban.amount(shownKoban)}>
        <KobanIcon size={16} />
        <span>{formatCompactNumber(shownKoban)}</span>
      </span>
    </Link>
  )
}
