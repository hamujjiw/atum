import { useEffect, useLayoutEffect, useState, type CSSProperties } from 'react'
import { Paw } from '@/components/ui'
import { useAppState } from '@/hooks/useAppState'
import { SeasonalBackdrop } from './SeasonalBackdrop'
import { setSplashPlaying } from '@/hooks/useSplashDone'
import { t } from '@/strings'
import styles from './Splash.module.css'

/**
 * Halaman yang tidak memakai animasi pembuka: sambutan punya pembukanya sendiri, kembali dari login harus langsung
 * lanjut, dan halaman pengembangan.
 */
const SKIP = [
  '/mulai',
  '/masuk/lanjut',
  '/masuk/sandi-baru',
  '/_komponen',
  '/gerak-kucing',
  '/demo/animasi',
]

let played = false

/** Sekali per pemuatan halaman. Pengujian otomatis (navigator.webdriver) tidak memutarnya supaya tidak tertahan. */
function wanted(signedIn: boolean): boolean {
  if (played || navigator.webdriver || matchMedia('(prefers-reduced-motion: reduce)').matches)
    return false
  const { pathname } = window.location
  if (SKIP.some((path) => pathname.startsWith(path))) return false
  // Di `/`, pengunjung yang belum masuk langsung diarahkan ke `/mulai` yang sudah punya animasi sambutan sendiri;
  // akun yang sudah masuk/tamu diarahkan ke `/belajar` atau `/kana` sehingga animasi pembuka tetap diputar.
  if (pathname === '/') return signedIn
  return true
}

/** Animasi pembuka atum setiap kali web dibuka; ketuk untuk melewatinya. */
export function Splash() {
  const { auth, user } = useAppState()
  const [show, setShow] = useState(() => wanted(auth.status !== 'signedOut' && Boolean(user)))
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
