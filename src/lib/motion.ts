import type { CSSProperties } from 'react'

export const reducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true

export function exitDurationMs(base = 200): number {
  return reducedMotion() ? 0 : base
}

/** Jeda mulai animasi, dibaca CSS lewat `var(--delay)`. */
export const delay = (ms: number) => ({ '--delay': `${ms}ms` }) as CSSProperties
