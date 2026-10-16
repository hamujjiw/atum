import { NavLink, useLocation } from 'react-router'
import { Cat, Jp } from '@/components/ui'
import { useAppState } from '@/hooks/useAppState'
import { useStats } from '@/hooks/useStats'
import { cx } from '@/lib/cx'
import { t } from '@/strings'
import styles from './App.module.css'

function ToriiIcon() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={styles.tabIcon}>
      <path d="M3 8c7 2 19 2 26 0l-1.5 4.5h-23z" className={styles.toriiTop} />
      <rect x="5" y="14" width="22" height="3" rx="1.2" className={styles.toriiTop} />
      <rect x="8" y="11" width="3.6" height="18" rx="1.2" className={styles.toriiLeg} />
      <rect x="20.4" y="11" width="3.6" height="18" rx="1.2" className={styles.toriiLeg} />
    </svg>
  )
}

function ReviewIcon() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={styles.tabIcon}>
      <rect x="8" y="3" width="19" height="23" rx="5" className={styles.cardBack} />
      <rect x="4" y="7" width="19" height="23" rx="5" className={styles.cardFront} />
      <path d="M9 19l3.5 3.5L18 15" className={styles.cardCheck} />
    </svg>
  )
}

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
  const { cat, due } = useStats()
  const { srs } = useAppState()
  const { pathname } = useLocation()
  const kanaStarted = Object.keys(srs.items).some((id) => id.startsWith('kana:'))
  const link = ({ isActive }: { isActive: boolean }) => cx(itemClass, isActive && activeClass)
  return (
    <>
      <NavLink to="/belajar" className={link}>
        <ToriiIcon />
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
          <span className={styles.kanaIcon} aria-hidden="true">
            <Jp>あ</Jp>
          </span>
          {!kanaStarted && <span className={styles.dot} aria-hidden="true" />}
        </span>
        {t.nav.kana}
        {!kanaStarted && <span className="sr-only">, {t.nav.kanaBadge.toLowerCase()}</span>}
      </NavLink>
      <NavLink to="/kata" className={link}>
        <span className={styles.iconWrap}>
          <span className={styles.wordIcon} aria-hidden="true">
            <Jp>語</Jp>
          </span>
        </span>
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
        <Cat stage={cat.stage} face size={32} animated={false} label="" />
        {t.nav.profile}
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
