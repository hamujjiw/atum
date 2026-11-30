import { useEffect, useState, type CSSProperties } from 'react'
import { Button, Cat, Icon, Jp } from '@/components/ui'
import { cx } from '@/lib/cx'
import { reducedMotion } from '@/lib/motion'
import { t } from '@/strings'
import styles from './MarkerScene.module.css'
import player from './Player.module.css'

interface MarkerSceneProps {
  kind: 'bare' | 'retry'
  retries: number
  onContinue: () => void
}

/** Kucing mendarat dulu, lalu gelembung muncul dan teksnya diketik huruf demi huruf. */
const TYPE_START_MS = 900
const TYPE_STEP_MS = 34
const PUFFS = [-1, 0, 1]

/**
 * Layar penanda sebelum bagian tanpa bantuan dan sebelum soal yang diulang: kucing melompat masuk dari
 * bawah, mendarat sambil menerbangkan debu, lalu bicara dengan teks yang muncul huruf demi huruf sementara
 * mulutnya bergerak. Selesai bicara, kucingnya bersorak.
 */
export function MarkerScene({ kind, retries, onContinue }: MarkerSceneProps) {
  const title = kind === 'bare' ? t.lesson.bareTitle : t.feedback.retryMarker
  const body = kind === 'bare' ? t.lesson.bareBody : t.feedback.retryBody
  const [still] = useState(reducedMotion)
  const [typed, setTyped] = useState(still ? title.length : 0)
  const done = typed >= title.length

  useEffect(() => {
    if (still) return
    let timer = window.setTimeout(function tick() {
      setTyped((count) => {
        if (count + 1 < title.length) timer = window.setTimeout(tick, TYPE_STEP_MS)
        return count + 1
      })
    }, TYPE_START_MS)
    return () => window.clearTimeout(timer)
  }, [still, title])

  return (
    <>
      <div className={cx(styles.stage, player.marker)} data-done={done || undefined}>
        <span className={styles.chip}>
          <Icon name={kind === 'bare' ? 'bulb' : 'review'} size={18} />
          {kind === 'bare' ? t.lesson.bareChip : t.feedback.retryCount(retries)}
        </span>
        <div className={styles.bubble}>
          <Jp className={styles.bubbleJp}>
            {kind === 'bare' ? t.lesson.bareJp : t.lesson.retryJp}
          </Jp>
          <h1 className={styles.title} aria-label={title}>
            <span aria-hidden="true">
              {title.slice(0, typed)}
              {!done && <span className={styles.caret} />}
              {/* Sisa teks tetap ikut ditata (tak terlihat), supaya gelembung tidak melebar saat mengetik. */}
              <span className={styles.untyped}>{title.slice(typed)}</span>
            </span>
          </h1>
        </div>
        <div className={styles.catArea}>
          <span className={styles.rays} aria-hidden="true" />
          <span className={styles.shadow} aria-hidden="true" />
          {PUFFS.map((side) => (
            <span
              key={side}
              className={styles.puff}
              style={{ '--side': side } as CSSProperties}
              aria-hidden="true"
            />
          ))}
          <div className={styles.jumpX}>
            <div className={styles.jumpY}>
              <div className={styles.land}>
                <Cat
                  mood={done ? 'cheer' : 'idle'}
                  talking={!done && typed > 0}
                  size="100%"
                  label=""
                />
              </div>
            </div>
          </div>
        </div>
        <p className={styles.body}>{body}</p>
      </div>
      <div className={player.dock}>
        <div className={player.foot}>
          <Button block onClick={onContinue} autoFocus>
            {t.common.continue}
          </Button>
        </div>
      </div>
    </>
  )
}
