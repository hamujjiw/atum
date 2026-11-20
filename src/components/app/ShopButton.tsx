import { useEffect } from 'react'
import { Link } from 'react-router'
import { useKoban, useShopReady } from '@/hooks/useCloset'
import { useRewardHold } from '@/hooks/useRewardHold'
import { cx } from '@/lib/cx'
import { progressService } from '@/services'
import { formatNumber, t } from '@/strings'
import styles from './ShopButton.module.css'

/** Kedai kecil (T1 lembar gaya): atap genting biru, noren biru tiga lembar dengan titik putih, dan meja kayu. */
export function ShopIcon({ size = 26, className }: { size?: number; className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      width={size}
      height={size}
      aria-hidden="true"
      className={cx(styles.icon, className)}
    >
      <rect className={styles.wall} x="5.5" y="11" width="21" height="17" rx="3" />
      <path
        className={styles.roof}
        d="M3 12.5Q3 6 9 6H23Q29 6 29 12.5Q29 14 27.5 14H4.5Q3 14 3 12.5Z"
      />
      <path className={styles.noren} d="M7.5 14H24.5V20Q24.5 22 22.5 22H9.5Q7.5 22 7.5 20Z" />
      <path className={styles.split} d="M13.2 15V21M18.8 15V21" />
      <circle className={styles.dotMark} cx="16" cy="18" r="1.6" />
      <rect className={styles.desk} x="11" y="23.5" width="10" height="3" rx="1.5" />
    </svg>
  )
}

/**
 * Tombol Toko di bar statistik (HP) dan panel kanan (desktop): ikon kedai, angka koban, dan titik merah saat
 * koban pertama kali cukup untuk set termurah. Memantul sekali setelah hadiah yang terbang mendarat; angkanya menunggu koban yang terbang tiba.
 */
export function ShopButton({ className }: { className?: string }) {
  const koban = useKoban()
  const { ready, dot, nudged } = useShopReady()
  const hold = useRewardHold()
  const hopping = ready && !nudged && !hold.xp && !hold.streak && !hold.koban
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
      <span className={styles.amount} data-reward-target="koban">
        {formatNumber(Math.max(0, koban - hold.koban))}
      </span>
    </Link>
  )
}
