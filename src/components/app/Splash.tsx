import { useEffect, useLayoutEffect, useState, type CSSProperties } from 'react'
import { Paw } from '@/components/ui'
import { seasonOverride } from '@/domain/japanSeason'
import { useAppState } from '@/hooks/useAppState'
import { SeasonalBackdrop } from './SeasonalBackdrop'
import { useSceneNight } from '@/hooks/useSceneNight'
import { setSplashPlaying } from '@/hooks/useSplashDone'
import { t } from '@/strings'
import styles from './Splash.module.css'

/**
 * Halaman yang tidak memakai animasi pembuka: sambutan punya pembukanya sendiri, kembali dari login harus langsung
 * lanjut, dan halaman pengembangan.
 */
const SKIP = [
  '/kenalan',
  '/masuk/lanjut',
  '/masuk/sandi-baru',
  '/_komponen',
  '/gerak-kucing',
  '/demo/animasi',
]

let played = false

/** Sekali per pemuatan halaman. Pengujian otomatis (navigator.webdriver) tidak memutarnya supaya tidak tertahan. */
function wanted(redirectsFromRoot: boolean, redirectsFromWelcome: boolean): boolean {
  if (played || navigator.webdriver || matchMedia('(prefers-reduced-motion: reduce)').matches)
    return false
  const { pathname } = window.location
  // Saat tetap di `/mulai` (belum masuk atau pratinjau musim admin), layar sambutan memutar animasi
  // pembukanya sendiri; saat akun sudah masuk dan langsung dialihkan ke `/belajar` atau `/kana`, putar Splash.
  if (pathname === '/') return redirectsFromRoot
  if (pathname === '/mulai' || pathname.startsWith('/mulai/')) return redirectsFromWelcome
  return !SKIP.some((path) => pathname.startsWith(path))
}

/** Animasi pembuka atum setiap kali web dibuka; ketuk untuk melewatinya. */
export function Splash() {
  const { auth, user } = useAppState()
  const night = useSceneNight()
  const redirectsFromRoot = auth.status !== 'signedOut' && Boolean(user)
  const redirectsFromWelcome =
    redirectsFromRoot && Boolean(user?.onboarding) && !seasonOverride(window.location.search)
  const [show, setShow] = useState(() => wanted(redirectsFromRoot, redirectsFromWelcome))
  const hide = () => {
    setShow(false)
    setSplashPlaying(false)
  }
  useLayoutEffect(() => {
    if (!show) return
    played = true
    setSplashPlaying(true)
    return () => setSplashPlaying(false)
  }, [show])
  // Jaga-jaga bila tab dibuka di latar belakang atau animasi tidak memicu onAnimationEnd.
  useEffect(() => {
    if (!show) return
    const timer = window.setTimeout(hide, 2600)
    return () => window.clearTimeout(timer)
  }, [show])
  if (!show) return null
  return (
    <div
      className={styles.splash}
      data-splash=""
      data-night={night || undefined}
      aria-hidden="true"
      onClick={hide}
      onAnimationEnd={(event) => {
        if (event.target === event.currentTarget) hide()
      }}
    >
      <SeasonalBackdrop variant="splash" />
      <span className={styles.lockup}>
        <span className={styles.paw}>
          <Paw size={96} />
        </span>
        <span className={styles.word}>
          {[...t.app.name].map((letter, index) => (
            <span key={index} style={{ '--delay': `${380 + index * 70}ms` } as CSSProperties}>
              {letter}
            </span>
          ))}
        </span>
      </span>
    </div>
  )
}
