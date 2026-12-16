import { useEffect, useRef, type ButtonHTMLAttributes, type ReactNode, type Ref } from 'react'
import { cx } from '@/lib/cx'
import styles from './Button.module.css'

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'success' | 'danger' | 'warning' | 'stage'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  block?: boolean
  loading?: boolean
  icon?: ReactNode
  size?: 'default' | 'icon'
  ref?: Ref<HTMLButtonElement>
}

let lastInputKeyboard = false
if (typeof window !== 'undefined') {
  window.addEventListener(
    'keydown',
    (event) => {
      if (!event.metaKey && !event.ctrlKey && !event.altKey) lastInputKeyboard = true
    },
    { capture: true, passive: true },
  )
  window.addEventListener(
    'pointerdown',
    () => {
      lastInputKeyboard = false
    },
    { capture: true, passive: true },
  )
}

export function Button({
  variant = 'primary',
  block = false,
  loading = false,
  icon,
  size = 'default',
  className,
  children,
  disabled,
  type = 'button',
  autoFocus,
  ref,
  ...rest
}: ButtonProps) {
  const localRef = useRef<HTMLButtonElement | null>(null)
  const assignRef = (node: HTMLButtonElement | null) => {
    localRef.current = node
    if (typeof ref === 'function') ref(node)
    else if (ref) ref.current = node
  }

  // Hanya fokuskan tombol `autoFocus` saat pengguna memakai papan ketik agar klik mouse/sentuh
  // tidak memunculkan cincin fokus biru ganda di layar ringkasan dan kartu peralihan.
  useEffect(() => {
    if (!autoFocus) return
    const active = document.activeElement
    if (lastInputKeyboard || (active instanceof HTMLElement && active.matches(':focus-visible'))) {
      localRef.current?.focus({ preventScroll: true })
    }
  }, [autoFocus])

  return (
    <button
      ref={assignRef}
      type={type}
      className={cx(
        styles.button,
        styles[variant],
        size === 'icon' && styles.icon,
        block && styles.block,
        className,
      )}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading ? (
        <span className={styles.dots} aria-hidden="true">
          <span />
          <span />
          <span />
        </span>
      ) : (
        icon
      )}
      <span className={cx(loading && styles.hiddenLabel)}>{children}</span>
    </button>
  )
}
