import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { BottomSheet, Button, Cat, Icon, Jp, Paw } from '@/components/ui'
import { DemoPresets } from '@/demo/DemoPresets'
import { demoEnabled } from '@/demo/applyPreset'
import { DemoReturn } from '@/demo/DemoReturn'
import { MASCOTS, type MascotId } from '@/domain/mascot'
import { useAppState } from '@/hooks/useAppState'
import { cx } from '@/lib/cx'
import { delay, reducedMotion } from '@/lib/motion'
import { authService } from '@/services'
import { t } from '@/strings'
import styles from './Welcome.module.css'
import { SeasonalBackdrop } from '@/components/app/SeasonalBackdrop'
import { SeasonStamp } from '@/components/app/SeasonStamp'

/** Isi halaman memudar, lalu latar melebur ke warna layar perkenalan. */
const LEAVE_MS = 520

export function Welcome() {
  const navigate = useNavigate()
  const { user } = useAppState()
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
    // An admin preview must not restart onboarding over an existing account.
    if (user?.onboarding) {
      navigate('/belajar')
      return
    }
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
    <main className={styles.screen} data-leaving={leaving || undefined}>
      <SeasonalBackdrop />
      <SeasonStamp />
      <div className={styles.brand}>
        <h1 className={styles.lockup} aria-label={t.app.name}>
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
              <span key={index} style={delay(160 + index * 40)}>
                {letter}
              </span>
            ))}
          </span>
        </h1>
        <Jp className={styles.tagline}>{t.app.tagline}</Jp>
      </div>

      <div className={styles.art}>
        <SeasonalBackdrop stage />
        <div className={styles.cats}>
          {MASCOTS.map((mascot, index) => (
            <button
              type="button"
              key={mascot}
              className={styles.catButton}
              style={delay(200 + index * 55)}
              aria-label={t.welcome.pet(t.mascots[mascot].name)}
              onClick={() => pet(mascot)}
            >
              <span
                key={bouncing(mascot) ? bounce!.key : 'still'}
                className={cx(styles.cat, bouncing(mascot) && styles.hop)}
              >
                <Cat
                  mascot={mascot}
                  mood={bouncing(mascot) ? 'happy' : 'idle'}
                  size="100%"
                  label=""
                />
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className={styles.actions}>
        <span className={styles.free} style={delay(260)}>
          <span className={styles.freeIcon}>
            <Icon name="check" size={16} strokeWidth={3} />
          </span>
          {t.welcome.free}
        </span>
        <Button block className={styles.start} style={delay(300)} onClick={start}>
          {t.welcome.start}
        </Button>
        <Button
          block
          variant="secondary"
          className={styles.account}
          style={delay(340)}
          onClick={() => navigate('/masuk?mode=masuk')}
        >
          {t.welcome.haveAccount}
        </Button>
        {demoEnabled && (
          <Button
            variant="secondary"
            className={styles.demo}
            style={delay(380)}
            onClick={() => setDemoOpen(true)}
          >
            {t.welcome.demo}
          </Button>
        )}
        <DemoReturn />
        <Link to="/tentang" className={styles.aboutLink} style={delay(410)}>
          {t.welcome.aboutLink}
        </Link>
      </div>

      {leaving && <span className={styles.leave} aria-hidden="true" />}

      {demoEnabled && (
        <BottomSheet open={demoOpen} onClose={() => setDemoOpen(false)} title={t.settings.demo}>
          <p className={styles.muted}>{t.settings.demoBody}</p>
          <DemoPresets onApplied={() => setDemoOpen(false)} />
        </BottomSheet>
      )}
    </main>
  )
}
