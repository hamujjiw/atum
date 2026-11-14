import {
  useEffect,
  useRef,
  useState,
  type AnimationEvent,
  type MouseEvent,
  type ReactNode,
} from 'react'
import { NavLink, useLocation } from 'react-router'
import { Cat } from '@/components/ui'
import { useAppState } from '@/hooks/useAppState'
import { useLetters } from '@/hooks/useLetters'
import { useStats } from '@/hooks/useStats'
import { cx } from '@/lib/cx'
import { jelly } from '@/lib/jelly'
import { t } from '@/strings'
import styles from './App.module.css'
import { KanaIcon, LearnIcon, ReviewIcon, WordsIcon } from './TabIcons'

const REACTION_MS = 1600

/** Lima tujuan utama, dipakai bar tab HP dan menu desktop. */
export function NavItems({
  itemClass,
  activeClass,
  settingsInProfile = true,
  shopItem = false,
  beforeProfile,
}: {
  itemClass?: string
  activeClass?: string
  /** Di HP Pengaturan dibuka dari Profil, jadi tab Profil ikut menyala. */
  settingsInProfile?: boolean
  /** Desktop punya item Toko sendiri, jadi Profil tidak ikut menyala di Toko. */
  shopItem?: boolean
  /** Dirender tepat sebelum tautan Profil (desktop menaruh Toko di sini). */
  beforeProfile?: ReactNode
}) {
  const { due } = useStats()
  const { srs } = useAppState()
  const { pathname, search } = useLocation()
  const inShop = shopItem && search.includes('tab=toko')
  const [taps, setTaps] = useState(0)
  const [happy, setHappy] = useState(false)
  const reset = useRef(0)
  useEffect(() => () => window.clearTimeout(reset.current), [])
  // Wajah kucing bereaksi seperti kucing di header Profil saat diketuk (squish dan wajah senang).
  const pet = () => {
    setTaps((value) => value + 1)
    setHappy(true)
    window.clearTimeout(reset.current)
    reset.current = window.setTimeout(() => setHappy(false), REACTION_MS)
  }
  const hasNewLetter = useLetters().fresh.length > 0
  const kanaStarted = Object.keys(srs.items).some((id) => id.startsWith('kana:'))
  const link = ({ isActive }: { isActive: boolean }) => cx(itemClass, isActive && activeClass)
  const jellyProps = {
    onClick: (event: MouseEvent<HTMLAnchorElement>) => jelly(event.currentTarget),
    onAnimationEnd: (event: AnimationEvent<HTMLAnchorElement>) => {
      if (event.animationName.includes('jelly')) event.currentTarget.removeAttribute('data-jelly')
    },
  }
  return (
    <>
      <NavLink
        to="/belajar"
        className={({ isActive }) => link({ isActive: isActive || pathname.startsWith('/kota') })}
        {...jellyProps}
      >
        <span className={styles.iconWrap}>
          <LearnIcon />
        </span>
        <span className={styles.navLabel}>{t.nav.learn}</span>
      </NavLink>
      <NavLink to="/ulangan" className={link} {...jellyProps}>
        <span className={styles.iconWrap}>
          <ReviewIcon />
          {due.length > 0 && (
            <span className={styles.badge} aria-hidden="true">
              {due.length > 99 ? '99+' : due.length}
            </span>
          )}
        </span>
        <span className={styles.navLabel}>{t.nav.review}</span>
        {due.length > 0 && <span className="sr-only">, {t.nav.reviewBadge(due.length)}</span>}
      </NavLink>
      <NavLink to="/kana" className={link} {...jellyProps}>
        <span className={styles.iconWrap}>
          <KanaIcon />
          {!kanaStarted && <span className={styles.dot} aria-hidden="true" />}
        </span>
        <span className={styles.navLabel}>{t.nav.kana}</span>
        {!kanaStarted && <span className="sr-only">, {t.nav.kanaBadge.toLowerCase()}</span>}
      </NavLink>
      <NavLink to="/kata" className={link} {...jellyProps}>
        <span className={styles.iconWrap}>
          <WordsIcon />
        </span>
        <span className={styles.navLabel}>{t.nav.words}</span>
      </NavLink>
      {beforeProfile}
      <NavLink
        to="/profil"
        className={({ isActive }) =>
          link({
            isActive:
              isActive ||
              (pathname.startsWith('/lemari') && !inShop) ||
              (settingsInProfile && pathname.startsWith('/pengaturan')),
          })
        }
        onClick={pet}
      >
        <span className={styles.iconWrap}>
          <span key={taps} className={cx(taps > 0 && styles.catSquish)}>
            <Cat face mood={happy ? 'happy' : 'idle'} size={30} animated={false} label="" />
          </span>
          {hasNewLetter && <span className={styles.dot} aria-hidden="true" />}
        </span>
        <span className={styles.navLabel}>{t.nav.profile}</span>
        {hasNewLetter && <span className="sr-only">, {t.nav.letterBadge.toLowerCase()}</span>}
      </NavLink>
    </>
  )
}

export function TabBar() {
  return (
    <nav className={styles.tabbar} aria-label={t.nav.label}>
      <NavItems itemClass={styles.tab} activeClass={styles.tabActive} />
    </nav>
  )
}
