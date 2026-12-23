import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { Link, useNavigate } from 'react-router'
import { BottomSheet, Button, Cat, Icon, Jp, Paw } from '@/components/ui'
import { DemoPresets } from '@/demo/DemoPresets'
import { demoEnabled } from '@/demo/applyPreset'
import { DemoReturn } from '@/demo/DemoReturn'
import { type CatExpression, type MascotId } from '@/domain/mascot'
import { useAppState } from '@/hooks/useAppState'
import { cx } from '@/lib/cx'
import { delay, reducedMotion } from '@/lib/motion'
import { authService } from '@/services'
import { t } from '@/strings'
import styles from './Welcome.module.css'
import { GrassTuft, SeasonalBackdrop, SeasonalMeadow } from '@/components/app/SeasonalBackdrop'
import { useSeasonScene } from '@/hooks/useSeasonScene'
import { cssRect, pageZoom, viewportHeight, viewportWidth } from '@/lib/zoom'

/**
 * Keempat kucing di padang rumput: dua di belakang lebih kecil dekat cakrawala, dua di depan lebih besar.
 * Urutan array adalah urutan muncul satu per satu dari balik rumput saat pembuka.
 */
const REST_EXPR: Record<MascotId, CatExpression> = {
  atum: 'normal',
  miko: 'sleepy',
  ace: 'smug',
  mochi: 'normal',
}
const TAP_EXPR: Record<MascotId, CatExpression> = {
  atum: 'starry',
  miko: 'happy',
  ace: 'fired',
  mochi: 'love',
}

const ORDER: MascotId[] = ['miko', 'ace', 'atum', 'mochi']

const SPOT: Record<MascotId, Record<string, string | number>> = {
  miko: { '--x': '29%', '--y': '46%', '--s': 0.72, zIndex: 1 },
  ace: { '--x': '71%', '--y': '48%', '--s': 0.72, zIndex: 1 },
  atum: { '--x': '31%', '--y': '6%', '--s': 0.96, zIndex: 2 },
  mochi: { '--x': '69%', '--y': '8%', '--s': 0.94, zIndex: 2 },
}

/** Isi halaman memudar, lalu latar melebur ke warna layar perkenalan. */
const LEAVE_MS = 520

/** Pembuka menyambung: logo dicap di tengah langit, padang masuk, lalu kucing muncul satu per satu. */
const INTRO_MS = 2400
const VISIBLE_ACTION_OPACITY = 0.05
const introWanted = () =>
  !reducedMotion() && !(typeof navigator !== 'undefined' && navigator.webdriver)

/** Tombol aksi yang sudah mulai tampak tetap langsung aktif pada ketukan pertama walau kucing terakhir masih masuk. */
function isActionVisible(target: EventTarget | null, container: HTMLElement | null): boolean {
  if (!(target instanceof Element) || !container) return false
  const control = target.closest('button, a')
  if (!control || !container.contains(control)) return false
  for (let node: Element | null = control; node && node !== container; node = node.parentElement) {
    if (Number.parseFloat(getComputedStyle(node).opacity) < VISIBLE_ACTION_OPACITY) return false
  }
  return true
}

export function Welcome() {
  const navigate = useNavigate()
  const { user } = useAppState()
  const scene = useSeasonScene()
  const [demoOpen, setDemoOpen] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const [bounce, setBounce] = useState<{ who: MascotId | 'all'; key: number } | null>(null)
  const timers = useRef<number[]>([])
  const introTimer = useRef<number | null>(null)
  const [intro, setIntro] = useState(introWanted)
  const lockup = useRef<HTMLHeadingElement>(null)
  const actionsRef = useRef<HTMLDivElement>(null)

  const clearIntroTimer = () => {
    if (introTimer.current === null) return
    window.clearTimeout(introTimer.current)
    introTimer.current = null
  }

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
    const timer = window.setTimeout(() => {
      introTimer.current = null
      setIntro(false)
    }, INTRO_MS)
    introTimer.current = timer
    return () => {
      window.clearTimeout(timer)
      if (introTimer.current === timer) introTimer.current = null
    }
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
    clearIntroTimer()
    setLeaving(true)
    later(LEAVE_MS, () => navigate('/kenalan'))
  }

  const bouncing = (who: MascotId) => bounce && (bounce.who === who || bounce.who === 'all')

  return (
    <main
      className={styles.screen}
      style={scene.style}
      data-night={scene.night || undefined}
      data-leaving={leaving || undefined}
      data-intro={intro || undefined}
      onClickCapture={(event) => {
        // Ketukan selama pembuka hanya melewatinya, kecuali pada tombol aksi yang sudah tampak atau saat panel demo terbuka.
        if (!intro || demoOpen || leaving || isActionVisible(event.target, actionsRef.current))
          return
        event.preventDefault()
        event.stopPropagation()
        clearIntroTimer()
        setIntro(false)
      }}
    >
      <SeasonalBackdrop variant="meadow" intro={intro} />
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
        <SeasonalMeadow className={styles.meadow} />
        <div className={styles.cats}>
          {ORDER.map((mascot, index) => (
            <button
              type="button"
              key={mascot}
              className={styles.catButton}
              style={{ ...delay(260 + index * 170), ...SPOT[mascot] } as CSSProperties}
              aria-label={t.welcome.pet(t.mascots[mascot].name)}
              onClick={() => pet(mascot)}
            >
              <span className={styles.catClip}>
                <span className={styles.catPeek}>
                  <span
                    key={bouncing(mascot) ? bounce!.key : 'still'}
                    className={cx(styles.cat, bouncing(mascot) && styles.hop)}
                  >
                    <Cat
                      mascot={mascot}
                      mood={bouncing(mascot) ? 'happy' : 'idle'}
                      expression={bouncing(mascot) ? TAP_EXPR[mascot] : REST_EXPR[mascot]}
                      size="100%"
                      label=""
                    />
                  </span>
                </span>
              </span>
              <GrassTuft className={styles.tuft} />
            </button>
          ))}
        </div>
      </div>

      <div ref={actionsRef} className={styles.actions}>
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
            onClick={() => {
              clearIntroTimer()
              setIntro(false)
              setDemoOpen(true)
            }}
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
