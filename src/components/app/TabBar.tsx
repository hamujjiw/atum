import { NavLink, useLocation } from 'react-router'
import { Cat } from '@/components/ui'
import { useAppState } from '@/hooks/useAppState'
import { useLetters } from '@/hooks/useLetters'
import { useStats } from '@/hooks/useStats'
import { cx } from '@/lib/cx'
import { t } from '@/strings'
import styles from './App.module.css'
import { KanaIcon, LearnIcon, ReviewIcon, WordsIcon } from './TabIcons'

/** Lima tujuan utama, dipakai bar tab HP dan menu desktop. */
export function NavItems({
  itemClass,
  activeClass,
  settingsInProfile = true,
}: {
  itemClass?: string
  activeClass?: string
  /** Di HP Pengaturan dibuka dari Profil, jadi tab Profil ikut menyala. */
  settingsInProfile?: boolean
}) {
  const { due } = useStats()
  const { srs } = useAppState()
  const { pathname } = useLocation()
  const hasNewLetter = useLetters().fresh.length > 0
  const kanaStarted = Object.keys(srs.items).some((id) => id.startsWith('kana:'))
  const link = ({ isActive }: { isActive: boolean }) => cx(itemClass, isActive && activeClass)
  return (
    <>
      <NavLink
        to="/belajar"
        className={({ isActive }) => link({ isActive: isActive || pathname.startsWith('/kota') })}
      >
        <LearnIcon />
        {t.nav.learn}
      </NavLink>
      <NavLink to="/ulangan" className={link}>
        <span className={styles.iconWrap}>
          <ReviewIcon />
          {due.length > 0 && (
            <span className={styles.badge} aria-hidden="true">
              {due.length > 99 ? '99+' : due.length}
            </span>
          )}
        </span>
        {t.nav.review}
        {due.length > 0 && <span className="sr-only">, {t.nav.reviewBadge(due.length)}</span>}
      </NavLink>
      <NavLink to="/kana" className={link}>
        <span className={styles.iconWrap}>
          <KanaIcon />
          {!kanaStarted && <span className={styles.dot} aria-hidden="true" />}
        </span>
        {t.nav.kana}
        {!kanaStarted && <span className="sr-only">, {t.nav.kanaBadge.toLowerCase()}</span>}
      </NavLink>
      <NavLink to="/kata" className={link}>
        <WordsIcon />
        {t.nav.words}
      </NavLink>
      <NavLink
        to="/profil"
        className={({ isActive }) =>
          link({
            isActive:
              isActive ||
              pathname.startsWith('/lemari') ||
              (settingsInProfile && pathname.startsWith('/pengaturan')),
          })
        }
      >
        <span className={styles.iconWrap}>
          <Cat face size={32} animated={false} label="" />
          {hasNewLetter && <span className={styles.dot} aria-hidden="true" />}
        </span>
        {t.nav.profile}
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
