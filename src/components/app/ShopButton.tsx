import { useEffect } from 'react'
import { Link } from 'react-router'
import { useKoban, useShopReady } from '@/hooks/useCloset'
import { useRewardHold } from '@/hooks/useRewardHold'
import { cx } from '@/lib/cx'
import { progressService } from '@/services'
import { formatNumber, t } from '@/strings'
import styles from './ShopButton.module.css'

/** Kedai kecil dengan noren: atap membulat, noren tiga lembar bertitik, dan meja kayu. */
export function ShopIcon({ size = 26, className }: { size?: number; className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      width={size}
      height={size}
      aria-hidden="true"
      className={cx(styles.icon, className)}
    >
      <path className={styles.roof} d="M3.5 13.5C3.5 8 8 5 16 5s12.5 3 12.5 8.5z" />
      <path
        className={styles.noren}
        d="M6 13.5h6.6v8.4Q9.3 23.6 6 21.9zM12.6 13.5h6.8v9.6q-3.4 1.3-6.8 0zM19.4 13.5H26v8.4q-3.3 1.7-6.6 0z"
      />
      <circle className={styles.dotMark} cx="9.3" cy="17.4" r="1.2" />
      <circle className={styles.dotMark} cx="16" cy="18" r="1.2" />
      <circle className={styles.dotMark} cx="22.7" cy="17.4" r="1.2" />
      <path
        className={styles.desk}
        d="M4.5 25.5h23v2.4a1.6 1.6 0 0 1-1.6 1.6H6.1a1.6 1.6 0 0 1-1.6-1.6z"
      />
    </svg>
  )
}

/**
 * Tombol Toko di bar statistik (HP) dan panel kanan (desktop): ikon kedai, angka koban, dan titik merah saat
 * koban pertama kali cukup untuk set termurah. Memantul sekali setelah hadiah XP yang terbang mendarat.
 */
export function ShopButton({ className }: { className?: string }) {
  const koban = useKoban()
  const { ready, dot, nudged } = useShopReady()
  const hold = useRewardHold()
  const hopping = ready && !nudged && !hold.xp && !hold.streak
  // Pantulan berlangsung sekitar 700 ms; sesudahnya ikon ditandai sudah memantul supaya tidak diulang.
  useEffect(() => {
    if (!hopping) return
    const timer = window.setTimeout(() => void progressService.markShopNudged(), 900)
    return () => window.clearTimeout(timer)
  }, [hopping])
  return (
    <Link
      to="/lemari?tab=toko"
      className={cx(styles.shop, className)}
      aria-label={t.shopButton.label(koban) + (dot ? t.shopButton.ready : '')}
    >
      <span className={cx(styles.iconWrap, hopping && styles.hop)}>
        <ShopIcon />
        {dot && <span className={styles.dot} aria-hidden="true" />}
      </span>
      <span className={styles.amount}>{formatNumber(koban)}</span>
    </Link>
  )
}
