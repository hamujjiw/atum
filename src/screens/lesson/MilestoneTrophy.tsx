import { useEffect, useId } from 'react'
import { cx } from '@/lib/cx'
import layout from './Lesson.module.css'
import styles from './Milestone.module.css'

export function MilestoneTrophyMoment({ title, onDone }: { title: string; onDone: () => void }) {
  useEffect(() => {
    const timer = window.setTimeout(onDone, 2200)
    return () => window.clearTimeout(timer)
  }, [onDone])
  return (
    <main className={layout.summary} data-milestone-step="trophy">
      <div className={cx(layout.summaryBody, styles.trophyMoment)}>
        <div className={styles.trophyHero} data-milestone-trophy aria-hidden="true">
          <MilestoneTrophy />
        </div>
        <h1 className={layout.display}>{title}</h1>
      </div>
    </main>
  )
}

/** Piala pencapaian memakai pahatan tapak dan palet yama ATUM. */
export function MilestoneTrophy() {
  const id = useId()
  return (
    <svg viewBox="0 0 128 150" fill="none" aria-hidden="true">
      <defs>
        <linearGradient
          id={`${id}-gold`}
          x1="32"
          y1="30"
          x2="106"
          y2="80"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="var(--color-done-light)" />
          <stop offset=".35" stopColor="var(--color-done)" />
          <stop offset="1" stopColor="var(--color-done-edge)" />
        </linearGradient>
        <linearGradient
          id={`${id}-shine`}
          x1="42"
          x2="82"
          y1="22"
          y2="92"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="var(--color-done-soft)" />
          <stop offset="1" stopColor="var(--color-done)" />
        </linearGradient>
      </defs>
      <ellipse cx="64" cy="140" rx="42" ry="6" fill="var(--color-done-edge)" opacity=".18" />
      <path
        d="M35 30H14v18c0 17 13 29 32 29M93 30h21v18c0 17-13 29-32 29"
        stroke="var(--color-done-edge)"
        strokeWidth="12"
        strokeLinejoin="round"
      />
      <path
        d="M32 27H13v18c0 17 13 27 29 27M96 27h19v18c0 17-13 27-29 27"
        stroke="var(--color-done)"
        strokeWidth="8"
        strokeLinejoin="round"
      />
      <path d="M56 85h16v29H56z" fill={`url(#${id}-gold)`} />
      <path
        d="M31 21h66l-5 36C89 81 78 94 64 94S39 81 36 57z"
        fill={`url(#${id}-gold)`}
        stroke="var(--color-done-edge)"
        strokeWidth="2"
      />
      <path d="M39 27h23v58C49 81 42 66 41 51z" fill={`url(#${id}-shine)`} />
      <path
        d="m43 33 2 17"
        stroke="var(--color-on-color)"
        strokeWidth="4"
        strokeLinecap="round"
        opacity=".65"
      />
      <ellipse
        cx="64"
        cy="21"
        rx="33"
        ry="7"
        fill="var(--color-done-light)"
        stroke="var(--color-done-edge)"
        strokeWidth="2"
      />
      <ellipse cx="64" cy="20" rx="26" ry="3" fill="var(--color-done)" />
      <g fill="var(--color-done-ink)">
        <ellipse cx="56" cy="48" rx="4" ry="6" transform="rotate(-18 56 48)" />
        <ellipse cx="69" cy="48" rx="4" ry="6" transform="rotate(18 69 48)" />
        <ellipse cx="47" cy="58" rx="3.5" ry="5" transform="rotate(-32 47 58)" />
        <ellipse cx="78" cy="58" rx="3.5" ry="5" transform="rotate(32 78 58)" />
        <path d="M52 69c0-5 6-12 11-12s11 7 11 12c0 7-7 5-11 5s-11 2-11-5" />
      </g>
      <path
        d="M47 111c0-5 34-5 34 0v9H47z"
        fill="var(--color-done-light)"
        stroke="var(--color-done-edge)"
        strokeWidth="2"
      />
      <rect
        x="30"
        y="119"
        width="68"
        height="18"
        rx="7"
        fill={`url(#${id}-gold)`}
        stroke="var(--color-done-edge)"
        strokeWidth="2"
      />
      <path d="M38 123h43" stroke="var(--color-done-soft)" strokeWidth="3" strokeLinecap="round" />
      <path
        d="m106 4 3 8 8 3-8 3-3 8-3-8-8-3 8-3zM15 89l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"
        fill="var(--color-done)"
      />
    </svg>
  )
}
