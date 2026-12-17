import {
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from 'react'
import { Paw } from '@/components/ui'
import { useCountUp } from '@/hooks/useCountUp'
import { setRewardHold } from '@/hooks/useRewardHold'
import { useRewardPresentation } from '@/hooks/useRewardPresentation'
import { audioService } from '@/services'
import { reducedMotion } from '@/lib/motion'
import { t } from '@/strings'
import { KobanIcon } from './KobanIcon'
import { XpIcon } from './StatsBar'
import styles from './RewardFly.module.css'
import { cssRect, viewportHeight, viewportWidth } from '@/lib/zoom'

export interface Reward {
  kind: 'xp' | 'streak' | 'koban'
  amount: number
}

const FLY_AT = 1100
const FLY_MS = 420
const FLOAT_MS = 1000
/** Jarak lencana dari bawah penghitung, dan jarak minimal dari tepi layar. */
const BELOW = 64
const EDGE = 64

/** Bintang bergerigi di belakang hadiah. */
const STAR = Array.from({ length: 32 }, (_, index) => {
  const angle = (Math.PI * 2 * index) / 32
  const radius = index % 2 ? 98 : 128
  return `${(130 + radius * Math.cos(angle)).toFixed(1)},${(130 + radius * Math.sin(angle)).toFixed(1)}`
}).join(' ')

const CONFETTI = Array.from({ length: 12 }, (_, index) => {
  const angle = (Math.PI * 2 * index) / 12 + 0.2
  const distance = 64 + (index % 3) * 20
  return {
    '--x': `${Math.round(Math.cos(angle) * distance)}px`,
    '--y': `${Math.round(Math.sin(angle) * distance)}px`,
    '--r': `${index % 2 ? 420 : -380}deg`,
  } as CSSProperties
})

const holdOf = (rewards: Reward[]) => ({
  xp: rewards.filter((reward) => reward.kind === 'xp').reduce((sum, r) => sum + r.amount, 0),
  streak: rewards.filter((reward) => reward.kind === 'streak').length,
  koban: rewards.filter((reward) => reward.kind === 'koban').reduce((sum, r) => sum + r.amount, 0),
})

/** Penghitung yang sedang terlihat di bar atas. */
function counterOf(kind: Reward['kind']): HTMLElement | null {
  const all = document.querySelectorAll<HTMLElement>(`[data-reward-target="${kind}"]`)
  return [...all].find((element) => element.getClientRects().length > 0) ?? null
}

interface Landing {
  key: number
  kind: Reward['kind']
  amount: number
  x: number
  y: number
}

/** Tempat lencana meletup: tepat di bawah penghitungnya, supaya lompatannya pendek. */
function spotOf(kind: Reward['kind']): CSSProperties {
  const counter = counterOf(kind)
  if (!counter) return { left: '50%', top: 140 }
  const rect = cssRect(counter)
  const x = rect.left + rect.width / 2
  return {
    left: Math.min(Math.max(x, EDGE), viewportWidth() - EDGE),
    top: Math.min(Math.max(rect.bottom + BELOW, EDGE), viewportHeight() - EDGE),
  }
}

function RewardStep({
  reward,
  onLanded,
}: {
  reward: Reward
  onLanded: (at: { x: number; y: number } | null) => void
}) {
  const flyer = useRef<HTMLDivElement>(null)
  const lift = useRef<HTMLDivElement>(null)
  const trail = useRef<HTMLSpanElement[]>([])
  const [flying, setFlying] = useState(false)
  const [spot] = useState(() => spotOf(reward.kind))
  const shown = useCountUp(reward.amount, 220, reward.kind === 'streak' ? 220 : 500)

  useLayoutEffect(() => {
    let cancelled = false
    const animations: Animation[] = []
    const timer = window.setTimeout(() => {
      const target = counterOf(reward.kind)
      if (!target || !flyer.current || !lift.current) {
        onLanded(null)
        return
      }
      const box = cssRect(flyer.current)
      const to = cssRect(target)
      const x = to.left + to.width / 2
      const y = to.top + to.height / 2
      const dx = x - (box.left + box.width / 2)
      const dy = y - (box.top + box.height / 2)
      setFlying(true)
      // Lompatan pendek ke ikon penghitung: sedikit turun dulu, lalu naik sambil mengecil masuk ke ikon.
      animations.push(
        flyer.current.animate(
          [
            { transform: 'translateX(0) scale(1)' },
            { transform: `translateX(${dx}px) scale(0.25)` },
          ],
          { duration: FLY_MS, easing: 'cubic-bezier(0.5, 0, 0.75, 0)', fill: 'forwards' },
        ),
      )
      const flight = lift.current.animate(
        [
          { transform: 'translateY(0)' },
          { transform: 'translateY(10px)', offset: 0.25 },
          { transform: `translateY(${dy}px)` },
        ],
        { duration: FLY_MS, easing: 'cubic-bezier(0.4, 0, 0.6, 1)', fill: 'forwards' },
      )
      animations.push(flight)
      flight.finished
        .then(() => {
          if (cancelled) return
          target.animate(
            [
              { transform: 'scale(1)' },
              { transform: 'scale(1.45)', offset: 0.4 },
              { transform: 'scale(1)' },
            ],
            { duration: 520, easing: 'cubic-bezier(0.34, 1.6, 0.64, 1)' },
          )
          onLanded({ x, y })
        })
        .catch(() => {})
      trail.current.forEach((spark, index) =>
        animations.push(
          spark.animate(
            [
              { transform: 'translate(0, 0) scale(0.8)', opacity: 0 },
              { opacity: 1, offset: 0.3 },
              { transform: `translate(${dx}px, ${dy}px) scale(0.2)`, opacity: 0 },
            ],
            {
              duration: FLY_MS,
              delay: 40 + index * 45,
              easing: 'cubic-bezier(0.5, 0, 0.75, 0)',
              fill: 'both',
            },
          ),
        ),
      )
    }, FLY_AT)
    return () => {
      cancelled = true
      window.clearTimeout(timer)
      animations.forEach((animation) => animation.cancel())
    }
    // Urutan gerak dimulai sekali saat hadiah muncul.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div
      className={styles.center}
      data-kind={reward.kind}
      data-flying={flying || undefined}
      style={spot}
    >
      <svg className={styles.burst} viewBox="0 0 260 260" aria-hidden="true">
        <polygon points={STAR} />
      </svg>
      <span className={styles.shock} aria-hidden="true" />
      {CONFETTI.map((style, index) => (
        <span key={index} className={styles.confetti} style={style} aria-hidden="true" />
      ))}
      {[0, 1, 2].map((index) => (
        <span
          key={index}
          ref={(element) => {
            if (element) trail.current[index] = element
          }}
          className={styles.trail}
          aria-hidden="true"
        />
      ))}
      <div ref={flyer} className={styles.flyer}>
        <div ref={lift}>
          <div className={styles.badge} aria-hidden="true">
            {reward.kind === 'xp' ? (
              <XpIcon />
            ) : reward.kind === 'koban' ? (
              <KobanIcon size={26} />
            ) : (
              <Paw size={24} />
            )}
            <b>+{shown}</b>
            <small>
              {reward.kind === 'xp'
                ? t.reward.xpUnit
                : reward.kind === 'koban'
                  ? t.reward.kobanUnit
                  : t.reward.streakUnit}
            </small>
          </div>
        </div>
      </div>
    </div>
  )
}

/**
 * Hadiah setelah sesi: lencana kecil meletup tepat di bawah penghitungnya di bar atas, angkanya
 * menghitung naik, lalu melompat masuk ke ikon penghitung yang membesar sebentar dan baru bertambah saat
 * hadiah tiba. Streak yang bertambah tampil lebih dulu, lalu XP, lalu koban.
 */
export function RewardFly({
  rewards,
  streak,
  onDone,
}: {
  rewards: Reward[]
  streak?: number
  onDone: () => void
}) {
  const [reduced] = useState(reducedMotion)
  const finish = useEffectEvent(onDone)
  useRewardPresentation(rewards.length > 0 && !reduced, onDone)
  const [index, setIndex] = useState(0)
  const [landings, setLandings] = useState<Landing[]>([])
  const timers = useRef(new Set<number>())
  // Hadiah pertama menunggu penghitungnya tampil (panel kanan desktop bisa muncul sesudah peta).
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (reduced) finish()
  }, [reduced])

  useEffect(() => {
    if (reduced) return
    let frame = 0
    let tries = 0
    const wait = () => {
      tries += 1
      if (!rewards[0] || counterOf(rewards[0].kind) || tries > 60) setReady(true)
      else frame = requestAnimationFrame(wait)
    }
    frame = requestAnimationFrame(wait)
    return () => cancelAnimationFrame(frame)
  }, [rewards, reduced])

  useLayoutEffect(() => {
    if (reduced) return
    const pending = timers.current
    setRewardHold(holdOf(rewards))
    return () => {
      pending.forEach((timer) => window.clearTimeout(timer))
      pending.clear()
      setRewardHold({ xp: 0, streak: 0, koban: 0 })
    }
  }, [rewards, reduced])

  if (reduced) return null

  const reward = rewards[index]
  const landed = (at: { x: number; y: number } | null) => {
    if (!reward) return
    setRewardHold(holdOf(rewards.slice(index + 1)))
    if (at) {
      audioService.cue('correct')
      const landing = { key: Date.now(), kind: reward.kind, amount: reward.amount, ...at }
      setLandings((list) => [...list, landing])
      const timer = window.setTimeout(() => {
        timers.current.delete(timer)
        setLandings((list) => list.filter((item) => item.key !== landing.key))
      }, FLOAT_MS)
      timers.current.add(timer)
    }
    if (index + 1 < rewards.length) setIndex(index + 1)
    else timers.current.add(window.setTimeout(onDone, FLOAT_MS))
  }

  const total = holdOf(rewards)
  return (
    <div className={styles.overlay} data-reward-fly>
      <span className="sr-only" role="status">
        {t.reward.announce(total.xp, total.streak > 0 ? streak : undefined, total.koban)}
      </span>
      {ready && reward && <RewardStep key={index} reward={reward} onLanded={landed} />}
      {landings.map((landing) => (
        <span
          key={landing.key}
          className={styles.landing}
          data-kind={landing.kind}
          style={{ left: landing.x, top: landing.y }}
          aria-hidden="true"
        >
          <span className={styles.ring} />
          <span className={styles.plus}>
            +{landing.amount}
            {landing.kind === 'xp' ? ` ${t.reward.xpUnit}` : ''}
            {landing.kind === 'koban' ? ` ${t.reward.kobanUnit}` : ''}
          </span>
        </span>
      ))}
    </div>
  )
}
