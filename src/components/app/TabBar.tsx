import { type AnimationEvent, type MouseEvent, type ReactNode } from 'react'
import { Link, NavLink, useLocation, useMatch } from 'react-router'
import { Icon } from '@/components/ui'
import { kanaPassed } from '@/domain/kanaGate'
import { useKanaLock } from '@/hooks/useKanaLock'
import { useLearnedView } from '@/hooks/useAdmin'
import { useLetters } from '@/hooks/useLetters'
import { useStats } from '@/hooks/useStats'
import { cx } from '@/lib/cx'
import { jelly } from '@/lib/jelly'
import { t } from '@/strings'
import styles from './App.module.css'
import { KanaIcon, LearnIcon, ProfileIcon, RankIcon, ReviewIcon, WordsIcon } from './TabIcons'

/** Enam tujuan utama, dipakai bar tab HP dan menu desktop. */
export function NavItems({
  itemClass,
  activeClass,
  showLabels = true,
  settingsInProfile = true,
  shopItem = false,
  beforeProfile,
}: {
  itemClass?: string
  activeClass?: string
  showLabels?: boolean
  /** Di HP Pengaturan dibuka dari Profil, jadi tab Profil ikut menyala. */
  settingsInProfile?: boolean
  /** Desktop punya item Toko sendiri, jadi Profil tidak ikut menyala di Toko. */
  shopItem?: boolean
  /** Dirender tepat sebelum tautan Profil (desktop menaruh Toko di sini). */
  beforeProfile?: ReactNode
}) {
  const { due } = useStats()
  const { srs, progress } = useLearnedView()
  const showKanaLock = useKanaLock()
  const locked = !kanaPassed(progress.kana)
  const { pathname, search } = useLocation()
  const onLearn = Boolean(useMatch('/belajar/*'))
  const onProfile = Boolean(useMatch('/profil/*'))
  const inShop = shopItem && search.includes('tab=toko')
  const learnActive = onLearn || pathname.startsWith('/kota')
  const profileActive =
    onProfile ||
    (pathname.startsWith('/lemari') && !inShop) ||
    (settingsInProfile && pathname.startsWith('/pengaturan'))
  const hasNewLetter = useLetters().fresh.length > 0
  const kanaStarted = Object.keys(srs.items).some((id) => id.startsWith('kana:'))
  const labelClass = showLabels ? styles.navLabel : 'sr-only'
  const link = ({ isActive }: { isActive: boolean }) => cx(itemClass, isActive && activeClass)
  const jellyProps = {
    onClick: (event: MouseEvent<HTMLAnchorElement>) => jelly(event.currentTarget),
    onAnimationEnd: (event: AnimationEvent<HTMLAnchorElement>) => {
      if (event.animationName.includes('jelly')) event.currentTarget.removeAttribute('data-jelly')
    },
  }
  return (
    <>
      <Link
        to="/belajar"
        data-tab="learn"
        data-tour="tab-learn"
        aria-current={learnActive ? 'page' : undefined}
        className={link({ isActive: learnActive })}
        {...jellyProps}
        aria-disabled={locked || undefined}
        aria-haspopup={locked ? 'dialog' : undefined}
        onClick={(event) => {
          jellyProps.onClick(event)
          if (locked) {
            event.preventDefault()
            showKanaLock()
          }
        }}
      >
        <span className={styles.iconWrap}>
          <LearnIcon />
          {locked && <Icon name="lock" size={16} className={styles.navLock} />}
        </span>
        <span className={labelClass}>{t.nav.learn}</span>
      </Link>
      <NavLink
        to="/ulangan"
        data-tab="review"
        data-tour="tab-review"
        className={link}
        {...jellyProps}
      >
        <span className={styles.iconWrap}>
          <ReviewIcon />
          {due.length > 0 && (
            <span className={styles.badge} aria-hidden="true">
              {due.length > 99 ? '99+' : due.length}
            </span>
          )}
        </span>
        <span className={labelClass}>{t.nav.review}</span>
        {due.length > 0 && <span className="sr-only">, {t.nav.reviewBadge(due.length)}</span>}
      </NavLink>
      <NavLink to="/kana" data-tab="kana" data-tour="tab-kana" className={link} {...jellyProps}>
        <span className={styles.iconWrap}>
          <KanaIcon />
          {!kanaStarted && <span className={styles.dot} aria-hidden="true" />}
        </span>
        <span className={labelClass}>{t.nav.kana}</span>
        {!kanaStarted && <span className="sr-only">, {t.nav.kanaBadge.toLowerCase()}</span>}
      </NavLink>
      <NavLink to="/kata" data-tab="words" data-tour="tab-words" className={link} {...jellyProps}>
        <span className={styles.iconWrap}>
          <WordsIcon />
        </span>
        <span className={labelClass}>{t.nav.words}</span>
      </NavLink>
      <NavLink to="/peringkat" data-tab="rank" className={link} {...jellyProps}>
        <span className={styles.iconWrap}>
          <RankIcon />
        </span>
        <span className={labelClass}>{t.nav.rank}</span>
      </NavLink>
      {beforeProfile}
      <Link
        to="/profil"
        data-tab="profile"
        data-tour="tab-profile"
        aria-current={profileActive ? 'page' : undefined}
        className={link({ isActive: profileActive })}
        {...jellyProps}
      >
        <span className={styles.iconWrap}>
          <ProfileIcon />
          {hasNewLetter && <span className={styles.dot} aria-hidden="true" />}
        </span>
        <span className={labelClass}>{t.nav.profile}</span>
        {hasNewLetter && <span className="sr-only">, {t.nav.letterBadge.toLowerCase()}</span>}
      </Link>
    </>
  )
}

export function TabBar() {
  return (
    <nav className={styles.tabbar} aria-label={t.nav.label} data-tour="tab-bar">
      <NavItems itemClass={styles.tab} activeClass={styles.tabActive} showLabels={false} />
    </nav>
  )
}
