import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Link, useNavigate } from 'react-router'
import { BottomSheet, Button, Cat, Icon, Jp, Paw } from '@/components/ui'
import { DemoPresets } from '@/demo/DemoPresets'
import { demoEnabled } from '@/demo/applyPreset'
import { MASCOTS, type MascotId } from '@/domain/mascot'
import { cx } from '@/lib/cx'
import { delay, reducedMotion } from '@/lib/motion'
import { authService } from '@/services'
import { t } from '@/strings/id'
import styles from './Welcome.module.css'

/** Jejak kaki dari bawah kanan menuju paw logo, relatif terhadap tengah paw (px). */
const TRAIL = [
  { x: 186, y: 404 },
  { x: 192, y: 332 },
  { x: 150, y: 272 },
  { x: 150, y: 200 },
  { x: 102, y: 146 },
  { x: 74, y: 82 },
]

const LEAVE_MS = 620

function trailStyle(index: number): CSSProperties {
  const step = TRAIL[index]!
  const next = TRAIL[index + 1] ?? { x: 0, y: 0 }
  const angle = (Math.atan2(next.y - step.y, next.x - step.x) * 180) / Math.PI + 90
  const side = index % 2 === 0 ? 10 : -10
  const rad = (angle * Math.PI) / 180
  return {
    left: step.x + side * Math.cos(rad),
    top: step.y + side * Math.sin(rad),
    '--angle': `${angle}deg`,
    ...delay(150 + index * 130),
  } as CSSProperties
}

export function Welcome() {
  const navigate = useNavigate()
  const [demoOpen, setDemoOpen] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const [bounce, setBounce] = useState<{ who: MascotId | 'all'; key: number } | null>(null)
  const timers = useRef<number[]>([])

  useEffect(() => () => timers.current.forEach((timer) => window.clearTimeout(timer)), [])

  const later = (ms: number, fn: () => void) => {
    timers.current.push(window.setTimeout(fn, ms))
  }

  const pet = (who: MascotId | 'all') => {
    const key = Date.now()
    setBounce({ who, key })
    later(900, () => setBounce((current) => (current?.key === key ? null : current)))
  }

  const start = () => {
    if (leaving) return
    authService.startGuest()
    if (reducedMotion()) {
      navigate('/kenalan')
      return
    }
    setLeaving(true)
    later(LEAVE_MS, () => navigate('/kenalan'))
  }

  const bouncing = (who: MascotId) => bounce && (bounce.who === who || bounce.who === 'all')

  return (
    <main className={cx(styles.screen, 'mizutama')}>
      <div className={styles.hero}>
        <h1 className={styles.lockup} aria-label={t.app.name}>
          <span className={styles.trail} aria-hidden="true">
            {TRAIL.map((step, index) => (
              <span key={step.y} className={styles.print} style={trailStyle(index)}>
                <Paw size={28} />
              </span>
            ))}
          </span>
          <button
            type="button"
            className={styles.paw}
            aria-label={t.welcome.pawLabel}
            onClick={() => pet('all')}
          >
            <span className={styles.ring} aria-hidden="true" />
            <span
              key={bounce?.who === 'all' ? bounce.key : 'still'}
              className={cx(styles.pawShape, bounce?.who === 'all' && styles.squish)}
            >
              <Paw size={96} />
            </span>
          </button>
          <span className={styles.word} aria-hidden="true">
            {[...t.app.name].map((letter, index) => (
              <span key={index} style={delay(1150 + index * 70)}>
                {letter}
              </span>
            ))}
          </span>
        </h1>
        <Jp className={styles.tagline}>{t.app.tagline}</Jp>
        <div className={styles.cats}>
          {MASCOTS.map((mascot, index) => (
            <button
              type="button"
              key={mascot}
              className={styles.catButton}
              style={delay(1450 + index * 110)}
              aria-label={t.welcome.pet(t.mascots[mascot].name)}
              onClick={() => pet(mascot)}
            >
              <span
                key={bouncing(mascot) ? bounce!.key : 'still'}
                className={cx(styles.cat, bouncing(mascot) && styles.hop)}
              >
                <Cat
                  mascot={mascot}
                  stage="remaja"
                  mood={bouncing(mascot) ? 'happy' : 'idle'}
                  size={128}
                  label=""
                />
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className={styles.actions}>
        <span className={styles.free} style={delay(1700)}>
          <span className={styles.freeIcon}>
            <Icon name="check" size={16} strokeWidth={3} />
          </span>
          {t.welcome.free}
        </span>
        <Button block className={styles.start} style={delay(1800)} onClick={start}>
          {t.welcome.start}
        </Button>
        <Button
          block
          variant="ghost"
          className={styles.onBlue}
          style={delay(1880)}
          onClick={() => navigate('/masuk?mode=masuk')}
        >
          {t.welcome.haveAccount}
        </Button>
        {demoEnabled && (
          <Button
            block
            variant="ghost"
            className={styles.onBlue}
            style={delay(1940)}
            onClick={() => setDemoOpen(true)}
          >
            {t.welcome.demo}
          </Button>
        )}
        <Link to="/tentang" className={styles.aboutLink} style={delay(2000)}>
          {t.welcome.aboutLink}
        </Link>
      </div>

      {leaving && (
        <div className={styles.leave} aria-hidden="true">
          <Paw size={120} className={styles.leavePaw} />
          <span className={styles.leaveFlat} />
        </div>
      )}

      {demoEnabled && (
        <BottomSheet open={demoOpen} onClose={() => setDemoOpen(false)} title={t.settings.demo}>
          <p className={styles.muted}>{t.settings.demoBody}</p>
          <DemoPresets onApplied={() => setDemoOpen(false)} />
        </BottomSheet>
      )}
    </main>
  )
}
