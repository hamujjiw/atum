import { useEffect, useRef, useState } from 'react'
import { useDailyCap } from '@/hooks/useAccess'
import { useKoban } from '@/hooks/useCloset'
import { useRewardPresentation } from '@/hooks/useRewardPresentation'
import { Icon } from '@/components/ui/Icon'
import { cx } from '@/lib/cx'
import { reducedMotion } from '@/lib/motion'
import { t } from '@/strings'
import { KobanIcon } from './KobanIcon'
import styles from './KobanDaily.module.css'
import { cssRect } from '@/lib/zoom'

/** Awal penerbangan koban, setelah koban besar mengecil (ms). */
const FLY_AT = 1750
const FLY_AT_COMPACT = 1300
const STAGGER = 70
const FLIGHT = 320
const STEP = 200
const MAX_FLIGHTS = 6

interface KobanDailyProps {
  /** Koban yang didapat sesi ini, setelah dipotong jatah harian. */
  gained: number
  /** Total koban hari ini setelah sesi ini, semua sumber. */
  today: number
  before: number
  /** Ada koban harian yang terpotong batas. */
  capped: boolean
  /** Ukuran kecil untuk layar ringkasan yang isinya lebih banyak. */
  compact?: boolean
  /** Ringkasan hadiah: rincian bonus satu baris dengan jumlah, bukan kalimat tambahan. */
  inline?: boolean
  /** Perayaan di layar sendiri: koban tetap besar, berputar pelan, dan berkilau saat masuk dompet. */
  alive?: boolean
  /** Baris diam tanpa koban besar dan tanpa gerak, kalau animasinya sudah tampil di layar sebelumnya. */
  still?: boolean
  /** Satu baris hasil: jumlah hadiah, sumber pencapaian, dan hitungan harian; rincian tetap di langkah hadiah. */
  receipt?: boolean
}

/**
 * Koban di layar jari paw selesai: koban besar berputar, "+N koban" muncul, lalu koban mengecil dan terbang satu per
 * satu ke ikon di ujung bilah harian; tiap koban tiba, ikon berdenyut, bilah dan angka naik satu. Kalau jatah penuh,
 * kalimat penuh tampil sesudahnya. Dengan gerak dikurangi langsung keadaan akhir.
 */
export function KobanDaily({
  gained,
  today,
  before,
  capped,
  compact = false,
  inline = false,
  alive = false,
  still: quiet = false,
  receipt = false,
}: KobanDailyProps) {
  useRewardPresentation()
  // `today` hanya menghitung koban harian; koban pencapaian (ujian, surat, cerita) tidak mengisi bilah.
  const daily = today - before
  const achievement = gained - daily
  const showDaily = !inline || daily > 0 || capped
  const showWallet = !showDaily && alive && !quiet && achievement > 0 && gained > 0
  const currentBalance = useKoban()
  const cap = useDailyCap()
  const [walletAfter] = useState(() => Math.max(currentBalance, gained))
  const walletBefore = Math.max(0, walletAfter - achievement)
  const [still] = useState(() => quiet || receipt || reducedMotion())
  const [count, setCount] = useState(still ? today : before)
  const [walletCount, setWalletCount] = useState(still ? walletAfter : walletBefore)
  const [showFull, setShowFull] = useState(still)
  const coin = useRef<HTMLDivElement>(null)
  const icon = useRef<HTMLSpanElement>(null)
  const glint = useRef<HTMLSpanElement>(null)
  const flyers = useRef<(HTMLSpanElement | null)[]>([])
  const flightAmount = daily > 0 ? daily : showWallet ? achievement : 0
  const flights = Math.min(flightAmount, MAX_FLIGHTS)

  useEffect(() => {
    if (still) return
    const timers: number[] = []
    const animations: Animation[] = []
    if (flights === 0) {
      timers.push(window.setTimeout(() => setShowFull(true), 350))
    } else {
      timers.push(
        window.setTimeout(
          () => {
            const from = coin.current && cssRect(coin.current)
            const to = icon.current && cssRect(icon.current)
            if (!from || !to) {
              if (daily > 0) setCount(today)
              if (showWallet) setWalletCount(walletAfter)
              setShowFull(true)
              return
            }
            // Semua posisi dibaca dulu, baru gerak dipasang, supaya tata letak tidak dihitung ulang per koin.
            const starts = flyers.current
              .slice(0, flights)
              .map((el) => (el ? { el, own: cssRect(el) } : null))
            for (let i = 0; i < flights; i += 1) {
              const start = starts[i]
              if (!start) continue
              const { el, own } = start
              const dx = to.left + to.width / 2 - (own.left + own.width / 2)
              const dy = to.top + to.height / 2 - (own.top + own.height / 2)
              const side = (i % 2 ? 1 : -1) * (14 + i * 4)
              const flight = el.animate(
                [
                  { transform: 'translate(0, 0) scale(1.3)', opacity: 0 },
                  {
                    transform: `translate(${dx * 0.45 + side}px, ${dy * 0.3 - 18}px) scale(1.1)`,
                    opacity: 1,
                    offset: 0.35,
                  },
                  { transform: `translate(${dx}px, ${dy}px) scale(0.8)`, opacity: 1 },
                ],
                {
                  duration: FLIGHT,
                  delay: i * STAGGER,
                  easing: 'cubic-bezier(0.45, 0, 0.55, 1)',
                  fill: 'both',
                },
              )
              animations.push(flight)
              if (alive && el.firstElementChild) {
                animations.push(
                  el.firstElementChild.animate(
                    [
                      { transform: 'rotateY(0deg)' },
                      { transform: 'rotateY(220deg)', offset: 0.65 },
                      { transform: 'rotateY(360deg)' },
                    ],
                    { duration: FLIGHT, delay: i * STAGGER, easing: 'linear', fill: 'both' },
                  ),
                )
              }
              flight.onfinish = () => {
                el.style.visibility = 'hidden'
                if (daily > 0) setCount(before + Math.round(((i + 1) / flights) * daily))
                else if (showWallet)
                  setWalletCount(walletBefore + Math.round(((i + 1) / flights) * achievement))
                animations.push(
                  icon.current!.animate(
                    [
                      { transform: 'scale(1)' },
                      { transform: 'scale(1.3)' },
                      { transform: 'scale(1)' },
                    ],
                    { duration: STEP, easing: 'cubic-bezier(0.34, 1.4, 0.64, 1)' },
                  ),
                )
                if (alive && glint.current)
                  animations.push(
                    glint.current.animate(
                      [
                        { opacity: 0, transform: 'scale(.4) rotate(-20deg)' },
                        { opacity: 1, transform: 'scale(1.2) rotate(10deg)', offset: 0.3 },
                        { opacity: 0, transform: 'scale(.7) rotate(25deg)' },
                      ],
                      { duration: 360, easing: 'ease-out' },
                    ),
                  )
                if (i === flights - 1)
                  timers.push(window.setTimeout(() => setShowFull(true), 50 + STEP))
              }
            }
          },
          compact ? FLY_AT_COMPACT : FLY_AT,
        ),
      )
    }
    return () => {
      timers.forEach((timer) => window.clearTimeout(timer))
      animations.forEach((animation) => animation.cancel())
    }
    // Rangkaian gerak berjalan sekali saat layar tampil.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const full = gained === 0
  if (receipt)
    return (
      <p className={styles.receipt} data-koban-receipt>
        {[
          gained > 0
            ? achievement === gained
              ? t.koban.achievement(achievement)
              : t.koban.gain(gained)
            : undefined,
          achievement > 0 && daily > 0 ? t.koban.bonus(achievement) : undefined,
          t.koban.today(today, cap),
        ]
          .filter(Boolean)
          .join(', ')}
      </p>
    )
  return (
    <div
      className={cx(
        styles.root,
        full && styles.calm,
        compact && styles.compact,
        inline && styles.inline,
        alive && styles.alive,
        showWallet && styles.walletMode,
        quiet && styles.quiet,
      )}
      data-state={full ? 'full' : 'gain'}
      data-koban-anim={quiet ? 'still' : 'play'}
    >
      <div className={styles.head}>
        {!quiet && (
          <div className={styles.coinbox} aria-hidden="true">
            <div className={styles.coin} ref={coin}>
              <div className={styles.spin}>
                <KobanIcon size={compact ? 80 : alive ? 100 : 150} shimmer={alive && !still} />
              </div>
            </div>
          </div>
        )}
        {!full && (
          <div className={styles.earnings}>
            {showWallet && <span className={styles.achievementTag}>{t.koban.achievementTag}</span>}
            <p className={styles.gain}>{t.koban.gain(gained)}</p>
            {achievement > 0 && (!inline || daily > 0) && (
              <p className={cx(styles.text, styles.achievement)}>
                <span aria-label={t.koban.achievement(achievement)}>
                  {inline ? t.koban.bonus(achievement) : t.koban.achievement(achievement)}
                </span>
              </p>
            )}
          </div>
        )}
      </div>
      {showDaily && (
        <div className={styles.daily} data-koban-daily={still || daily === 0 ? 'still' : 'play'}>
          <span className={styles.icon} ref={icon} aria-hidden="true">
            {alive ? <Icon name="wallet" size={28} /> : <KobanIcon size={25} />}
            {alive && (
              <span className={styles.landingGlint} ref={glint}>
                <Icon name="star" size={18} />
              </span>
            )}
          </span>
          <span className={styles.bar} aria-hidden="true">
            <i style={{ width: `${Math.min(1, count / cap) * 100}%` }} />
          </span>
          <span className={styles.text}>{t.koban.today(count, cap)}</span>
        </div>
      )}
      {showWallet && (
        <div className={styles.wallet} data-koban-wallet={still ? 'still' : 'play'}>
          <span className={styles.icon} ref={icon} aria-hidden="true">
            <Icon name="wallet" size={24} />
            <span className={styles.landingGlint} ref={glint}>
              <Icon name="star" size={18} />
            </span>
          </span>
          <span className={styles.walletAmount}>{t.koban.amount(walletCount)}</span>
        </div>
      )}
      <div className={styles.fullWrap} aria-live="polite">
        {capped && showFull && (
          <p className={styles.full}>
            <strong>{t.koban.fullHead}</strong>
            <span>{t.koban.full}</span>
          </p>
        )}
      </div>
      {Array.from({ length: quiet ? 0 : flights }, (_, i) => (
        <span
          key={i}
          className={styles.flyer}
          ref={(el) => {
            flyers.current[i] = el
          }}
          aria-hidden="true"
        >
          <KobanIcon size={27} />
        </span>
      ))}
    </div>
  )
}
