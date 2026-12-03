import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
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
import { SeasonalBackdrop, SeasonalHill, SeasonalTree } from '@/components/app/SeasonalBackdrop'
import { cssRect, pageZoom, viewportHeight, viewportWidth } from '@/lib/zoom'

/**
 * Kucing tersebar di bukit: yang di belakang lebih kecil dan lebih tinggi. x dan y dalam persen panggung
 * (y dari bawah), s skala terhadap --cat-size.
 */
const SPOT: Record<MascotId, Record<string, string | number>> = {
  ace: { '--x': '66%', '--y': '70%', '--s': 0.69, zIndex: 1 },
  mochi: { '--x': '27%', '--y': '65%', '--s': 0.73, zIndex: 2 },
  miko: { '--x': '64%', '--y': '31%', '--s': 0.87, zIndex: 3 },
  atum: { '--x': '35%', '--y': '4%', '--s': 1, zIndex: 4 },
}

/** Isi halaman memudar, lalu latar melebur ke warna layar perkenalan. */
const LEAVE_MS = 520

/** Pembuka menyambung: logo dicap di tengah langit, lalu naik ke tempatnya sementara pemandangan masuk. */
const INTRO_MS = 2100
const introWanted = () =>
  !reducedMotion() && !(typeof navigator !== 'undefined' && navigator.webdriver)

export function Welcome() {
  const navigate = useNavigate()
  const { user } = useAppState()
  const [demoOpen, setDemoOpen] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const [bounce, setBounce] = useState<{ who: MascotId | 'all'; key: number } | null>(null)
  const timers = useRef<number[]>([])
  const [intro, setIntro] = useState(introWanted)
  const lockup = useRef<HTMLHeadingElement>(null)

  useEffect(() => () => timers.current.forEach((timer) => window.clearTimeout(timer)), [])

  // Jarak dari tempat logo ke tengah layar, dihitung sebelum tampil supaya logo mulai dari tengah.
  useLayoutEffect(() => {
    const element = lockup.current
    if (!intro || !element) return
    element.style.removeProperty('--intro-x')
    element.style.removeProperty('--intro-y')
    const zoom = pageZoom()
    const box = cssRect(element, zoom)
    const x = viewportWidth(zoom) / 2 - (box.left + box.width / 2)
    const y = viewportHeight(zoom) / 2 - (box.top + box.height / 2)
    element.style.setProperty('--intro-x', `${x}px`)
    element.style.setProperty('--intro-y', `${y}px`)
    const timer = window.setTimeout(() => setIntro(false), INTRO_MS)
    return () => window.clearTimeout(timer)
    // Hanya sekali saat halaman dibuka.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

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
    <main
      className={styles.screen}
      data-leaving={leaving || undefined}
      data-intro={intro || undefined}
      onClickCapture={(event) => {
        // Ketukan selama pembuka hanya melewatinya, tidak menekan tombol yang belum tampil.
        if (!intro) return
        event.preventDefault()
        event.stopPropagation()
        setIntro(false)
      }}
    >
      <SeasonalBackdrop intro={intro} />
      <div className={styles.brand}>
        <h1 ref={lockup} className={styles.lockup} aria-label={t.app.name}>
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
        <SeasonalHill className={styles.hill} />
        <SeasonalTree className={styles.tree} />
        <div className={styles.cats}>
          {MASCOTS.map((mascot, index) => (
            <button
              type="button"
              key={mascot}
              className={styles.catButton}
              style={{ ...delay(200 + index * 55), ...SPOT[mascot] } as CSSProperties}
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
